/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect, useMemo } from "react";
import { CheckCircle2, Download as DownloadIcon, ChevronRight } from "lucide-react";
import ls from "localstorage-slim";
import axios from "axios";
import { useRouter } from "next/router";
import { unwrapResult } from "@reduxjs/toolkit";

import Config from "@/config/index";
import Toast from "@/components/Toast";
import type { LeaseFormValues } from "@/types/lease";
import { getLeaseIdFromSession, setLeaseIdInSession } from "@/utils/leasesession";
import { normalizeLease } from "@/utils/normalizeLease";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import { DashboardLayout } from "@/components/layouts";

// ✅ adjust these two imports to your actual paths
import { useAppDispatch } from "@/hooks/hooks";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk"; // <-- adjust
import { mapLeaseApiToForm } from "../utils/leaseMappers";

type LoaderStatus = "idle" | "loading" | "success" | "error";

interface ReviewSubmitStepProps {
  leaseId?: string;
  values?: LeaseFormValues;
  onSubmitFinal?: () => Promise<void> | void;
}

const Row = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex items-center justify-between py-1 text-sm">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-900">{value ? value : "Not Specified"}</span>
  </div>
);

const VALUES_STORAGE_KEYS = ["lease_form_values", "leaseFormValues", "lease_values", "leaseValues"] as const;

function readValuesFromStorage(): LeaseFormValues | null {
  for (const key of VALUES_STORAGE_KEYS) {
    try {
      const v = ls.get(key, { decrypt: true }) as LeaseFormValues | null;
      if (v && typeof v === "object") return v;
    } catch {}
  }
  return null;
}

function writeValuesToStorage(values: LeaseFormValues) {
  // store in one canonical key to make future reads consistent
  try {
    ls.set("leaseFormValues", values, { encrypt: true });
  } catch {}
}

