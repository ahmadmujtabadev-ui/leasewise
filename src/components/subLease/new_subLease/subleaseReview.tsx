 
"use client";

import React, { useRef, useState } from "react";
import PdfDropField from "./PdfDropField";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

export default function SubleaseReview({
  isBusy,
  onUploadLease,
  subleaseCreated, // keep prop if you still need it somewhere else
}: {
  isBusy: boolean;
  onUploadLease: (file: File) => Promise<void>;
  subleaseCreated: boolean;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [leaseFile, setLeaseFileState] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
console.log({ subleaseCreated });
  // ✅ Component should stay enabled always.
  // If you want to prevent changing file while uploading, disable only when isBusy.
  const filePickDisabled = isBusy; // ✅ NOT subleaseCreated

  const pickLeasePdf = () => {
    if (filePickDisabled) return;
    fileRef.current?.click();
  };

  const setLeaseFile = (f: File | null) => {
    setUploadError("");

    if (f && !isPdf(f)) {
      setLeaseFileState(null);
      setUploadError("Only PDF files are allowed.");
      return;
    }

    setLeaseFileState(f);
  };

  const onLeaseFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = ""; // allow same file again
    setLeaseFile(f);
  };

  const removeLeaseFile = () => {
    setUploadError("");
    setLeaseFileState(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const uploadLease = async () => {
    setUploadError("");

    if (!leaseFile) {
      setUploadError("Please choose a PDF file.");
      return;
    }

    if (!isPdf(leaseFile)) {
      setUploadError("Only PDF files are allowed.");
      return;
    }

    try {
      await onUploadLease(leaseFile);
      setLeaseFileState(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadError("Upload failed. Please try again.");
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <div className="text-xs font-semibold text-slate-600 text-center">
          Review existing sublease
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={onLeaseFileChange}
          disabled={filePickDisabled}
        />

        <div className="mt-2">
          <PdfDropField
            label=""
            value={leaseFile}
            disabled={filePickDisabled}
            hint="Drag & drop a PDF here, or click to browse."
            error={uploadError || null}
            onPickFile={pickLeasePdf}
            onRemove={removeLeaseFile}
            onDropFile={(file: File) => {
              if (filePickDisabled) return;
              if (fileRef.current) fileRef.current.value = "";
              setLeaseFile(file);
            }}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={!leaseFile || isBusy}
        onClick={uploadLease}
        className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isBusy ? "Uploading..." : "Submit Lease to Fetch Data"}
      </button>
    </div>
  );
}
