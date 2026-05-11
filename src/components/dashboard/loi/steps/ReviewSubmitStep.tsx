/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Download as DownloadIcon, ChevronRight } from "lucide-react";
import axios from "axios";
import ls from "localstorage-slim";
import { useRouter } from "next/router";
import { unwrapResult } from "@reduxjs/toolkit";
import Config from "@/config/index";
import Toast from "@/components/Toast";
import type { FormValues, LOIApiPayload } from "@/types/loi";
import { getLoiIdFromSession, setLoiIdInSession } from "@/utils/loi/loisession";
import { transformToApiPayload } from "@/utils/apiTransform";
// import { exportLoiToDocx } from "@/utils/exportDocx";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { getLOIDetailsById } from "@/services/loi/asyncThunk";
// import { LoiServerData } from "@/types/user";

type LoaderStatus = "idle" | "loading" | "success" | "error";

type Props = {
  loiId?: string;
  values?: FormValues;
  onSubmitFinal?: () => Promise<void> | void;
};

const Row = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex items-center justify-between py-1 text-sm">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-900">{value ? value : "Not Specified"}</span>
  </div>
);

const VALUES_STORAGE_KEYS = ["loi_id"] as const;

function readValuesFromStorage(): FormValues | null {
  for (const key of VALUES_STORAGE_KEYS) {
    try {
      const v = ls.get(key, { decrypt: true }) as FormValues | null;
      if (v && typeof v === "object") return v;
    } catch { }
  }
  return null;
}

function writeValuesToStorage(values: FormValues) {
  try {
    ls.set("loi_id", values, { encrypt: true });
  } catch { }
}

// function normalizeLoiResponse(response: any): LoiServerData {
//   const payload = response?.data;
//   const loi = payload ? (payload as any).data : payload;
//   // console.log("loi", loi)
//   return loi as LoiServerData;
// }

const DOWNLOAD_ENDPOINT = `${Config.API_ENDPOINT}/dashboard/download_template_data`;
const SUBMIT_ENDPOINT = `${Config.API_ENDPOINT}/dashboard/submit_loi`;

export const LoiReviewLastSubmitStep: React.FC<Props> = ({ loiId, values: valuesProp, onSubmitFinal }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState("Downloading LOI");
  const [overlayMessage, setOverlayMessage] = useState<string | undefined>(undefined);
  const downloadingRef = useRef(false);
  const submittingRef = useRef(false);
  const isMountedRef = useRef(true);
  const [savedLoiId, setSavedLoiId] = useState<string | null>(null);
  const [values, setValues] = useState<FormValues | null>(valuesProp ?? null);
  // console.log("avalues", values)
  const effectiveLoiId = useMemo(() => loiId || getLoiIdFromSession(), [loiId]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const existing = getLoiIdFromSession();
    if (existing) setSavedLoiId(existing);
  }, []);

  // sync prop -> local state
  useEffect(() => {
    if (valuesProp) setValues(valuesProp);
  }, [valuesProp]);

  // storage fallback
  useEffect(() => {
    if (valuesProp) return;
    const fromStorage = readValuesFromStorage();
    if (fromStorage) setValues(fromStorage);
  }, [valuesProp]);

  useEffect(() => {
    if (!effectiveLoiId) return;
    (async () => {
      try {
        openOverlay("Loading LOI");

        const resultAction = await dispatch(getLOIDetailsById(effectiveLoiId));
        const payload = unwrapResult(resultAction);
        setValues(payload);
        writeValuesToStorage(payload);

        succeedOverlay("Loaded");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load LOI";
        failOverlay(msg);
        Toast.fire({
          icon: "error",
          title: "Failed to load LOI",
          text: "Could not fetch LOI details. Please try again.",
        });
      }
    })();
  }, [effectiveLoiId, dispatch]);

  const openOverlay = (title: string) => {
    setOverlayTitle(title);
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
    if (!values) throw new Error("LOI form values not loaded yet.");
    return values;
  };

  const getAuthTokenOrThrow = () => {
    const token = ls.get("access_token", { decrypt: true }) as string | null;
    if (!token) throw new Error("Authentication token not found");
    return token;
  };

  const resolveLoiIdOrThrow = () => {
    const id = effectiveLoiId || savedLoiId;
    if (!id) throw new Error("LOI id not found");
    return id;
  };

  const handleDownload = async () => {
    if (downloadingRef.current) return;

    try {
      downloadingRef.current = true;
      openOverlay("Downloading LOI");

      const token = getAuthTokenOrThrow();
      const id = resolveLoiIdOrThrow();
      const safeValues = requireValuesOrThrow();

      const isDownload = true;
      const clientPayload: LOIApiPayload = transformToApiPayload(
        safeValues,
        id,
        isDownload
      );

      const response = await axios.post(DOWNLOAD_ENDPOINT, clientPayload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const realData = response?.data;
      const newId = realData?.data?.id;

      if (newId && newId !== savedLoiId) {
        setLoiIdInSession(newId);
        setSavedLoiId(newId);
      }

      const pdfUrl = realData?.data?.pdf_url;

      if (!pdfUrl) {
        throw new Error("Download URL not found in server response.");
      }

      window.open(pdfUrl, "_blank");

      succeedOverlay("Download complete");
      Toast.fire({ icon: "success", title: "LOI downloaded successfully" });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Download failed. Please try again.";

      failOverlay(msg);
      Toast.fire({ icon: "error", title: msg });
    } finally {
      downloadingRef.current = false;
    }
  };

  const handleFinalSubmit = async () => {
    if (submittingRef.current) return;

    try {
      submittingRef.current = true;

      if (onSubmitFinal) {
        openOverlay("Submitting LOI");
        await onSubmitFinal();
        succeedOverlay("Submitted");
        return;
      }

      openOverlay("Submitting LOI");

      const token = getAuthTokenOrThrow();
      const id = resolveLoiIdOrThrow();
      const safeValues = requireValuesOrThrow();

      const isDownload = false;
      const payload: LOIApiPayload = transformToApiPayload(safeValues, id, isDownload);

      const res = await axios.post(SUBMIT_ENDPOINT, payload, {
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      if (res.data.status === 400 && res.data.success === false) {
        Toast.fire({ icon: "error", title: res.data.message })
        failOverlay(res.data.message);
      }

      if (res.data.status === 200 && res.data.success === true) {
        // console.log("running")
        Toast.fire({ icon: "success", title: res.data.message })
        succeedOverlay(res.data.message);
        setTimeout(() => {
          router.push({
            pathname: "/dashboard/pages/mainpage",
            query: { success: "loi_submitted" },
          });
        }, 650);
      }

    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to submit LOI";
      failOverlay(msg);
      Toast.fire({ icon: "error", title: msg });
    } finally {
      submittingRef.current = false;
    }
  };

  const canAct = Boolean(values && (effectiveLoiId || savedLoiId));

  return (
    <DashboardLayout>
      <div className="relative">
        <h3 className="text-lg font-semibold mb-1">Review & Submit</h3>
        <p className="text-sm text-gray-600">
          Review all the information below and submit your Letter of Intent.
        </p>

        <LeaseProcessingOverlay
          open={overlayOpen}
          status={overlayStatus}
          title={overlayTitle}
          overrideMessage={overlayStatus === "error" ? overlayMessage : undefined}
          hint="Generating your LOI document. Please don't close this window."
          successHoldMs={900}
          errorHoldMs={1400}
          onAutoClose={handleOverlayAutoClose}
        />

        {!values && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Loading LOI details...
          </div>
        )}

        {(() => {
          const v: any = values || {};
          const party = v?.partyInfo || {};
          const lease = v?.leaseTerms || {};
          const prop = v?.propertyDetails || {};
          const add = v?.additionalDetails || {};

          const moneyFmt = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          });

          const propertyAddressLine1 = [v?.property_address_S1, v?.property_address_S2]
            .filter(Boolean)
            .join(", ");
          const propertyAddressLine2 = [v?.property_city, v?.property_state, v?.property_zip]
            .filter(Boolean)
            .join(", ");
          const propertyAddress = [propertyAddressLine1, propertyAddressLine2].filter(Boolean).join(" — ");

          const landlordAddressLine1 = [party?.landlord_address_S1, party?.landlord_address_S2]
            .filter(Boolean)
            .join(", ");
          const landlordAddressLine2 = [party?.landlord_city, party?.landlord_state, party?.landlord_zip]
            .filter(Boolean)
            .join(", ");
          const landlordAddress = [landlordAddressLine1, landlordAddressLine2].filter(Boolean).join(" — ");

          const tenantAddressLine1 = [party?.tenant_address_S1, party?.tenant_address_S2]
            .filter(Boolean)
            .join(", ");
          const tenantAddressLine2 = [party?.tenant_city, party?.tenant_state, party?.tenant_zip]
            .filter(Boolean)
            .join(", ");
          const tenantAddress = [tenantAddressLine1, tenantAddressLine2].filter(Boolean).join(" — ");

          const startDate = lease?.startDate
            ? new Date(String(lease.startDate)).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "2-digit",
            })
            : undefined;

          const rentStartDate = lease?.rentstartDate
            ? new Date(String(lease.rentstartDate)).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "2-digit",
            })
            : undefined;

          const monthlyRent =
            typeof lease?.monthlyRent === "number" || String(lease?.monthlyRent || "").trim() !== ""
              ? moneyFmt.format(Number(lease?.monthlyRent))
              : undefined;

          const securityDeposit =
            typeof lease?.securityDeposit === "number" || String(lease?.securityDeposit || "").trim() !== ""
              ? moneyFmt.format(Number(lease?.securityDeposit))
              : undefined;

          const prepaidRent =
            typeof lease?.prepaidRent === "number" || String(lease?.prepaidRent || "").trim() !== ""
              ? moneyFmt.format(Number(lease?.prepaidRent))
              : undefined;

          const leaseDuration = lease?.leaseDuration ? `${lease.leaseDuration} months` : undefined;

          const escalationType = String(lease?.rentEscalationType || "").trim() || undefined;
          const escalationPercent =
            escalationType === "percent" && String(lease?.rentEscalationPercent || "").trim()
              ? `${lease.rentEscalationPercent}%`
              : undefined;

          const escalationAmount =
            escalationType && escalationType !== "percent" && (typeof lease?.RentEscalation === "number" || String(lease?.RentEscalation || "").trim())
              ? moneyFmt.format(Number(lease?.RentEscalation))
              : undefined;

          const utilities = Array.isArray(prop?.utilities) && prop.utilities.length
            ? prop.utilities.filter(Boolean).join(", ")
            : undefined;

          const contingencies = Array.isArray(add?.contingencies) && add.contingencies.length
            ? add.contingencies.filter(Boolean).join(", ")
            : undefined;

          const miscItems = Array.isArray(add?.Miscellaneous_items) && add.Miscellaneous_items.length
            ? add.Miscellaneous_items.filter(Boolean).join(", ")
            : undefined;

          const leaseToPurchase = add?.leaseToPurchase === true ? "Yes" : add?.leaseToPurchase === false ? "No" : undefined;
          const leaseToPurchaseDuration =
            add?.leaseToPurchase === true && add?.leaseToPurchaseDuration
              ? `${add.leaseToPurchaseDuration} months`
              : undefined;

          return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
              <div className="lg:col-span-2 space-y-4">
                {/* Basic Information */}
                <div className="border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold">Basic Information</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row label="LOI Title" value={String(v?.title || "").trim() || undefined} />
                    <Row label="Property Address" value={propertyAddress || undefined} />
                    <Row label="File Number" value={v?.addFileNumber ? String(v.addFileNumber) : undefined} />
                    <Row label="Status" value={String(v?.submit_status || "").trim() || undefined} />
                  </div>
                </div>

                {/* Parties */}
                <div className="border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold">Parties</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row label="Landlord Name" value={String(party?.landlord_name || "").trim() || undefined} />
                    <Row label="Landlord Email" value={String(party?.landlord_email || "").trim() || undefined} />
                    <Row label="Landlord Address" value={landlordAddress || undefined} />

                    <Row label="Tenant Name" value={String(party?.tenant_name || "").trim() || undefined} />
                    <Row label="Tenant Email" value={String(party?.tenant_email || "").trim() || undefined} />
                    <Row label="Tenant Address" value={tenantAddress || undefined} />
                  </div>
                </div>

                {/* Lease Terms */}
                <div className="border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold">Lease Terms</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row label="Lease Type" value={String(lease?.leaseType || "").trim() || undefined} />
                    <Row label="Monthly Rent" value={monthlyRent} />
                    <Row label="Security Deposit" value={securityDeposit} />
                    <Row label="Prepaid Rent" value={prepaidRent} />

                    <Row label="Lease Duration" value={leaseDuration} />
                    <Row label="Start Date" value={startDate} />
                    <Row label="Rent Start Date" value={rentStartDate} />

                    <Row label="Rent Escalation Type" value={escalationType} />
                    <Row
                      label="Rent Escalation"
                      value={escalationType === "percent" ? escalationPercent : escalationAmount}
                    />
                  </div>
                </div>

                {/* Property Details */}
                <div className="border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold">Property Details</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row
                      label="Property Size"
                      value={prop?.propertySize ? `${prop.propertySize} sq ft` : undefined}
                    />
                    <Row
                      label="Parking Spaces"
                      value={String(prop?.amenities || "").trim() || undefined}
                    />
                    <Row label="Property Type" value={String(prop?.propertyType || "").trim() || undefined} />
                    <Row label="Intended Use" value={String(prop?.intendedUse || "").trim() || undefined} />
                    <Row label="Exclusive Use" value={String(prop?.exclusiveUse || "").trim() || undefined} />
                    <Row label="Utilities" value={utilities} />
                    <Row
                      label="Delivery Condition"
                      value={String(prop?.deliveryCondition || "").trim() || undefined}
                    />
                  </div>
                </div>

                {/* Additional Details */}
                <div className="border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold">Additional Details</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row label="Special Conditions" value={String(add?.specialConditions || "").trim() || undefined} />
                    <Row label="Contingencies" value={contingencies} />
                    <Row label="Miscellaneous Items" value={miscItems} />
                    <Row label="Lease to Purchase" value={leaseToPurchase} />
                    <Row label="Lease to Purchase Duration" value={leaseToPurchaseDuration} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                    <Row
                      label="Improvement Allowance"
                      value={add?.improvementAllowanceEnabled === true ? "Yes" : add?.improvementAllowanceEnabled === false ? "No" : undefined}
                    />
                    {add?.improvementAllowanceEnabled === true && (
                      <Row
                        label="Improvement Allowance Amount"
                        value={
                          String(add?.improvementAllowanceAmount || "").trim()
                            ? moneyFmt.format(Number(add.improvementAllowanceAmount))
                            : undefined
                        }
                      />
                    )}
                  </div>
                </div>

              </div>
              {/* Right column unchanged */}
              <div className="space-y-4">
                <div className="border border-green-300 rounded-lg bg-green-50 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-green-900">Ready to Submit</h4>
                      <p className="text-sm text-green-800 mt-1">
                        Your LOI is complete and ready. You can download a copy or submit it now.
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
                          Submit LOI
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
                      LOI will be sent to the landlord for review.
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                      You’ll receive notifications about the status.
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                      Negotiate terms and proceed to lease agreement.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </DashboardLayout>

  );
};