export const LeaseReviewLastSubmitStep: React.FC<ReviewSubmitStepProps> = ({
  values: valuesProp,
  leaseId,
  onSubmitFinal,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState("Downloading Lease");
  const [overlayMessage, setOverlayMessage] = useState<string | undefined>(undefined);

  const downloadingRef = useRef(false);
  const submittingRef = useRef(false);
  const isMountedRef = useRef(true);

  const [savedLeaseId, setSavedLeaseId] = useState<string | null>(null);
  const [values, setValues] = useState<LeaseFormValues | null>(valuesProp ?? null);
  // ✅ always prefer route id for this page (because session may be empty)
  //  console.log("values", values)
  const effectiveLeaseId = useMemo(() => leaseId || getLeaseIdFromSession(), [leaseId]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const existing = getLeaseIdFromSession();
    if (existing) setSavedLeaseId(existing);
  }, []);

  // sync prop -> state
  useEffect(() => {
    if (valuesProp) setValues(valuesProp);
  }, [valuesProp]);

  // load from storage (if props not provided)
  useEffect(() => {
    if (valuesProp) return;
    const fromStorage = readValuesFromStorage();
    if (fromStorage) setValues(fromStorage);
  }, [valuesProp]);

  // ✅ IMPORTANT: fetch values from API using leaseId if still missing
  useEffect(() => {
    if (!effectiveLeaseId) return;
    if (values) return; // already have values

    (async () => {
      try {
        openOverlay("Loading Lease");
        const resultAction = await dispatch(getLeaseDetailsById(effectiveLeaseId));
        const payload = unwrapResult(resultAction);

        // // ✅ debug: see exact api payload + id
        // // eslint-disable-next-line no-console
        // console.log("getLeaseDetailsById payload:", payload);
        // // eslint-disable-next-line no-console
        // console.log("leaseId used:", effectiveLeaseId);


        const formValues = mapLeaseApiToForm(payload);

        setValues(formValues);
        writeValuesToStorage(formValues);

        succeedOverlay("Loaded");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load lease";
        failOverlay(msg);
        Toast.fire({
          icon: "error",
          title: "Failed to load lease",
          text: "Could not fetch lease details. Please try again.",
        });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveLeaseId, dispatch]);

  const openOverlay = (message: string) => {
    setOverlayTitle(message);
    setOverlayStatus("loading");
    setOverlayMessage(undefined);
    setOverlayOpen(true);
  };

  const succeedOverlay = (msg?: string) => {
    setOverlayStatus("success");
    setOverlayMessage(msg || "Done");
  };

  const failOverlay = (message: string) => {
    setOverlayStatus("error");
    setOverlayMessage(message);
  };

  const handleOverlayAutoClose = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMessage(undefined);
  };

  const requireValuesOrThrow = () => {
    if (!values) throw new Error("Lease form values not loaded yet.");
    return values;
  };

  const handleDownload = async () => {
    if (downloadingRef.current) return;

    try {
      downloadingRef.current = true;
      openOverlay("Downloading Lease");

      const token = ls.get("access_token", { decrypt: true }) as string | null;
      if (!token) throw new Error("Authentication token not found");

      const id = effectiveLeaseId;
      if (!id) throw new Error("Lease id not found");

      const safeValues = requireValuesOrThrow();

      // ✅ Use full payload from fetched lease details + include id
      const clientPayload = normalizeLease(safeValues, id);

      // // eslint-disable-next-line no-console
      // console.log("DOWNLOAD payload:", clientPayload);

      const response = await axios.post(`${Config.API_ENDPOINT}/leases/download`, clientPayload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const maybe = response as {
        data?: {
          success?: boolean;
          message?: string;
          data?: {
            id?: string;
            lease_id?: string;
            link?: { pdf_url?: string };
          };
        };
      };

      if (maybe?.data?.success === false) {
        throw new Error(maybe.data.message || "Failed to download Lease");
      }

      const pdfUrl = maybe?.data?.data?.link?.pdf_url;
      if (!pdfUrl) throw new Error("PDF URL not found in response");

      const link = document.createElement("a");
      link.href = pdfUrl;
      link.target = "_blank";
      link.download = `LOI_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      succeedOverlay("Download complete");

      const msg = maybe?.data?.message || "Lease downloaded successfully";
      if (isMountedRef.current) Toast.fire({ icon: "success", title: msg });

      const responseId = maybe?.data?.data?.id || maybe?.data?.data?.lease_id;
      if (responseId && responseId !== savedLeaseId) {
        setLeaseIdInSession(responseId);
        setSavedLeaseId(responseId);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to download Lease";
      failOverlay(errorMsg);
      if (isMountedRef.current) Toast.fire({ icon: "error", title: errorMsg });
    } finally {
      downloadingRef.current = false;
    }
  };

  const handleFinalSubmit = async () => {
    if (submittingRef.current) return;

    try {
      submittingRef.current = true;

      if (onSubmitFinal) {
        openOverlay("Submitting Lease");
        await onSubmitFinal();
        succeedOverlay("Submitted");
        return;
      }

      openOverlay("Submitting Lease");

      const token = ls.get("access_token", { decrypt: true }) as string | null;
      if (!token) throw new Error("Authentication token not found");

      const id = effectiveLeaseId;
      if (!id) throw new Error("Lease id not found");

      const safeValues = requireValuesOrThrow();
      const payload = normalizeLease(safeValues, id);

      // console.log("SUBMIT payload:", { ...payload, submit_status: "Submitted" });

      const res = await axios.post(
        `${Config.API_ENDPOINT}/leases/submit`,
        { ...payload, submit_status: "Submitted" },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status !== 200) throw new Error("Submission failed");

      succeedOverlay("Lease submitted");
      Toast.fire({ icon: "success", title: "Lease submitted successfully" });

      setTimeout(() => {
        router.push({
          pathname: "/dashboard/pages/mainpage",
          query: { success: "lease_submitted" },
        });
      }, 650);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to submit Lease";
      failOverlay(errorMsg);
      Toast.fire({ icon: "error", title: errorMsg });
    } finally {
      submittingRef.current = false;
    }
  };

  const canAct = Boolean(values && effectiveLeaseId);

  return (
    <DashboardLayout>
      <div className="relative">
        <h3 className="text-lg font-semibold mb-1">Review & Submit</h3>
        <p className="text-sm text-gray-600">Review all the information below and submit your Lease.</p>

        <LeaseProcessingOverlay
          open={overlayOpen}
          status={overlayStatus}
          title={overlayTitle}
          overrideMessage={overlayMessage}
          successHoldMs={950}
          errorHoldMs={1200}
          onAutoClose={handleOverlayAutoClose}
          hint="Please wait while we prepare your document..."
        />

        {!values && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Loading lease details...
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <h4 className="font-semibold">Basic Information</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                <Row label="Title" value={values?.title} />
                <Row label="Lease Type" value={values?.lease_type} />
                <Row label="Landlord" value={values?.landlordName} />
                <Row label="Tenant" value={values?.tenantName} />
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <h4 className="font-semibold">Property & Premises</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                <Row label="Property Address" value={values?.premisses_property_address_S1} />
                <Row label="Rentable SF" value={values?.rentable_sf} />
                <Row label="Property Size" value={values?.property_size} />
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <h4 className="font-semibold">Lease Terms</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                <Row
                  label="Initial Term"
                  value={values?.initial_term_years ? `${values.initial_term_years} years` : undefined}
                />
                <Row label="Monthly Rent" value={values?.monthly_rent ? `$${values.monthly_rent}` : undefined} />
                <Row
                  label="Security Deposit"
                  value={values?.security_deposit ? `$${values.security_deposit}` : undefined}
                />
                <Row label="Lease Structure" value={values?.lease_structure} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border border-green-300 rounded-lg bg-green-50 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900">Ready to Submit</h4>
                  <p className="text-sm text-green-800 mt-1">
                    Your Lease is complete and ready to be submitted. You can download a PDF copy or submit it now.
                  </p>

                  <div className="w-full mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={!canAct || downloadingRef.current}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-green-600 text-green-700 hover:bg-green-100 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <DownloadIcon className="w-4 h-4" />
                      Download
                    </button>

                    <button
                      type="button"
                      onClick={handleFinalSubmit}
                      disabled={!canAct || submittingRef.current}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Submit Lease
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Next Steps</h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                  Lease will be sent to the landlord for review.
                </li>
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                  You will receive notifications about the status.
                </li>
                <li className="flex items-start gap-2">
                  <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                  Negotiate terms and proceed to lease agreement.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};