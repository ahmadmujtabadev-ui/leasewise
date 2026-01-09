"use client";

import React, { useRef, useState } from "react";
import { Building2, Shield, Upload } from "lucide-react";
import type { SubLeaseDetailsForm } from "@/types/subLease";

export default function LeaseContextPanel({
  initialValues,
  onFilesSelected,
  accept = ".pdf,.doc,.docx,.png,.jpg,.jpeg",
  multiple = false,
}: {
  initialValues: SubLeaseDetailsForm;
  onFilesSelected?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [selectedNames, setSelectedNames] = useState<string[]>([]);

  const openPicker = () => fileRef.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    setSelectedNames(files.map((f) => f.name));
    onFilesSelected?.(files);

    // allow selecting the same file again
    e.target.value = "";
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center gap-2">
          <Building2 size={16} className="text-slate-500" />
          <div>
            <div className="text-sm font-semibold text-slate-900">Lease Context</div>
            <div className="text-xs text-slate-500">Pulled from the executed lease</div>
          </div>
        </div>

        <div className="mt-3 space-y-2 text-sm">
          <div className="flex items-start justify-between gap-2 text-slate-600">
            <span className="shrink-0">Property</span>
            <span className="min-w-0 text-right font-medium text-slate-900 break-words">
              {initialValues.propertyAddress}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2 text-slate-600">
            <span className="shrink-0">Term</span>
            <span className="min-w-0 text-right font-medium text-slate-900 break-words">
              {initialValues.baseTermStart} → {initialValues.baseTermEnd}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-slate-600">
            <span>Rent</span>
            <span className="font-medium text-slate-900">${initialValues.baseRent}</span>
          </div>

          <div className="flex items-center justify-between gap-2 text-slate-600">
            <span>Deposit</span>
            <span className="font-medium text-slate-900">${initialValues.baseDeposit}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-sm font-semibold text-slate-900">Sub-lease clause</div>
          <div className="mt-1 text-sm text-slate-600 break-words">{initialValues.subLeaseClause}</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-sm font-semibold text-slate-900">Use restrictions</div>
          <div className="mt-1 text-sm text-slate-600 break-words">{initialValues.useRestrictions}</div>
        </div>

        {initialValues.landlordConsentRequired && (
          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Landlord consent required
          </span>
        )}

        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-slate-500" />
            <div className="text-sm font-semibold text-slate-900">Insurance Summary</div>
          </div>

          <div className="mt-2 text-sm text-slate-600">
            <div>
              Minimum liability:{" "}
              <span className="font-medium text-slate-900">{initialValues.minimumLiability}</span>
            </div>
            <div>
              Additional insured required:{" "}
              <span className="font-medium text-slate-900">
                {initialValues.additionalInsuredRequired ? "Yes" : "No"}
              </span>
            </div>
          </div>
        </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3">
  <div className="text-sm font-semibold text-slate-900">Attachments</div>

  {/* Hidden file input */}
  <input
    ref={fileRef}
    type="file"
    className="hidden"
    accept={accept}
    multiple={multiple}
    onChange={handleChange}
  />

  <button
    type="button"
    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
    onClick={openPicker}
  >
    <Upload size={16} />
    Upload
  </button>

  {/* Selected files with remove (✕) */}
  {selectedNames.length > 0 && (
    <div className="mt-3 space-y-2">
      {selectedNames.map((name) => (
        <div
          key={name}
          className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
        >
          <span className="min-w-0 break-words text-xs text-slate-700">
            {name}
          </span>

          <button
            type="button"
            className="shrink-0 rounded-md border border-slate-200 bg-blue-600 text-white px-2 py-1 text-xs font-semibold hover:text-black hover:bg-slate-100"
            onClick={() => {
              setSelectedNames((prev) => prev.filter((n) => n !== name));
              if (fileRef.current) fileRef.current.value = "";
            }}
            aria-label={`Remove ${name}`}
            title="Remove"
          >
            ✕
          </button>
        </div>
      ))}

    
    </div>
  )}
</div>

      </div>
    </div>
  );
}
