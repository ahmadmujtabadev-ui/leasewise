/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { FileText, Upload, Search, ChevronDown, Check, X } from "lucide-react";
import { GenerateNoticeFormValues, LeaseItem } from "@/types/legal-notice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { uploadLegalNoticeFileAsync } from "@/services/legalNotice/asyncThunk";
import { selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";

interface GenerateNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: GenerateNoticeFormValues & { legal_notice_id?: string }) => void;
  isSubmitting: boolean;
  leases: any;
}

type MonthRentRow = { month: string; rent: string };

const MONTH_OPTIONS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const safeParseMaybeJson = (v: any) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  if (typeof v === "string") {
    try {
      return JSON.parse(v);
    } catch {
      return null;
    }
  }
  return null;
};

type SupportingDocItem = {
  id: string;
  file: File;
  title: string;
};

const PDF_ONLY_RULE = FILE_RULES.PDF_ONLY;
const ALLOWED_SUPPORTING_TYPES = ".pdf";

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

const MAX_TOTAL_UPLOAD_SIZE_MB = 40;
const MAX_TOTAL_UPLOAD_SIZE_BYTES = MAX_TOTAL_UPLOAD_SIZE_MB * 1024 * 1024;

const getTotalFilesSize = (files: Array<File | null | undefined>) => {
  return files.reduce((sum, file) => sum + (file?.size || 0), 0);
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

const GenerateNoticeModal: React.FC<GenerateNoticeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
  leases,
}) => {
  const dispatch = useAppDispatch();
  const legalNoticeState = useAppSelector(selectLegalNotice);

  // -----------------------
  // Modal form state
  // -----------------------
  const [selectedIssue, setSelectedIssue] = useState<any>("Lease Default");
  const [showIssueDropdown, setShowIssueDropdown] = useState(false);

  const [selectedLeaseId, setSelectedLeaseId] = useState<string | undefined>();
  const [selectedLeaseLabel, setSelectedLeaseLabel] = useState<string>("");
  const [additionalNote, setAdditionalNote] = useState("");
  const [leaseSearch, setLeaseSearch] = useState("");
  const [leaseFile, setLeaseFile] = useState<File | null>(null);

  const [tenantEmail, setTenantEmail] = useState("");
  const [landlordEmail, setLandlordEmail] = useState("");

  const [newTermStart, setNewTermStart] = useState("");
  const [newTermEnd, setNewTermEnd] = useState("");
  const [baseRent, setBaseRent] = useState("");
  const [escalation, setEscalation] = useState("");
  const [supportingDocs, setSupportingDocs] = useState<SupportingDocItem[]>([]);
  const [supportingDocsError, setSupportingDocsError] = useState<string | null>(null);
  const [isDraggingSupporting, setIsDraggingSupporting] = useState(false);
  const supportingInputRef = useRef<HTMLInputElement | null>(null);
  const [otherIssue, setOtherIssue] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // NEW: Rent fields (same approach as Eviction)
  const [earlyForRent, setEarlyForRent] = useState<string>("");
  const [monthsRows, setMonthsRows] = useState<MonthRentRow[]>([]);
  const [monthsError, setMonthsError] = useState<string | null>(null);

  // Upload Legal Notice PDF (extract + prefill)
  const [legalNoticePdf, setLegalNoticePdf] = useState<File | null>(null);
  const [extractedNoticeId, setExtractedNoticeId] = useState<string | undefined>();
  const [extractedFileUrl, setExtractedFileUrl] = useState<string | undefined>();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noticePdfInputRef = useRef<HTMLInputElement | null>(null);

  const [showLeaseDropdown, setShowLeaseDropdown] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const issues = useMemo(
    () => [
      "Non-Payment of Rent",
      "Lease Default",
      "Termination",
      "Security Deposit Dispute",
      "Lease Renewal",
      "Other",
    ],
    []
  );

  const isLeaseRenewal = selectedIssue === "Lease Renewal";
  const isOther = selectedIssue === "Other";
  const requiresMonthsInDefected = selectedIssue === "Non-Payment of Rent";

  // -----------------------
  // Reset on close
  // -----------------------
  useEffect(() => {
    if (!isOpen) {
      setSelectedIssue("Lease Default");
      setShowIssueDropdown(false);

      setSelectedLeaseId(undefined);
      setSelectedLeaseLabel("");
      setLeaseSearch("");
      setLeaseFile(null);

      setTenantEmail("");
      setLandlordEmail("");

      setNewTermStart("");
      setNewTermEnd("");
      setBaseRent("");
      setEscalation("");

      setOtherIssue("");
      setErrors({});

      setEarlyForRent("");
      setMonthsRows([]);
      setMonthsError(null);
      setAdditionalNote("");
      setLegalNoticePdf(null);
      setExtractedNoticeId(undefined);
      setExtractedFileUrl(undefined);

      setShowLeaseDropdown(false);
      setIsDragging(false);
      setSupportingDocs([]);
      setSupportingDocsError(null);
      setIsDraggingSupporting(false);
    }
  }, [isOpen]);

  // Like eviction: when Non-Payment selected, ensure at least 1 row
  useEffect(() => {
    if (!requiresMonthsInDefected) {
      setMonthsRows([]);
      setMonthsError(null);
      setEarlyForRent("");
      return;
    }
    setMonthsRows((prev) => (prev.length ? prev : [{ month: "", rent: "" }]));
    setMonthsError(null);
  }, [requiresMonthsInDefected]);

  const getLeaseLabel = (lease: LeaseItem) =>
    lease.lease_title ||
    lease.premises_address ||
    lease.property_address ||
    lease.name_tenant ||
    `Lease ${lease.lease_id}`;

  const normalizeLeases = (raw: any): LeaseItem[] => {
    if (Array.isArray(raw)) return raw as LeaseItem[];
    if (raw && Array.isArray(raw.data)) return raw.data as LeaseItem[];
    if (raw && Array.isArray(raw.results)) return raw.results as LeaseItem[];
    if (raw && Array.isArray(raw.items)) return raw.items as LeaseItem[];
    return [];
  };

  // const getCurrentTotalUploadSize = useCallback(
  //   (nextLeaseFile?: File | null, nextSupportingDocs?: SupportingDocItem[]) => {
  //     const lease = nextLeaseFile !== undefined ? nextLeaseFile : leaseFile;
  //     const supporting =
  //       nextSupportingDocs !== undefined ? nextSupportingDocs : supportingDocs;

  //     return getTotalFilesSize([
  //       lease || null,
  //       ...supporting.map((item) => item.file),
  //     ]);
  //   },
  //   [leaseFile, supportingDocs]
  // );

  const normalizedLeases = normalizeLeases(leases?.my_lease);

  const filteredLeases = normalizedLeases.filter((lease: LeaseItem) => {
    const label = getLeaseLabel(lease);
    return label.toLowerCase().includes(leaseSearch.toLowerCase());
  });

  const handleLeaseSelect = (lease: LeaseItem) => {
    setSelectedLeaseId(lease.lease_id);
    setSelectedLeaseLabel(getLeaseLabel(lease));
    setShowLeaseDropdown(false);
    setLeaseFile(null);
    setErrors((p) => ({ ...p, lease: "" }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (!file) return;

    const nextTotal = getTotalFilesSize([
      file,
      ...supportingDocs.map((item) => item.file),
    ]);

    if (nextTotal > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
      setErrors((p) => ({
        ...p,
        lease: `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB.`,
      }));
      e.target.value = "";
      return;
    }

    setLeaseFile(file);
    setSelectedLeaseId(undefined);
    setSelectedLeaseLabel("");
    setErrors((p) => ({ ...p, lease: "" }));
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedLeaseId) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (selectedLeaseId) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];

      if (file.type !== "application/pdf") return;

      const nextTotal = getTotalFilesSize([
        file,
        ...supportingDocs.map((item) => item.file),
      ]);

      if (nextTotal > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
        setErrors((p) => ({
          ...p,
          lease: `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB.`,
        }));
        return;
      }

      setLeaseFile(file);
      setSelectedLeaseId(undefined);
      setSelectedLeaseLabel("");
      setErrors((p) => ({ ...p, lease: "" }));
    }
  };

  // Months rows actions (same as eviction)
  const addMonthRow = useCallback(() => {
    setMonthsRows((prev) => [...prev, { month: "", rent: "" }]);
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

  // -----------------------
  // Prefill from Upload API response
  // -----------------------
  const prefillFromUploadResponse = useCallback((api: any) => {
    const data = api?.data ?? {};
    const noticeId = data?.legal_notice_id;
    const notice = data?.legal_notice;

    if (noticeId) setExtractedNoticeId(noticeId);
    if (notice?.file_url) setExtractedFileUrl(notice.file_url);

    if (notice?.issue) setSelectedIssue(notice.issue);

    if (notice?.issue === "Other") setOtherIssue(notice?.other_issue || "");
    else setOtherIssue("");

    const tenant =
      notice?.tenant_email && notice?.tenant_email !== "N/A" ? notice.tenant_email : "";
    const landlord =
      notice?.landlord_email && notice?.landlord_email !== "N/A" ? notice.landlord_email : "";

    setTenantEmail(tenant);
    setLandlordEmail(landlord);

    const rd = notice?.renewal_data;
    if (notice?.issue === "Lease Renewal" && rd) {
      setNewTermStart(rd?.new_term_start || rd?.New_term_start || "");
      setNewTermEnd(rd?.new_term_end || rd?.New_term_end || "");
      setBaseRent(String(rd?.base_rent || rd?.Base_rent || ""));
      setEscalation(String(rd?.escalation || rd?.Escalation || ""));
    } else {
      setNewTermStart("");
      setNewTermEnd("");
      setBaseRent("");
      setEscalation("");
    }

    // Prefill rent fields if issue is Non-Payment of Rent
    if (notice?.issue === "Non-Payment of Rent") {
      const ef = notice?.early_for_rent ?? notice?.earlyForRent ?? "";
      setEarlyForRent(ef !== null && ef !== undefined ? String(ef) : "");

      const midRaw =
        notice?.months_in_defected ??
        notice?.monthsInDefected ??
        notice?.months_in_defaulted ??
        notice?.monthsInDefaulted ??
        null;

      const mid = safeParseMaybeJson(midRaw);
      if (mid && typeof mid === "object" && !Array.isArray(mid)) {
        const rows = Object.entries(mid).map(([month, rent]) => ({
          month: String(month),
          rent: String(rent),
        }));
        setMonthsRows(rows.length ? rows : [{ month: "", rent: "" }]);
      } else {
        setMonthsRows([{ month: "", rent: "" }]);
      }

      setMonthsError(null);
    } else {
      setEarlyForRent("");
      setMonthsRows([]);
      setMonthsError(null);
    }

    setErrors({});
  }, []);

  // -----------------------
  // Upload Legal Notice PDF -> API -> Prefill fields
  // -----------------------
  const handleExtractAndPrefill = async () => {
    const nextErrors: Record<string, string> = {};
    if (!legalNoticePdf) nextErrors.legalNoticePdf = "Please upload a legal notice PDF first.";

    if (Object.keys(nextErrors).length) {
      setErrors((p) => ({ ...p, ...nextErrors }));
      return;
    }

    try {
      const res = await dispatch(
        uploadLegalNoticeFileAsync({
          legal_notice_file: legalNoticePdf as File,
        } as any)
      ).unwrap();

      prefillFromUploadResponse(res);
    } catch (e: any) {
      setErrors((p) => ({
        ...p,
        legalNoticePdf: e?.message || "Failed to extract legal notice from uploaded PDF.",
      }));
    }
  };

  const filterValidPdfFiles = useCallback((files: File[]) => {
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
  }, []);

  const handleSupportingDocsChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : [];

      if (!files.length) {
        if (supportingInputRef.current) supportingInputRef.current.value = "";
        return;
      }

      const { valid, invalidMessages } = filterValidPdfFiles(files);

      if (invalidMessages.length > 0) {
        setSupportingDocsError(invalidMessages.join("\n"));
        if (supportingInputRef.current) supportingInputRef.current.value = "";
        return;
      }

      const merged = mergeSupportingItems(supportingDocs, valid);
      const nextTotal = getTotalFilesSize([
        leaseFile,
        ...merged.map((item) => item.file),
      ]);

      if (nextTotal > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
        setSupportingDocsError(
          `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB.`
        );
        if (supportingInputRef.current) supportingInputRef.current.value = "";
        return;
      }

      setSupportingDocs(merged);
      setSupportingDocsError(null);

      if (supportingInputRef.current) supportingInputRef.current.value = "";
    },
    [filterValidPdfFiles, supportingDocs, leaseFile]
  );

  const handleSupportingDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(true);
  }, []);

  const handleSupportingDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(false);
  }, []);

  const handleSupportingDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDraggingSupporting(false);

      const droppedFiles = e.dataTransfer.files
        ? Array.from(e.dataTransfer.files)
        : [];

      if (!droppedFiles.length) return;

      const { valid, invalidMessages } = filterValidPdfFiles(droppedFiles);

      if (invalidMessages.length > 0) {
        setSupportingDocsError(invalidMessages.join("\n"));
        return;
      }

      const merged = mergeSupportingItems(supportingDocs, valid);
      const nextTotal = getTotalFilesSize([
        leaseFile,
        ...merged.map((item) => item.file),
      ]);

      if (nextTotal > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
        setSupportingDocsError(
          `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB.`
        );
        return;
      }

      setSupportingDocs(merged);
      setSupportingDocsError(null);
    },
    [filterValidPdfFiles, supportingDocs, leaseFile]
  );

  const removeSupportingDoc = useCallback((id: string) => {
    setSupportingDocs((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const updateSupportingTitle = useCallback((id: string, title: string) => {
    setSupportingDocs((prev) =>
      prev.map((it) => (it.id === id ? { ...it, title } : it))
    );
  }, []);

  // -----------------------
  // Validate on submit
  // -----------------------
  const validateBeforeSubmit = () => {
    const nextErrors: Record<string, string> = {};

    if (!selectedLeaseId && !leaseFile) {
      nextErrors.lease = "Select a lease or upload a PDF lease.";
    }

    // if (!tenantEmail.trim()) nextErrors.tenantEmail = "Tenant email is required.";
    // if (!landlordEmail.trim()) nextErrors.landlordEmail = "Landlord email is required.";

    // const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v);
    // if (tenantEmail && !emailOk(tenantEmail)) nextErrors.tenantEmail = "Invalid tenant email.";
    // if (landlordEmail && !emailOk(landlordEmail)) nextErrors.landlordEmail = "Invalid landlord email.";

    if (isLeaseRenewal) {
      if (!newTermStart) nextErrors.newTermStart = "New term start is required.";
      if (!newTermEnd) nextErrors.newTermEnd = "New term end is required.";
      if (!baseRent.trim()) nextErrors.baseRent = "Base rent is required.";
      if (!escalation.trim()) nextErrors.escalation = "Escalation is required.";
    }

    if (isOther) {
      if (!otherIssue.trim()) nextErrors.otherIssue = "Please enter the issue.";
    }

    // Non-Payment: validate early_for_rent + months rows (same as eviction)
    if (requiresMonthsInDefected) {
      const efNum = Number(earlyForRent);
      if (!earlyForRent.trim() || !Number.isFinite(efNum) || efNum <= 0) {
        nextErrors.earlyForRent = "Early for rent must be a positive number.";
      }

      const cleaned = monthsRows
        .map((r) => ({ month: r.month.trim(), rent: r.rent.trim() }))
        .filter((r) => r.month && r.rent !== "");

      if (!cleaned.length) {
        setMonthsError("Please add at least one month and rent amount.");
      } else {
        const seen = new Set<string>();
        for (const r of cleaned) {
          if (seen.has(r.month)) {
            setMonthsError(`Duplicate month found: ${r.month}. Please select each month only once.`);
            break;
          }
          seen.add(r.month);

          // const rentNum = Number(r.rent);
          // if (!Number.isFinite(rentNum) || rentNum <= 0) {
          //   setMonthsError("Rent amount must be a positive number.");
          //   break;
          // }
        }
      }
    } else {
      setMonthsError(null);
    }

    setErrors(nextErrors);

    // if (Object.keys(nextErrors).length > 0) {
    //   console.log("[LegalNotice Modal] Blocking errors:", nextErrors);
    // }

    // block if monthsError exists (when non-payment)
    if (requiresMonthsInDefected && monthsError) return false;

    return Object.keys(nextErrors).length === 0;
  };

  // const buildMonthsInDefectedMap = () => {
  //   const cleaned = monthsRows
  //     .map((r) => ({ month: r.month.trim(), rent: r.rent.trim() }))
  //     .filter((r) => r.month && r.rent !== "");

  //   const map: Record<string, number> = {};
  //   cleaned.forEach((r) => {
  //     map[r.month] = Number(r.rent);
  //   });

  //   return map;
  // };

  const handleSubmit = () => {
    setMonthsError(null);

    if (!validateBeforeSubmit()) return;

    let months_in_defected: Record<string, number> | undefined = undefined;

    if (requiresMonthsInDefected) {
      const cleaned = monthsRows
        .map((r) => ({ month: r.month.trim(), rent: r.rent.trim() }))
        .filter((r) => r.month && r.rent !== "");

      if (!cleaned.length) {
        setMonthsError("Please add at least one month and rent amount.");
        return;
      }

      const seen = new Set<string>();
      const map: Record<string, number> = {};

      for (const r of cleaned) {
        if (seen.has(r.month)) {
          setMonthsError(`Duplicate month found: ${r.month}. Please select each month only once.`);
          return;
        }
        seen.add(r.month);

        const rentNum = Number(r.rent);
        if (!Number.isFinite(rentNum) || rentNum <= 0) {
          setMonthsError("Rent amount must be a positive number.");
          return;
        }

        map[r.month] = rentNum;
      }

      months_in_defected = map;
      setMonthsError(null);
    }

    const supportingFiles: File[] =
      supportingDocs.length > 0
        ? supportingDocs.map((it) => renameFileWithTitle(it.file, it.title))
        : [];

    const totalUploadSize = getTotalFilesSize([
      leaseFile,
      ...supportingFiles,
    ]);

    if (totalUploadSize > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
      setErrors((p) => ({
        ...p,
        lease: `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB.`,
      }));
      return;
    }

    console.log("supportingFiles before onSubmit:", supportingFiles);

    onSubmit({
      issue: selectedIssue,
      baseLeaseId: selectedLeaseId,
      leaseFile,
      tenantEmail,
      landlordEmail,
      additional_note: additionalNote.trim() || undefined,
      doc_id: extractedNoticeId,
      new_term_start: isLeaseRenewal ? newTermStart : undefined,
      new_term_end: isLeaseRenewal ? newTermEnd : undefined,
      base_rent: isLeaseRenewal ? baseRent : undefined,
      escalation: isLeaseRenewal ? escalation : undefined,
      other_issue: isOther ? otherIssue : undefined,
      early_for_rent: requiresMonthsInDefected ? Number(earlyForRent) : undefined,
      months_in_defected,
      legal_notice_id: extractedNoticeId,
      supporting_documents: supportingFiles,
    } as any);
  };

  if (!isOpen) return null;
  const extracting = Boolean(legalNoticeState?.uploadLoading);

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-start sm:items-center justify-center p-3 sm:p-6 backdrop-blur-[1px]">
      <div className="bg-white rounded-lg w-full max-w-lg sm:max-w-xl shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-start justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="pr-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FileText size={20} />
              Generate New Legal Notice
            </h2>
            <p className="text-xs font-medium text-blue-600 mt-1">Step 1 · Lease & Parties</p>
            <p className="text-sm text-gray-500 mt-1">
              Select a lease, upload documents, choose the issue, and add tenant/landlord emails.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting || extracting}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto">
          {/* Upload Legal Notice PDF (Extract + Prefill) */}
          <div className="border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">Upload Legal Notice (PDF)</p>
                <p className="text-xs text-gray-500">
                  Upload an existing legal notice PDF to auto-extract and prefill fields.
                </p>
              </div>

              {extractedFileUrl ? (
                <a
                  href={extractedFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                >
                  View extracted PDF
                </a>
              ) : null}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                ref={noticePdfInputRef}
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setLegalNoticePdf(f);
                  setErrors((p) => ({ ...p, legalNoticePdf: "" }));
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                disabled={isSubmitting || extracting}
              />

              <button
                type="button"
                onClick={handleExtractAndPrefill}
                disabled={!legalNoticePdf || isSubmitting || extracting}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {extracting ? <LoadingOverlay visible /> : "Upload"}
              </button>
            </div>

            {errors.legalNoticePdf && <p className="text-sm text-red-600">{errors.legalNoticePdf}</p>}

            {extractedNoticeId && (
              <p className="text-xs text-gray-500">
                Extracted Notice ID: <span className="font-medium">{extractedNoticeId}</span>
              </p>
            )}
          </div>

          {/* Select Lease */}
          <div className={leaseFile ? "opacity-50 pointer-events-none" : ""}>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Select Lease
              {leaseFile && <span className="ml-2 text-xs text-gray-500">(Disabled - File uploaded)</span>}
            </label>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLeaseDropdown(!showLeaseDropdown)}
                disabled={!!leaseFile}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left flex items-center justify-between hover:border-gray-400 disabled:cursor-not-allowed disabled:bg-gray-50"
              >
                <span className="text-sm text-gray-700">
                  {selectedLeaseLabel || "Search and select a lease..."}
                </span>
                <ChevronDown className="text-gray-400" size={16} />
              </button>

              {showLeaseDropdown && !leaseFile && (
                <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden max-h-[50vh] sm:max-h-72">
                  <div className="p-2 border-b border-gray-100">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                      <input
                        type="text"
                        placeholder="Search leases..."
                        value={leaseSearch}
                        onChange={(e) => setLeaseSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="max-h-[40vh] overflow-y-auto">
                    {filteredLeases.length === 0 && (
                      <div className="px-4 py-3 text-sm text-gray-500">No leases found.</div>
                    )}

                    {filteredLeases.map((lease: LeaseItem) => (
                      <button
                        key={lease._id}
                        type="button"
                        onClick={() => handleLeaseSelect(lease)}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                      >
                        <span className="truncate">{getLeaseLabel(lease)}</span>
                        {selectedLeaseId === lease.lease_id && <Check size={16} className="text-blue-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {errors.lease && <p className="text-sm text-red-600 mt-2">{errors.lease}</p>}
          </div>

          <div className="text-center text-sm text-gray-500 font-medium">OR</div>

          {/* Upload Lease */}
          <div className={selectedLeaseId ? "opacity-50 pointer-events-none" : ""}>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Upload Lease
              {selectedLeaseId && <span className="ml-2 text-xs text-gray-500">(Disabled - Lease selected)</span>}
            </label>

            <div
              className={`border-2 border-dashed rounded-lg p-4 flex items-center justify-between transition-colors cursor-pointer ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"
                }`}
              onClick={() => !selectedLeaseId && fileInputRef.current?.click()}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Upload className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {leaseFile ? leaseFile.name : "Drop a PDF here or click to upload"}
                  </p>
                  <p className="text-xs text-gray-500">PDF lease document (max 10 MB)</p>
                </div>
              </div>

              {leaseFile && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLeaseFile(null);
                  }}
                  className="p-1 hover:bg-gray-100 rounded"
                  type="button"
                >
                  <X size={16} className="text-gray-600" />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={!!selectedLeaseId}
            />
          </div>

          {/* Supporting Documents */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Supporting Documents {supportingDocs.length > 0 ? `(${supportingDocs.length})` : ""}
            </label>

            <div
              onDragOver={handleSupportingDragOver}
              onDragLeave={handleSupportingDragLeave}
              onDrop={handleSupportingDrop}
              className={`relative border-2 border-dashed rounded-lg p-4 transition-colors ${isDraggingSupporting ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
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
                disabled={isSubmitting || extracting}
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
                    <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PDF</p>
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
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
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

            {supportingDocsError && (
              <p className="text-sm text-red-600 mt-2 whitespace-pre-line">{supportingDocsError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Additional Note
            </label>

            <div className="rounded-lg border border-gray-300 bg-white transition-all focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
              <textarea
                value={additionalNote}
                onChange={(e) => setAdditionalNote(e.target.value)}
                placeholder="Add any extra context, instructions, or notes here..."
                rows={4}
                maxLength={1000}
                className="w-full resize-none rounded-lg bg-transparent px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            <div className="mt-1 flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Optional field for any additional instructions.
              </p>
              <p className="text-xs text-gray-400">
                {additionalNote.length}/1000
              </p>
            </div>
          </div>
          {/* Select Issue */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Select Issue</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowIssueDropdown(!showIssueDropdown)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left flex items-center justify-between hover:border-gray-400"
              >
                <span className="text-sm text-gray-700">{selectedIssue || "Select Issue"}</span>
                <ChevronDown size={16} className="text-gray-400" />
              </button>

              {showIssueDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-[45vh] overflow-y-auto">
                  {issues.map((issue) => (
                    <button
                      key={issue}
                      type="button"
                      onClick={() => {
                        setSelectedIssue(issue);
                        setShowIssueDropdown(false);

                        setErrors((p) => ({
                          ...p,
                          newTermStart: "",
                          newTermEnd: "",
                          baseRent: "",
                          escalation: "",
                          otherIssue: "",
                          earlyForRent: "",
                        }));

                        if (issue !== "Lease Renewal") {
                          setNewTermStart("");
                          setNewTermEnd("");
                          setBaseRent("");
                          setEscalation("");
                        }
                        if (issue !== "Other") setOtherIssue("");

                        if (issue !== "Non-Payment of Rent") {
                          setEarlyForRent("");
                          setMonthsRows([]);
                          setMonthsError(null);
                        }
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                    >
                      <span>{issue}</span>
                      {selectedIssue === issue && <Check size={16} className="text-blue-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Non-Payment: Early for rent */}
          {requiresMonthsInDefected && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Early for rent <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={earlyForRent}
                onChange={(e) => {
                  setEarlyForRent(e.target.value);
                  setErrors((p) => ({ ...p, earlyForRent: "" }));
                }}
                placeholder="e.g. 1200"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.earlyForRent && <p className="text-sm text-red-600 mt-1">{errors.earlyForRent}</p>}
            </div>
          )}

          {/* Non-Payment: Months & Rent (same UI as eviction) */}
          {requiresMonthsInDefected && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Months & Rent</h3>
                  <p className="text-xs text-gray-600">
                    Add each month and the rent amount. This will be sent as <b>months_in_defected</b>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addMonthRow}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add month
                </button>
              </div>

              <div className="space-y-3">
                {monthsRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-6">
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

                    <div className="col-span-5">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Rent Amount <span className="text-red-500">*</span>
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
                ))}
              </div>

              {monthsError && <p className="text-sm text-red-600 mt-2">{monthsError}</p>}
            </div>
          )}

          {/* Lease Renewal block */}
          {isLeaseRenewal && (
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">Lease Renewal Details</p>
                <p className="text-xs text-gray-500">These fields are required for Lease Renewal.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    New term start <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={newTermStart}
                    onChange={(e) => setNewTermStart(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.newTermStart && <p className="text-sm text-red-600 mt-1">{errors.newTermStart}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    New term end <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={newTermEnd}
                    onChange={(e) => setNewTermEnd(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.newTermEnd && <p className="text-sm text-red-600 mt-1">{errors.newTermEnd}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Base rent (monthly) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={baseRent}
                    onChange={(e) => setBaseRent(e.target.value)}
                    placeholder="e.g., 2500"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.baseRent && <p className="text-sm text-red-600 mt-1">{errors.baseRent}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Escalation (% annually) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={escalation}
                    onChange={(e) => setEscalation(e.target.value)}
                    placeholder="e.g., 3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.escalation && <p className="text-sm text-red-600 mt-1">{errors.escalation}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Other issue input */}
          {isOther && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Other Issue <span className="text-red-500">*</span>
              </label>
              <input
                value={otherIssue}
                onChange={(e) => setOtherIssue(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.otherIssue && <p className="text-sm text-red-600 mt-1">{errors.otherIssue}</p>}
            </div>
          )}

          {/* Emails */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Tenant Email
            </label>
            <input
              type="email"
              value={tenantEmail}
              onChange={(e) => setTenantEmail(e.target.value)}
              placeholder="tenant@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.tenantEmail && <p className="text-sm text-red-600 mt-1">{errors.tenantEmail}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Landlord Email
            </label>
            <input
              type="email"
              value={landlordEmail}
              onChange={(e) => setLandlordEmail(e.target.value)}
              placeholder="landlord@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.landlordEmail && <p className="text-sm text-red-600 mt-1">{errors.landlordEmail}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 sm:p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
            disabled={isSubmitting || extracting}
            type="button"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting || extracting}
            type="button"
          >
            {isSubmitting ? <LoadingOverlay visible /> : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateNoticeModal;
