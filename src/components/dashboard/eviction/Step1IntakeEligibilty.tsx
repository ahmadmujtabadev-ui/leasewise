/* eslint-disable @typescript-eslint/no-explicit-any */

import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";
import { useOverlayLoader } from "@/hooks/userOverlayloader";
import { submitEvictionStep1Async } from "@/services/evicton/asyncthunk";
import { EvictionReason } from "@/services/evicton/endpoints";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import React, {
  useState,
  ChangeEvent,
  useCallback,
  DragEvent,
  useEffect,
  useRef,
  useMemo,
} from "react";
import Toast from "@/components/Toast";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";
import { LeaseProcessingOverlay } from "../lease/loaders/LeaseProcesssingOverlay";
import { US_STATES } from "@/constants/states";

type LeaseOption = {
  lease_id: string;
  lease_title: string;
};

interface Step1IntakeEligibilityProps {
  onNext: () => void;
  onBack: () => void;
  leases?: LeaseOption[];
}

type Step1FormData = {
  title: string;
  juridiction: string;
  county: string;
  eviction_reason: string;
  event_date: string;
  addition_notes: string;
  base_lease_id: string;
  other: string;
};

interface EvictionState {
  loading: {
    submitStep1: boolean;
  };
  error: {
    submitStep1: string | null;
  };
}

const ALLOWED_LEASE_TYPES = ".pdf";
const ALLOWED_SUPPORTING_TYPES = ".pdf";
const PDF_ONLY_RULE = FILE_RULES.PDF_ONLY;

const LOCKED_STATE = "Texas";
const LOCKED_STATE_CODE = "TX";
type MonthRentRow = { month: string; rent: string; paid_rent: string };

type SupportingDocItem = {
  id: string;
  file: File;
  title: string;
};

const MONTH_OPTIONS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const keyOfFile = (f: File) => `${f.name}_${f.size}_${f.lastModified}`;

const stripExt = (name: string) => {
  const idx = name.lastIndexOf(".");
  return idx > 0 ? name.slice(0, idx) : name;
};

const getExt = (name: string) => {
  const idx = name.lastIndexOf(".");
  if (idx < 0) return "";
  return name.slice(idx + 1).trim();
};

