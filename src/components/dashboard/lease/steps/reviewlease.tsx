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
  <div className="grid grid-cols-1 gap-1 py-2 text-sm sm:grid-cols-[minmax(150px,0.55fr)_minmax(180px,1fr)]">
    <span className="text-gray-500">{label}</span>
    <span className="break-words font-medium text-gray-900">{value ? value : "Not Specified"}</span>
  </div>
);

type ReviewRow = { key: string; label: string; value: React.ReactNode };
type ReviewSection = { title: string; rows: ReviewRow[] };

const SECTION_LABELS: Record<string, string> = {
  BASIC_INFORMATION: "Basic Information",
  PREMISES_PROPERTY_DETAILS: "Property & Premises",
  TERM_TIMING_TRIGGERS: "Term, Timing & Triggers",
  RENT_ECONOMICS: "Rent & Economics",
  OPERATIONS_MAINTENANCE: "Operations & Maintenance",
  RIGHTS_OPTIONS_CONDITIONS: "Rights, Options & Conditions",
  ADMIN_MISC: "Admin & Miscellaneous",
};

const FIELD_LABELS: Record<string, string> = {
  party_posture: "Party Posture",
  lease_type: "Lease Type",
  lease_type_other: "Other Lease Type",
  tenant_trade_name: "Tenant Trade Name",
  addFileNumber: "File Number",
  auto_number: "Auto Number",
  landlord_legal_name: "Landlord Legal Name",
  landlord_notice_address_1: "Landlord Address 1",
  landlord_notice_address_2: "Landlord Address 2",
  landlord_city: "Landlord City",
  landlord_state: "Landlord State",
  landlord_zip: "Landlord ZIP",
  landlord_notice_email: "Landlord Notice Email",
  tenant_legal_name: "Tenant Legal Name",
  tenant_notice_address_1: "Tenant Address 1",
  tenant_notice_address_2: "Tenant Address 2",
  tenant_city: "Tenant City",
  tenant_state: "Tenant State",
  tenant_zip: "Tenant ZIP",
  tenant_notice_email: "Tenant Notice Email",
  property_address_line1: "Property Address 1",
  property_address_line2: "Property Address 2",
  property_city: "Property City",
  property_state: "Property State",
  property_zip: "Property ZIP",
  rentable_sf: "Rentable SF",
  property_size: "Property Size",
  has_extra_space: "Has Extra Space",
  exclusive_parking_spaces: "Exclusive Parking Spaces",
  reserved_spaces: "Reserved Spaces",
  outdoor_size: "Outdoor Size",
  initial_term_years: "Initial Term Years",
  delivery_condition: "Delivery Condition",
  commencement_trigger: "Commencement Trigger",
  commencement_date_certain: "Commencement Date Certain",
  holdover_rent_multiplier: "Holdover Rent Multiplier",
  rent_commencement_offset_days: "Rent Commencement Offset Days",
  security_deposit: "Security Deposit",
  prepaid_rent: "Prepaid Rent",
  late_fee: "Late Fee Per Day",
  grace_period: "Late Fee Starts After",
  base_rent_schedule_rows: "Base Rent Schedule Rows",
  schedule_basis: "Schedule Basis",
  rent_type: "Rent Type",
  monthly_rent: "Monthly Rent",
  percentage_lease_percent: "Percentage Lease Percent",
  base_rent_schedule: "Base Rent Schedule",
  lease_structure: "Lease Structure",
  gross_estimate_amount: "Gross Estimate Amount",
  tenant_pro_rata_share: "Tenant Pro Rata Share",
  isTaxes: "Taxes Included",
  taxes_per_sf: "Taxes Per SF",
  isCam: "CAM Included",
  cam_per_sf: "CAM Per SF",
  isInsurance: "Insurance Included",
  insurance_per_sf: "Insurance Per SF",
  audit_right: "Audit Right",
  service_hours: "Service Hours",
  vent_hood: "Vent Hood",
  grease_trap: "Grease Trap",
  utilities: "Utilities",
  utility_responsibility: "Utility Responsibility",
  permitted_use: "Permitted Use",
  prohibited_custom: "Custom Prohibited Uses",
  prohibited_uses: "Prohibited Uses",
  operating_hours: "Operating Hours",
  exclusive_requested: "Exclusive Requested",
  exclusive_description: "Exclusive Description",
  cotenancy_applicable: "Cotenancy Applicable",
  include_renewal_option: "Include Renewal Option",
  renewal_options_count: "Renewal Options Count",
  renewal_years: "Renewal Years",
  rofr_yes: "ROFR",
  rofr_whole_duration: "ROFR Whole Duration",
  continued_liability_on_assignment: "Continued Liability On Assignment",
  recapture_right: "Recapture Right",
  rent_abatement_during_restoration: "Rent Abatement During Restoration",
  rules_attached: "Rules Attached",
  exclusive_list_attached: "Exclusive List Attached",
  prohibited_hazardous_beyond_standard: "Hazardous Uses Beyond Standard",
  confidentiality_lease_terms: "Confidentiality Of Lease Terms",
  esign_permitted: "E-Sign Permitted",
  notice_email_accepted: "Notice Email Accepted",
  LeaseToPurchase: "Lease To Purchase",
  Lease_to_purchase_term_window_months: "Lease-to-Purchase Days To Exercise Option",
  noteLeasetoPurchase: "Lease To Purchase Notes",
  cure_period_days: "Eviction Cure Period Days",
  snda_required: "SNDA Required",
  confidentiality_required: "Confidentiality Required",
  exhibit_data_id: "Exhibit Data ID",
  exhibits: "Exhibits",
  miscellaneous: "Miscellaneous",
};

const INTERNAL_FIELDS = new Set([
  "_id",
  "id",
  "userId",
  "LOI_id",
  "Edited_lease",
  "template_data",
  "file_url",
  "file_url_review_lease",
  "file_url_review_loi",
  "created_at",
  "updated_at",
  "submit_status",
  "landlord_sign",
  "tenant_sign",
  "landlord_sign_type",
  "tenant_sign_type",
  "landlord_sign_time",
  "tenant_sign_time",
  "landlord_sign_bool",
  "tenant_sign_bool",
]);

const REVIEW_SECTION_KEYS = Object.keys(SECTION_LABELS);

const isEmptyValue = (value: any): boolean => {
  if (value == null || value === "") return true;
  if (Array.isArray(value)) return value.length === 0 || value.every(isEmptyValue);
  if (typeof value === "object") return Object.values(value).every(isEmptyValue);
  return false;
};

const formatLabel = (key: string): string => {
  const cleanKey = key.split(".").pop() || key;
  if (FIELD_LABELS[cleanKey]) return FIELD_LABELS[cleanKey];

  return cleanKey
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const formatValue = (value: any): React.ReactNode => {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(value).toLocaleDateString();
    return value;
  }
  if (Array.isArray(value)) {
    const simple = value.every((item) => ["string", "number", "boolean"].includes(typeof item));
    if (simple) return value.map((item) => formatValue(item)).join(", ");
  }
  return "";
};

const collectRows = (source: any, parentKey = ""): ReviewRow[] => {
  if (!source || typeof source !== "object") return [];

  return Object.entries(source).flatMap(([key, value]) => {
    if (!parentKey && INTERNAL_FIELDS.has(key)) return [];
    if (isEmptyValue(value)) return [];

    const path = parentKey ? `${parentKey}.${key}` : key;

    if (Array.isArray(value)) {
      const formatted = formatValue(value);
      if (formatted) return [{ key: path, label: formatLabel(path), value: formatted }];

      return value.flatMap((item, index) =>
        collectRows(item, `${path} ${index + 1}`)
      );
    }

    if (typeof value === "object") {
      return collectRows(value, path);
    }

    return [{ key: path, label: formatLabel(path), value: formatValue(value) }];
  });
};

const getLeaseDataFromPayload = (payload: any) =>
  payload?.lease_data ?? payload?.data?.lease_data ?? payload?.data ?? payload ?? null;

const buildReviewSections = (leaseData: any): ReviewSection[] =>
  REVIEW_SECTION_KEYS.map((key) => ({
    title: SECTION_LABELS[key],
    rows: collectRows(leaseData?.[key]),
  })).filter((section) => section.rows.length > 0);

const buildSectionsFromValues = (values: LeaseFormValues | null, id?: string | null) => {
  if (!values) return [];
  return buildReviewSections(normalizeLease(values, id || undefined));
};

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
  const [reviewLeaseData, setReviewLeaseData] = useState<any>(null);
  const effectiveLeaseId = useMemo(() => leaseId || getLeaseIdFromSession(), [leaseId]);
  const reviewSections = useMemo(
    () =>
      reviewLeaseData
        ? buildReviewSections(reviewLeaseData)
        : buildSectionsFromValues(values, effectiveLeaseId),
    [reviewLeaseData, values, effectiveLeaseId]
  );

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const existing = getLeaseIdFromSession();
    if (existing) setSavedLeaseId(existing);
  }, []);

  useEffect(() => {
    if (valuesProp) setValues(valuesProp);
  }, [valuesProp]);

  useEffect(() => {
    if (valuesProp) return;
    const fromStorage = readValuesFromStorage();
    if (fromStorage) setValues(fromStorage);
  }, [valuesProp]);

  useEffect(() => {
    if (!effectiveLeaseId) return;
    if (values) return; // already have values

    (async () => {
      try {
        openOverlay("Loading Lease");
        const resultAction = await dispatch(getLeaseDetailsById(effectiveLeaseId));
        const payload = unwrapResult(resultAction);
        const leaseData = getLeaseDataFromPayload(payload);

        const formValues = mapLeaseApiToForm(payload);

        setValues(formValues);
        setReviewLeaseData(leaseData);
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
  }, [effectiveLeaseId, dispatch, values]);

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

      const clientPayload = normalizeLease(safeValues, id);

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

      const body = res.data;
      if (body?.success === false || Number(body?.status ?? res.status) >= 400) {
        throw new Error(body?.message || body?.error || "Submission failed");
      }

      succeedOverlay("Lease submitted");
      Toast.fire({ icon: "success", title: body?.message || "Lease submitted successfully" });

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
            {reviewSections.map((section) => (
              <div key={section.title} className="border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                  <h4 className="font-semibold">{section.title}</h4>
                </div>
                <div className="grid grid-cols-1 gap-x-6 divide-y divide-gray-100 p-4 md:grid-cols-2 md:divide-y-0">
                  {section.rows.map((row) => (
                    <Row key={`${section.title}-${row.key}`} label={row.label} value={row.value} />
                  ))}
                </div>
              </div>
            ))}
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
