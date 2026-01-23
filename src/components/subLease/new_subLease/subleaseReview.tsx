 
"use client";

import React, { useState } from "react";
import UploadDropzoneCard from "../UploadDropzoneCard";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

export default function SubleaseReview({
  isBusy,
  onUploadLease,
  subleaseCreated, // keeping prop as you requested (not used)
}: {
  isBusy: boolean;
  onUploadLease: (file: File) => Promise<void>;
  subleaseCreated: boolean;
}) {
  const [leaseFile, setLeaseFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string>("");

  // ✅ review section should stay enabled always (only block during upload)
  const disabled = isBusy;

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
      setLeaseFile(null);
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadError("Upload failed. Please try again.");
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <UploadDropzoneCard
        title="Review existing sublease"
        value={leaseFile}
        disabled={disabled || subleaseCreated}
        accept=".pdf,application/pdf"
        subtitle="Drag and drop your lease documents"
        helper="or click to browse and select files"
        buttonLabel="Choose Files"
        error={uploadError || null}
        validateFile={(file) => {
          if (!isPdf(file)) {
            setUploadError("Only PDF files are allowed.");
            return "Only PDF files are allowed.";
          }
          return null;
        }}
        onChange={(file) => {
          setUploadError("");
          setLeaseFile(file);
        }}
      />

      <button
        type="button"
        disabled={!leaseFile || isBusy }
        onClick={uploadLease}
        className="mt-3 inline-flex w-full items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ backgroundColor: "#2D8EEF" }}
      >
        {isBusy ? "Uploading..." : "Submit Lease to Fetch Data"}
      </button>
    </div>
  );
}
