// components/subLease/new_subLease/LeaseContextPanel.tsx
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Building2, Shield } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { uploadConsentAsync } from "@/services/subLease/asyncThunk";
import { ConsentPill } from "./ConsentPill";
import PdfDropField from "./PdfDropField";
import ConsentErrorModal from "./ConsentErrorModal";
import LandlordConsentApprovedCard from "./LandlordConsentApprovedCard";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

const toTrimmed = (v: any) => String(v ?? "").trim();

export default function LeaseContextPanel({ doc }: { doc?: any }) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((s) => s.subLease.isLoading);

  const leaseData = doc?.leaseData || {};
  const consent = doc?.landlordConsent || {};

  // consent required or not
  const consentRequired = leaseData?.Landlord_consent === true;

  // Consent "exists" only if file/name is present
  const hasConsentUpload = Boolean(toTrimmed(consent?.Consent_file) || toTrimmed(consent?.Attachment_name));

  // analysis only meaningful when uploaded
  const consentAnalysis = consent?.Consent_analysis as boolean | undefined;
  const isVerified = consentRequired && hasConsentUpload && consentAnalysis === true;
  const isFailed = consentRequired && hasConsentUpload && consentAnalysis === false;

  const fileRef = useRef<HTMLInputElement | null>(null);

  const prevHadUploadRef = useRef<boolean | undefined>(undefined);
  const prevAnalysisRef = useRef<boolean | undefined>(undefined);

  const [attachmentName, setAttachmentName] = useState("");
  const [consentFile, setConsentFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [showFailModal, setShowFailModal] = useState(false);

  // ✅ Open modal ONLY when:
  // - consent is required
  // - consent was uploaded
  // - verification failed
  // - and it becomes failed (or first load already failed with upload present)
  useEffect(() => {
    const prevHadUpload = prevHadUploadRef.current;
    const prevAnalysis = prevAnalysisRef.current;

    if (consentRequired && hasConsentUpload && consentAnalysis === false) {
      // open on first load OR transitions
      if (prevHadUpload !== true || prevAnalysis !== false) {
        setShowFailModal(true);
      }
    }

    prevHadUploadRef.current = hasConsentUpload;
    prevAnalysisRef.current = consentAnalysis;
  }, [consentRequired, hasConsentUpload, consentAnalysis]);

  const pick = () => fileRef.current?.click();

  const setPickedFile = (f: File | null) => {
    setFileError("");

    if (f && !isPdf(f)) {
      setConsentFile(null);
      setFileError("Only PDF files are allowed.");
      return;
    }

    setConsentFile(f);
  };

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = "";
    setPickedFile(f);
  };

  const remove = () => {
    setConsentFile(null);
    setFileError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleRetry = () => {
    setConsentFile(null);
    setAttachmentName("");
    setFileError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const upload = async () => {
    if (!doc?.id) return;

    const name = attachmentName.trim();
    if (!name) {
      setFileError("Attachment name is required.");
      return;
    }

    if (!consentFile) {
      setFileError("Please choose a PDF file.");
      return;
    }

    setFileError("");

    try {
      const response = await dispatch(
        uploadConsentAsync({
          subleaseId: doc.id,
          consentFile,
          attachmentName: name,
        }) as any
      ).unwrap();

      const nextConsent = response?.landlordConsent ?? {};
      const nextHasUpload = Boolean(toTrimmed(nextConsent?.Consent_file) || toTrimmed(nextConsent?.Attachment_name));
      const nextAnalysis = nextConsent?.Consent_analysis as boolean | undefined;

      // If upload exists and failed => open modal
      if (consentRequired && nextHasUpload && nextAnalysis === false) {
        setShowFailModal(true);
        return;
      }

      // If verified => clear input fields
      if (consentRequired && nextHasUpload && nextAnalysis === true) {
        setConsentFile(null);
        setAttachmentName("");
        if (fileRef.current) fileRef.current.value = "";
        return;
      }

      // If API doesn’t return analysis, still clear local form (optional)
      setConsentFile(null);
      setAttachmentName("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      console.error("Upload failed:", error);
      setFileError("Upload failed. Please try again.");
    }
  };

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-slate-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900">Lease Context</div>
              <div className="text-xs text-slate-500">Pulled from the executed lease</div>
            </div>
          </div>

          {/* ✅ Pill shows:
              - Not required
              - Required (waiting upload)
              - Verified (after upload)
              - Failed (after upload)
          */}
          <ConsentPill required={consentRequired} hasUpload={hasConsentUpload} analysis={consentAnalysis} />

          {/* ✅ show approved ONLY after consent upload + verified */}
          <LandlordConsentApprovedCard show={isVerified} />

          {/* ✅ show "failed" inline ONLY after upload + failed */}
          {isFailed ? (
            <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
              Landlord consent verification failed. Please upload a valid landlord consent document.
            </div>
          ) : null}

          {doc ? (
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-start justify-between gap-2 text-slate-600">
                <span className="shrink-0">Property</span>
                <span className="min-w-0 break-words text-right font-medium text-slate-900">
                  {leaseData?.Property || "-"}
                </span>
              </div>

              <div className="flex items-start justify-between gap-2 text-slate-600">
                <span className="shrink-0">Term</span>
                <span className="min-w-0 break-words text-right font-medium text-slate-900">
                  {leaseData?.Term || "-"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 text-slate-600">
                <span>Deposit</span>
                <span className="font-medium text-slate-900">{leaseData?.Deposit ?? "-"}</span>
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-3 p-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm font-semibold text-slate-900">Sub-lease clause</div>
            <div className="mt-1 break-words text-sm text-slate-600">
              {leaseData?.Sublease_clause || "-"}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm font-semibold text-slate-900">Use restrictions</div>
            <div className="mt-1 break-words text-sm text-slate-600">{leaseData?.Restriction || "-"}</div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-slate-500" />
              <div className="text-sm font-semibold text-slate-900">Insurance Summary</div>
            </div>

            <div className="mt-2 text-sm text-slate-600">
              <div>
                Minimum liability:{" "}
                <span className="font-medium text-slate-900">{leaseData?.Minimum_liability ?? "-"}</span>
              </div>
              <div>
                Additional insured required:{" "}
                <span className="font-medium text-slate-900">
                  {leaseData?.Additional_insured_required ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </div>

          {/* Consent upload block */}
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-sm font-semibold text-slate-900">Attachments</div>

            <div className="mt-2">
              <label className="text-xs font-semibold text-slate-600">Attachment name</label>
              <input
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g., Landlord Consent"
                disabled={!doc?.id}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50"
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept=".pdf,application/pdf"
              onChange={onFileChange}
              disabled={!doc?.id}
            />

            <div className="mt-3">
              <PdfDropField
                label=""
                value={consentFile}
                disabled={!doc?.id}
                hint="Drag & drop a PDF here, or click to browse."
                error={fileError || null}
                onPickFile={pick}
                onRemove={remove}
                onDropFile={(file: File) => {
                  if (fileRef.current) fileRef.current.value = "";
                  setPickedFile(file);
                }}
              />
            </div>

            <button
              type="button"
              onClick={upload}
              disabled={loading || !doc?.id || !attachmentName.trim() || !consentFile}
              className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Upload attachment
            </button>

            <div className="mt-2 text-xs text-slate-500">PDF only.</div>
          </div>
        </div>
      </div>

      <ConsentErrorModal
        isOpen={showFailModal}
        onClose={() => setShowFailModal(false)}
        onRetry={handleRetry}
      />
    </>
  );
}