const sanitizeTitle = (title: string) => {
  return title.replace(/[\/\\:*?"<>|]/g, "").replace(/\s+/g, " ").trim();
};

const renameFileWithTitle = (file: File, title: string) => {
  const safeTitle = sanitizeTitle(title) || stripExt(file.name);
  const ext = getExt(file.name);
  const newName = ext ? `${safeTitle}.${ext}` : safeTitle;

  return new File([file], newName, {
    type: file.type,
    lastModified: file.lastModified,
  });
};

const mergeSupportingItems = (prev: SupportingDocItem[], nextFiles: File[]) => {
  const map = new Map<string, SupportingDocItem>();
  prev.forEach((it) => map.set(it.id, it));

  nextFiles.forEach((f) => {
    const id = keyOfFile(f);
    if (!map.has(id)) {
      map.set(id, { id, file: f, title: stripExt(f.name) });
    }
  });

  return Array.from(map.values());
};

// type LegalNoticeAnswer = "" | "yes" | "no";

export const Step1IntakeEligibility: React.FC<Step1IntakeEligibilityProps> = ({
  onNext,
  // onBack,
}) => {
  // const router = useRouter();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(
    (state) => (state.eviction as EvictionState).loading
  );
  const error = useAppSelector(
    (state) => (state.eviction as EvictionState).error
  );
  const { leaseList } = useAppSelector((s) => s.lease);
  const leases: any[] = leaseList?.my_lease ?? [];
  const { confirm, ConfirmModal } = useConfirmDeduction();
  const overlay = useOverlayLoader();
  // const [legalNoticeError, setLegalNoticeError] = useState<string | null>(null);
  // // console.log(legalNoticeError, setLegalNoticeError)
  const [supportingDocsError, setSupportingDocsError] = useState<string | null>(null);
  console.log(supportingDocsError)

  const [formData, setFormData] = useState<Step1FormData>({
    title: "",
    juridiction: LOCKED_STATE,
    county: "",
    eviction_reason: "",
    event_date: "",
    addition_notes: "",
    base_lease_id: "",
    other: "",
  });
  const confirmInFlightRef = useRef(false);

  const [leaseFile, setLeaseFile] = useState<File | null>(null);

  const [supportingDocs, setSupportingDocs] = useState<SupportingDocItem[]>([]);
  const supportingInputRef = useRef<HTMLInputElement | null>(null);

  const [showNotEligible, setShowNotEligible] = useState(false);
  const [isDraggingLease, setIsDraggingLease] = useState(false);
  const [isDraggingSupporting, setIsDraggingSupporting] = useState(false);

  const [monthsError, setMonthsError] = useState<string | null>(null);
  const [leaseSourceError, setLeaseSourceError] = useState<string | null>(null);

  const requiresMonthsInDefected =
    formData.eviction_reason === EvictionReason.NON_PAYMENT ||
    formData.eviction_reason === EvictionReason.HOLDOVER_TENANT;

  const [monthsRows, setMonthsRows] = useState<MonthRentRow[]>([]);

  const filterValidPdfFiles = (files: File[]) => {
    const valid: File[] = [];
    const invalidMessages: string[] = [];

    for (const file of files) {
      const result = validateFile(file, PDF_ONLY_RULE);

      if (result.ok) {
        valid.push(file);
      } else {
        invalidMessages.push(`${file.name}: ${result.message}`);
      }
    }

    return { valid, invalidMessages };
  };

  useEffect(() => {
    if (formData.juridiction !== LOCKED_STATE) {
      setFormData((prev) => ({ ...prev, juridiction: LOCKED_STATE }));
    }
  }, [formData.juridiction]);

  useEffect(() => {
    dispatch(getUserLeasesAsync());
  }, [dispatch]);

  useEffect(() => {
    if (!requiresMonthsInDefected) {
      setMonthsRows([]);
      setMonthsError(null);
      return;
    }
    setMonthsRows((prev) => (prev.length ? prev : [{ month: "", rent: "", paid_rent: "" }]));
    setMonthsError(null);
  }, [requiresMonthsInDefected]);

  const selectedLease = useMemo(() => {
    if (!formData.base_lease_id) return null;
    return leases.find((l) => l.lease_id === formData.base_lease_id) || null;
  }, [leases, formData.base_lease_id]);

  const handleBaseLeaseSelect = useCallback((leaseId: string) => {
    setFormData((prev) => ({ ...prev, base_lease_id: leaseId }));
    setLeaseSourceError(null);
    if (leaseId) setLeaseFile(null);
  }, []);

  const clearBaseLease = useCallback(() => {
    setFormData((prev) => ({ ...prev, base_lease_id: "" }));
  }, []);

  const addMonthRow = useCallback(() => {
    setMonthsRows((prev) => [...prev, { month: "", rent: "", paid_rent: "" }]);
  }, []);

  const removeMonthRow = useCallback((index: number) => {
    setMonthsRows((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateMonthRow = useCallback(
    (index: number, key: keyof MonthRentRow, value: string) => {
      setMonthsRows((prev) =>
        prev.map((row, i) => (i === index ? { ...row, [key]: value } : row))
      );
    },
    []
  );

  useEffect(() => {
    if (supportingDocs.length > 0) {
      setSupportingDocsError(null);
    }
  }, [supportingDocs.length]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLeaseFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (formData.base_lease_id) return;

      const file = e.target.files?.[0];
      if (!file) return;

      const result = validateFile(file, PDF_ONLY_RULE);

      if (!result.ok) {
        Toast.fire({
          icon: "error",
          title: result.message,
        });
        setLeaseSourceError(result.message);
        e.target.value = "";
        return;
      }

      setLeaseFile(file);
      setLeaseSourceError(null);
      setFormData((prev) => ({ ...prev, base_lease_id: "" }));
      e.target.value = "";
    },
    [formData.base_lease_id]
  );

  const handleSupportingDocsChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) {
      if (supportingInputRef.current) supportingInputRef.current.value = "";
      return;
    }

    const { valid, invalidMessages } = filterValidPdfFiles(files);

    if (invalidMessages.length > 0) {
      Toast.fire({
        icon: "error",
        title: invalidMessages[0],
      });
      setSupportingDocsError(invalidMessages.join("\n"));
    } else {
      setSupportingDocsError(null);
    }

    if (valid.length > 0) {
      setSupportingDocs((prev) => mergeSupportingItems(prev, valid));
    }

    if (supportingInputRef.current) supportingInputRef.current.value = "";
  }, []);

  const handleLeaseDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (formData.base_lease_id) return;
      setIsDraggingLease(true);
    },
    [formData.base_lease_id]
  );

  const handleLeaseDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingLease(false);
  }, []);

  const handleLeaseDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDraggingLease(false);
      if (formData.base_lease_id) return;

      const file = e.dataTransfer.files?.[0];
      if (!file) return;

      const result = validateFile(file, PDF_ONLY_RULE);

      if (!result.ok) {
        Toast.fire({
          icon: "error",
          title: result.message,
        });
        setLeaseSourceError(result.message);
        return;
      }

      setLeaseFile(file);
      setLeaseSourceError(null);
      setFormData((prev) => ({ ...prev, base_lease_id: "" }));
    },
    [formData.base_lease_id]
  );


  const handleSupportingDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(true);
  }, []);

  const handleSupportingDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(false);
  }, []);

  const handleSupportingDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(false);

    const droppedFiles = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    if (!droppedFiles.length) return;

    const { valid, invalidMessages } = filterValidPdfFiles(droppedFiles);

    if (invalidMessages.length > 0) {
      Toast.fire({
        icon: "error",
        title: invalidMessages[0],
      });
      setSupportingDocsError(invalidMessages.join("\n"));
    } else {
      setSupportingDocsError(null);
    }

    if (valid.length > 0) {
      setSupportingDocs((prev) => mergeSupportingItems(prev, valid));
    }
  }, []);

  const removeLeaseFile = useCallback(() => {
    setLeaseFile(null);
  }, []);

  const removeSupportingDoc = useCallback((id: string) => {
    setSupportingDocs((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const updateSupportingTitle = useCallback((id: string, title: string) => {
    setSupportingDocs((prev) =>
      prev.map((it) => (it.id === id ? { ...it, title } : it))
    );
  }, []);

  const handleSubmit = useCallback(async () => {
    // prevent double click / rapid triggers
    if (confirmInFlightRef.current || loading.submitStep1) return;

    setLeaseSourceError(null);
    // setLegalNoticeError(null);

    // Basic required checks first
    if (
      !formData.title ||
      !formData.juridiction ||
      !formData.county ||
      !formData.eviction_reason ||
      !formData.event_date
    ) {
      return;
    }

    if (!formData.base_lease_id && !leaseFile) {
      setLeaseSourceError("Please select a base lease or upload a lease agreement file.");
      return;
    }

    // Disclaimer gate
    confirmInFlightRef.current = true;
    const ok = await confirm({
      title: "Disclaimer",
      description: (
        <div className="space-y-2">
          <p className="text-sm text-gray-700">
            Please review and accept the following before proceeding.
          </p>
        </div>
      ),
      bullets: [
        <span key="d1">
          Eviction workflows may have legal implications. You are responsible for compliance with local laws.
        </span>,
        <span key="d2">
          Ensure the selected base lease and entered details are accurate before continuing.
        </span>,
        <span key="d3">
          Uploaded documents may be stored and used for generating eviction notices and related forms.
        </span>,
      ],
      checkboxLabel: <span>I understand and agree to proceed.</span>,
      confirmText: "I Agree",
      cancelText: "Cancel",
      variant: "danger",
      lockBackdrop: true,
    });
    confirmInFlightRef.current = false;

    if (!ok) return;

    // -----------------------------
    // Build payload (same as you have)
    // -----------------------------

    let months_in_defected:
      | Record<string, { rent: number; paid_rent: number }>
      | undefined = undefined;

    if (requiresMonthsInDefected) {
      const cleaned = monthsRows
        .map((r) => ({
          month: r.month.trim(),
          rent: r.rent.trim(),
          paid_rent: r.paid_rent.trim(),
        }))
        .filter((r) => r.month || r.rent !== "" || r.paid_rent !== "");

      if (!cleaned.length) {
        setMonthsError("Please add at least one month, rent, and paid amount.");
        return;
      }

      const seen = new Set<string>();
      const map: Record<string, { rent: number; paid_rent: number }> = {};

      for (const r of cleaned) {
        if (!r.month || r.rent === "" || r.paid_rent === "") {
          setMonthsError("Each row must include month, rent, and paid amount.");
          return;
        }
        if (seen.has(r.month)) {
          setMonthsError(`Duplicate month found: ${r.month}. Please select each month only once.`);
          return;
        }
        seen.add(r.month);

        map[r.month] = {
          rent: Number(r.rent),
          paid_rent: Number(r.paid_rent),
        };
      }

      months_in_defected = map;
      setMonthsError(null);
    } else {
      setMonthsError(null);
    }

    const supportingFiles: File[] =
      supportingDocs.length > 0
        ? supportingDocs.map((it) => renameFileWithTitle(it.file, it.title))
        : [];

    // ✅ Overlay open before request
    overlay.openOverlay("Submitting eviction intake", "Please wait while we process your information...");

    try {
      const result = await dispatch(
        submitEvictionStep1Async({
          ...formData,
          months_in_defected,
          lease_file: leaseFile || undefined,
          supporting_documents: supportingFiles.length > 0 ? supportingFiles : undefined,
        })
      );

      if (submitEvictionStep1Async.fulfilled.match(result)) {
        overlay.succeedOverlay();

        const eligibilityStatus = result.payload?.step_1_data?.eligibility_status;

        // Small UX pause so user can see success state
        setTimeout(() => {
          overlay.closeOverlay();
          if (eligibilityStatus === false) {
            setShowNotEligible(true);
          } else {
            onNext();
          }
        }, 600);

        return;
      }

      // rejected
      const errMsg =
        (result as any)?.payload?.message ||
        (result as any)?.error?.message ||
        "Request failed";

      overlay.failOverlay(errMsg);
    } catch (e: any) {
      overlay.failOverlay(e?.message || "Request failed");
    }
  }, [
    confirm,
    dispatch,
    formData,
    leaseFile,
    monthsRows,
    requiresMonthsInDefected,
    supportingDocs,
    onNext,
    loading.submitStep1,
    overlay,
  ]);

  return (
    <div className="w-full mx-auto">
      {ConfirmModal}

      <LeaseProcessingOverlay
        open={overlay.open}
        status={overlay.status}
        title={overlay.title}
        overrideMessage={overlay.msg}
        onAutoClose={overlay.closeOverlay}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Intake & Eligibility</h2>
        <p className="text-sm text-gray-600 mb-6">
          Upload lease documents and verify eligibility for eviction
        </p>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title of Eviction<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter title of eviction"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State <span className="text-red-500">*</span>
              </label>

              <select
                name="juridiction"
                value={formData.juridiction}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-700 cursor-not-allowed focus:outline-none"
              >
                {US_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state === LOCKED_STATE ? `${state} (${LOCKED_STATE_CODE})` : state}
                  </option>
                ))}
              </select>

              {/* <p className="mt-1 text-xs text-gray-500">
                State is locked to Texas (TX).
              </p> */}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              County <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="county"
              value={formData.county}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter county"
            />
          </div>

          {/* Lease Source */}
          <div className="rounded-lg border border-gray-200 p-4 bg-gray-50">
            <h3 className="text-lg font-semibold mb-2">Lease Source</h3>
            <p className="text-sm text-gray-600 mb-4">
              Select a base lease from your saved list or upload a lease agreement file.
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Select base lease</label>
              <select
                value={formData.base_lease_id}
                onChange={(e) => handleBaseLeaseSelect(e.target.value)}
                disabled={!!leaseFile}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Select Lease</option>
                {leases.map((l) => (
                  <option key={l.lease_id} value={l.lease_id}>
                    {l.lease_title}
                  </option>
                ))}
              </select>
              {leaseFile && (
                <p className="text-xs text-gray-500 mt-1">
                  (Remove uploaded file to select base lease)
                </p>
              )}
            </div>

            {selectedLease && (
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <p className="text-sm text-gray-600">Lease Title:</p>
                <p className="font-medium">{selectedLease.lease_title}</p>

                <button
                  type="button"
                  onClick={clearBaseLease}
                  className="mt-3 text-sm text-red-600 hover:text-red-700"
                >
                  Clear base lease
                </button>
              </div>
            )}

            <div className="text-center my-6">
              <p className="text-gray-500 text-sm">OR</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Lease Agreement
              </label>

              <div
                onDragOver={handleLeaseDragOver}
                onDragLeave={handleLeaseDragLeave}
                onDrop={handleLeaseDrop}
                className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${formData.base_lease_id
                  ? "border-gray-200 bg-gray-100 cursor-not-allowed"
                  : isDraggingLease
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 bg-white"
                  }`}
              >
                <input
                  type="file"
                  id="lease-file"
                  onChange={handleLeaseFileChange}
                  className="hidden"
                  accept={ALLOWED_LEASE_TYPES}
                  disabled={!!formData.base_lease_id}
                />

                {!leaseFile ? (
                  <label
                    htmlFor="lease-file"
                    className={`flex flex-col items-center ${formData.base_lease_id
                      ? "cursor-not-allowed text-gray-400"
                      : "cursor-pointer"
                      }`}
                  >
                    <svg
                      className="w-12 h-12 text-gray-400 mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>

                    <p className="text-sm mb-1">
                      <span className="text-blue-600 font-medium">
                        Click to upload
                      </span>{" "}
                      or drag and drop 30 MB
                    </p>
                    <p className="text-xs text-gray-500">PDF</p>

                    {formData.base_lease_id && (
                      <p className="text-xs text-gray-500 mt-2">
                        (Clear base lease to upload file)
                      </p>
                    )}
                  </label>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg
                        className="w-8 h-8 text-blue-600 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {leaseFile.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(leaseFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeLeaseFile}
                      className="text-red-600 hover:text-red-800"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {leaseSourceError && (
                <p className="text-sm text-red-600 mt-2">{leaseSourceError}</p>
              )}
            </div>
          </div>

          {/* Reason + Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Eviction <span className="text-red-500">*</span>
              </label>

              <select
                name="eviction_reason"
                value={formData.eviction_reason}
                onChange={(e) => {
                  handleInputChange(e);
                  if (e.target.value !== EvictionReason.OTHER) {
                    setFormData((prev) => ({ ...prev, other: "" }));
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select reason</option>
                <option value={EvictionReason.NON_PAYMENT}>Non-payment of Rent</option>
                <option value={EvictionReason.ILLEGAL_ACTIVITY}>Illegal Activity</option>
                <option value={EvictionReason.HOLDOVER_TENANT}>Holdover Tenant</option>
                <option value={EvictionReason.OTHER}>Other</option>
              </select>

              {formData.eviction_reason === EvictionReason.OTHER && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Other <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="other"
                    value={formData.other}
                    onChange={handleInputChange}
                    placeholder="Enter reason..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Months & Rent */}
          {requiresMonthsInDefected && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Months, Rent & Paid Amount</h3>
                  <p className="text-xs text-gray-600">
                    Add each month with rent and paid amount in which the default occurred.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {monthsRows.map((row, idx) => (
                  <div key={idx}>
                    <div className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-4">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Month <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={row.month}
                          onChange={(e) => updateMonthRow(idx, "month", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select month</option>
                          {MONTH_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-4">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Rent  <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.rent}
                          onChange={(e) => updateMonthRow(idx, "rent", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g. 1300"
                        />
                      </div>

                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Paid Amount <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.paid_rent}
                          onChange={(e) => updateMonthRow(idx, "paid_rent", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g. 1200"
                        />
                      </div>

                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeMonthRow(idx)}
                          className="text-red-600 hover:text-red-800"
                          title="Remove"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {idx === monthsRows.length - 1 && (
                      <div className="mt-3 flex justify-center">
                        <button
                          type="button"
                          onClick={addMonthRow}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          + Add month
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {monthsError && <p className="text-sm text-red-600 mt-2">{monthsError}</p>}
            </div>
          )}

          {/* Supporting Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supporting Documents {supportingDocs.length > 0 ? `(${supportingDocs.length})` : ""}
            </label>

            <div
              onDragOver={handleSupportingDragOver}
              onDragLeave={handleSupportingDragLeave}
              onDrop={handleSupportingDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${isDraggingSupporting ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
                }`}
            >
              <input
                ref={supportingInputRef}
                type="file"
                id="supporting-docs"
                multiple
                onChange={handleSupportingDocsChange}
                className="hidden"
                accept={ALLOWED_SUPPORTING_TYPES}
              />

              {supportingDocs.length === 0 ? (
                <label htmlFor="supporting-docs" className="flex flex-col items-center cursor-pointer">
                  <svg
                    className="w-12 h-12 text-gray-400 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop 30 MB
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF
                  </p>
                </label>
              ) : (
                <div className="space-y-3">
                  {supportingDocs.map((it) => {
                    const ext = getExt(it.file.name);
                    const safeTitle = sanitizeTitle(it.title) || stripExt(it.file.name);
                    const willSendName = ext ? `${safeTitle}.${ext}` : safeTitle;

                    return (
                      <div
                        key={it.id}
                        className="bg-white p-3 rounded-md border border-gray-200 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <svg
                              className="w-6 h-6 text-blue-600 mt-0.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>

                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                Original: {it.file.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {(it.file.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeSupportingDoc(it.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Remove"
                          >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 0 010-1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </div>

                        <div className="grid grid-cols-12 gap-3 items-end">
                          <div className="col-span-8">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Document Title (used as file name)
                            </label>
                            <input
                              type="text"
                              value={it.title}
                              onChange={(e) => updateSupportingTitle(it.id, e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g. Proof of Service"
                            />
                          </div>

                          <div className="col-span-4">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Will be sent as
                            </label>
                            <div className="px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-sm text-gray-700 truncate">
                              {willSendName}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <label
                    htmlFor="supporting-docs"
                    className="block text-center text-sm text-blue-600 hover:text-blue-700 cursor-pointer pt-2"
                  >
                    + Add more files
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              name="addition_notes"
              value={formData.addition_notes}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Provide any additional context or details..."
            />
          </div>
        </div>

        {showNotEligible && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Not Eligible</h3>
                <p className="text-sm text-red-700 mt-1">
                  This case does not meet the eligibility requirements. Please review the lease terms and consult with
                  legal counsel before proceeding.
                </p>
              </div>
            </div>
          </div>
        )}

        {error.submitStep1 && <div className="mt-6 text-sm text-red-600">{error.submitStep1}</div>}
      </div>

      <div className="flex justify-between mt-6">
        {/* <button q
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button> */}

        <button
          onClick={handleSubmit}
          disabled={loading.submitStep1}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep1 ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>
    </div>
  );
};

export default Step1IntakeEligibility;
