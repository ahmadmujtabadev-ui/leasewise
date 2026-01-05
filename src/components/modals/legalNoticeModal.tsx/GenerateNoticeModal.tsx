/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { FileText, Upload, Search, ChevronDown, Check, X } from "lucide-react";
import { GenerateNoticeFormValues, LeaseItem } from "@/types/legal-notice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  uploadLegalNoticeFileAsync,
  // createLegalNoticeAsync, // (optional: if you still create via separate endpoint)
} from "@/services/legalNotice/asyncThunk";
import { selectLegalNotice } from "@/redux/slices/legalNoticeSlice";

interface GenerateNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: GenerateNoticeFormValues & { legal_notice_id?: string }) => void;
  isSubmitting: boolean;
  leases: any;
}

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

  const [leaseSearch, setLeaseSearch] = useState("");
  const [leaseFile, setLeaseFile] = useState<File | null>(null);

  const [tenantEmail, setTenantEmail] = useState("");
  const [landlordEmail, setLandlordEmail] = useState("");

  const [newTermStart, setNewTermStart] = useState("");
  const [newTermEnd, setNewTermEnd] = useState("");
  const [baseRent, setBaseRent] = useState("");
  const [escalation, setEscalation] = useState("");

  const [otherIssue, setOtherIssue] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // NEW: “Upload Legal Notice PDF” (extract + prefill)
  const [legalNoticePdf, setLegalNoticePdf] = useState<File | null>(null);
  const [extractedNoticeId, setExtractedNoticeId] = useState<string | undefined>();
  const [extractedFileUrl, setExtractedFileUrl] = useState<string | undefined>();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const noticePdfInputRef = useRef<HTMLInputElement | null>(null);

  const [showLeaseDropdown, setShowLeaseDropdown] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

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

      setLegalNoticePdf(null);
      setExtractedNoticeId(undefined);
      setExtractedFileUrl(undefined);

      setShowLeaseDropdown(false);
      setIsDragging(false);
    }
  }, [isOpen]);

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
    setLeaseFile(file);

    if (file) {
      setSelectedLeaseId(undefined);
      setSelectedLeaseLabel("");
      setErrors((p) => ({ ...p, lease: "" }));
    }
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
      if (file.type === "application/pdf") {
        setLeaseFile(file);
        setSelectedLeaseId(undefined);
        setSelectedLeaseLabel("");
        setErrors((p) => ({ ...p, lease: "" }));
      }
    }
  };

  // -----------------------
  // Prefill from Upload API response
  // -----------------------
  const prefillFromUploadResponse = useCallback((api: any) => {
    const data = api?.data ?? {};
    const noticeId = data?.legal_notice_id;
    const notice = data?.legal_notice;

    if (noticeId) setExtractedNoticeId(noticeId);

    // file url for debugging / optional link
    if (notice?.file_url) setExtractedFileUrl(notice.file_url);

    // Issue
    if (notice?.issue) {
      setSelectedIssue(notice.issue);
    }

    // Other issue
    if (notice?.issue === "Other") {
      setOtherIssue(notice?.other_issue || "");
    } else {
      setOtherIssue("");
    }

    // Emails (avoid "N/A")
    const tenant = notice?.tenant_email && notice?.tenant_email !== "N/A" ? notice.tenant_email : "";
    const landlord = notice?.landlord_email && notice?.landlord_email !== "N/A" ? notice.landlord_email : "";

    setTenantEmail(tenant);
    setLandlordEmail(landlord);

    // Renewal data
    // Backend returns renewal_data: null OR object
    const rd = notice?.renewal_data;
    if (notice?.issue === "Lease Renewal" && rd) {
      setNewTermStart(rd?.new_term_start || rd?.New_term_start || "");
      setNewTermEnd(rd?.new_term_end || rd?.New_term_end || "");
      setBaseRent(String(rd?.base_rent || rd?.Base_rent || ""));
      setEscalation(String(rd?.escalation || rd?.Escalation || ""));
    } else {
      // if not renewal, clear
      setNewTermStart("");
      setNewTermEnd("");
      setBaseRent("");
      setEscalation("");
    }

    // Clear validation errors if we prefilled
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
      // NOTE: Adjust payload shape to match your thunk
      // Common patterns:
      // dispatch(uploadLegalNoticeFileAsync({ legal_notice_file: legalNoticePdf })).unwrap()
      // or dispatch(uploadLegalNoticeFileAsync(legalNoticePdf)).unwrap()
      const res = await dispatch(
        uploadLegalNoticeFileAsync({
          legal_notice_file: legalNoticePdf as File,
        } as any)
      ).unwrap();

      prefillFromUploadResponse(res);
    } catch (e: any) {
      // slice already shows toast, but keep local error too
      setErrors((p) => ({
        ...p,
        legalNoticePdf:
          e?.message || "Failed to extract legal notice from uploaded PDF.",
      }));
    }
  };

  // -----------------------
  // Validate on submit
  // -----------------------
  const validateBeforeSubmit = () => {
    const nextErrors: Record<string, string> = {};

    if (!selectedLeaseId && !leaseFile) {
      nextErrors.lease = "Select a lease or upload a PDF lease.";
    }

    if (!tenantEmail.trim()) nextErrors.tenantEmail = "Tenant email is required.";
    if (!landlordEmail.trim()) nextErrors.landlordEmail = "Landlord email is required.";

    const emailOk = (v: string) => /^\S+@\S+\.\S+$/.test(v);
    if (tenantEmail && !emailOk(tenantEmail)) nextErrors.tenantEmail = "Invalid tenant email.";
    if (landlordEmail && !emailOk(landlordEmail)) nextErrors.landlordEmail = "Invalid landlord email.";

    if (isLeaseRenewal) {
      if (!newTermStart) nextErrors.newTermStart = "New term start is required.";
      if (!newTermEnd) nextErrors.newTermEnd = "New term end is required.";
      if (!baseRent.trim()) nextErrors.baseRent = "Base rent is required.";
      if (!escalation.trim()) nextErrors.escalation = "Escalation is required.";
    }

    if (isOther) {
      if (!otherIssue.trim()) nextErrors.otherIssue = "Please enter the issue.";
    }

    setErrors(nextErrors);

    // Helpful debug log (you asked to console which fields are required)
    if (Object.keys(nextErrors).length > 0) {
      console.log("[LegalNotice Modal] Blocking errors:", nextErrors);
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateBeforeSubmit()) return;

    onSubmit({
      issue: selectedIssue,
      baseLeaseId: selectedLeaseId,
      leaseFile,
      tenantEmail,
      landlordEmail,
      doc_id: extractedNoticeId,

      // Renewal
      new_term_start: isLeaseRenewal ? newTermStart : undefined,
      new_term_end: isLeaseRenewal ? newTermEnd : undefined,
      base_rent: isLeaseRenewal ? baseRent : undefined,
      escalation: isLeaseRenewal ? escalation : undefined,

      // Other
      other_issue: isOther ? otherIssue : undefined,

      // NEW: if you already created/saved notice via upload endpoint
      legal_notice_id: extractedNoticeId,
    });
  };

  // -----------------------
  // Responsive modal wrapper
  // -----------------------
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

        {/* Body (scrollable) */}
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

            {errors.legalNoticePdf && (
              <p className="text-sm text-red-600">{errors.legalNoticePdf}</p>
            )}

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
              {leaseFile && (
                <span className="ml-2 text-xs text-gray-500">(Disabled - File uploaded)</span>
              )}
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
                        {selectedLeaseId === lease.lease_id && (
                          <Check size={16} className="text-blue-600" />
                        )}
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
              {selectedLeaseId && (
                <span className="ml-2 text-xs text-gray-500">(Disabled - Lease selected)</span>
              )}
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

                        // clear issue-specific errors/values
                        setErrors((p) => ({
                          ...p,
                          newTermStart: "",
                          newTermEnd: "",
                          baseRent: "",
                          escalation: "",
                          otherIssue: "",
                        }));

                        if (issue !== "Lease Renewal") {
                          setNewTermStart("");
                          setNewTermEnd("");
                          setBaseRent("");
                          setEscalation("");
                        }
                        if (issue !== "Other") setOtherIssue("");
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

          {/* Lease Renewal block (responsive grid) */}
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
                  {errors.newTermStart && (
                    <p className="text-sm text-red-600 mt-1">{errors.newTermStart}</p>
                  )}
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
                  {errors.newTermEnd && (
                    <p className="text-sm text-red-600 mt-1">{errors.newTermEnd}</p>
                  )}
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
                  {errors.baseRent && (
                    <p className="text-sm text-red-600 mt-1">{errors.baseRent}</p>
                  )}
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
                  {errors.escalation && (
                    <p className="text-sm text-red-600 mt-1">{errors.escalation}</p>
                  )}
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
              Tenant Email <span className="text-red-500">*</span>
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
              Landlord Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={landlordEmail}
              onChange={(e) => setLandlordEmail(e.target.value)}
              placeholder="landlord@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.landlordEmail && (
              <p className="text-sm text-red-600 mt-1">{errors.landlordEmail}</p>
            )}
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
