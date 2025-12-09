/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useRef, useState, useEffect } from "react";
import { FileText, Upload, Search, ChevronDown, Check, X } from "lucide-react";
import { GenerateNoticeFormValues, LeaseItem } from "@/types/legal-notice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface GenerateNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: GenerateNoticeFormValues) => void;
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
  const [selectedIssue, setSelectedIssue] = useState("Lease Default");
  const [showIssueDropdown, setShowIssueDropdown] = useState(false);

  const [selectedLeaseId, setSelectedLeaseId] = useState<string | undefined>();
  const [selectedLeaseLabel, setSelectedLeaseLabel] = useState<string>("");

  const [leaseSearch, setLeaseSearch] = useState("");
  const [leaseFile, setLeaseFile] = useState<File | null>(null);
  const [tenantEmail, setTenantEmail] = useState("");
  const [landlordEmail, setLandlordEmail] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showLeaseDropdown, setShowLeaseDropdown] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Reset all form fields when modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      // Reset when modal closes
      setSelectedIssue("Lease Default");
      setShowIssueDropdown(false);
      setSelectedLeaseId(undefined);
      setSelectedLeaseLabel("");
      setLeaseSearch("");
      setLeaseFile(null);
      setTenantEmail("");
      setLandlordEmail("");
      setShowLeaseDropdown(false);
      setIsDragging(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  /* ---------- Helpers ---------- */

  const issues = [
    "Non-Payment of Rent",
    "Lease Default",
    "Termination",
    "Security Deposit Dispute",
    "Other",
  ];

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

  const filteredLeases = normalizedLeases?.filter((lease: LeaseItem) => {
    const label = getLeaseLabel(lease);
    return label.toLowerCase().includes(leaseSearch.toLowerCase());
  });

  const handleSubmit = () => {
    onSubmit({
      issue: selectedIssue,
      baseLeaseId: selectedLeaseId,
      leaseFile,
      tenantEmail,
      landlordEmail,
    });
  };

  // Handler for lease selection - clears file upload
  const handleLeaseSelect = (lease: LeaseItem) => {
    setSelectedLeaseId(lease.lease_id);
    setSelectedLeaseLabel(getLeaseLabel(lease));
    setShowLeaseDropdown(false);
    setLeaseFile(null); // Clear file when lease is selected
  };

  // Handler for file upload - clears lease selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLeaseFile(file);
    if (file) {
      setSelectedLeaseId(undefined); // Clear lease selection when file is uploaded
      setSelectedLeaseLabel("");
    }
  };

  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedLeaseId) {
      setIsDragging(true);
    }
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
      }
    }
  };

  /* ---------- UI ---------- */

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-lg w-full shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FileText size={20} />
              Generate New Legal Notice
            </h2>
            <p className="text-xs font-medium text-blue-600 mt-1">
              Step 1 · Lease & Parties
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Select a lease, upload documents, choose the issue, and add
              tenant/landlord emails.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isSubmitting}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Select Lease (from API) */}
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
                <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-72 overflow-hidden">
                  <div className="p-2 border-b border-gray-100">
                    <div className="relative">
                      <Search
                        className="absolute left-3 top-2.5 text-gray-400"
                        size={16}
                      />
                      <input
                        type="text"
                        placeholder="Search leases..."
                        value={leaseSearch}
                        onChange={(e) => setLeaseSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {filteredLeases.length === 0 && (
                      <div className="px-4 py-3 text-sm text-gray-500">
                        No leases found.
                      </div>
                    )}
                    {filteredLeases.map((lease: LeaseItem) => (
                      <button
                        key={lease._id}
                        type="button"
                        onClick={() => handleLeaseSelect(lease)}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                      >
                        <span className="truncate">
                          {getLeaseLabel(lease)}
                        </span>
                        {selectedLeaseId === lease.lease_id && (
                          <Check size={16} className="text-blue-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="text-center text-sm text-gray-500 font-medium">
            OR
          </div>

          {/* Upload Lease */}
          <div className={selectedLeaseId ? "opacity-50 pointer-events-none" : ""}>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Upload Lease
              {selectedLeaseId && (
                <span className="ml-2 text-xs text-gray-500">(Disabled - Lease selected)</span>
              )}
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-4 flex items-center justify-between transition-colors cursor-pointer disabled:cursor-not-allowed ${
                isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-blue-400"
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
                    {leaseFile
                      ? leaseFile.name
                      : "Drop a PDF here or click to upload"}
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF lease document (max 10 MB)
                  </p>
                </div>
              </div>
              {leaseFile && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLeaseFile(null);
                  }}
                  className="p-1 hover:bg-gray-100 rounded"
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
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Select Issue
            </label>
            <div className="relative">
              <button
                onClick={() => setShowIssueDropdown(!showIssueDropdown)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-left flex items-center justify-between hover:border-gray-400"
              >
                <span className="text-sm text-gray-700">
                  {selectedIssue || "Select Issue"}
                </span>
                <ChevronDown size={16} className="text-gray-400" />
              </button>
              {showIssueDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <div className="p-2">
                    <div className="relative">
                      <Search
                        className="absolute left-3 top-2.5 text-gray-400"
                        size={16}
                      />
                      <input
                        type="text"
                        placeholder="Search issues..."
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {issues.map((issue) => (
                      <button
                        key={issue}
                        onClick={() => {
                          setSelectedIssue(issue);
                          setShowIssueDropdown(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between"
                      >
                        <span>{issue}</span>
                        {selectedIssue === issue && (
                          <Check size={16} className="text-blue-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tenant Email */}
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
          </div>

          {/* Landlord Email */}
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
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoadingOverlay visible/> : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateNoticeModal;