/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Shield } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { uploadConsentAsync } from "@/services/subLease/asyncThunk";

import PdfDropField from "./PdfDropField";
import ConsentErrorModal from "./ConsentErrorModal";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

const toTrimmed = (v: any) => String(v ?? "").trim();

export default function LandlordConsentUpload({ doc }: { doc?: any }) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((s) => s.subLease.isLoading);

  const leaseData = doc?.leaseData || {};
  const consent = doc?.landlordConsent || {};

  const consentRequired = leaseData?.Landlord_consent === true;

  // only meaningful if upload exists
  const hasConsentUpload = Boolean(
    toTrimmed(consent?.Consent_file) || toTrimmed(consent?.Attachment_name)
  );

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

  // show modal when it becomes "failed" (or first render already failed)
  useEffect(() => {
    const prevHadUpload = prevHadUploadRef.current;
    const prevAnalysis = prevAnalysisRef.current;

    if (consentRequired && hasConsentUpload && consentAnalysis === false) {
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
      const nextHasUpload = Boolean(
        toTrimmed(nextConsent?.Consent_file) || toTrimmed(nextConsent?.Attachment_name)
      );
      const nextAnalysis = nextConsent?.Consent_analysis as boolean | undefined;

      // if failed => open modal
      if (consentRequired && nextHasUpload && nextAnalysis === false) {
        setShowFailModal(true);
        return;
      }

      // verified => clear inputs
      setConsentFile(null);
      setAttachmentName("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      console.error("Consent upload failed:", error);
      setFileError("Upload failed. Please try again.");
    }
  };

  // Render only when sublease exists and consent is required
  if (!doc?.id || !consentRequired) return null;

  // ✅ If verified: show text only (no upload UI)
  if (isVerified) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-emerald-700" />
          <div>
            <div className="text-sm font-semibold text-emerald-800">
              Landlord consent verified ✓
            </div>
            <div className="text-xs text-emerald-700">
              {toTrimmed(consent?.Attachment_name)
                ? `Attachment: ${toTrimmed(consent.Attachment_name)}`
                : "Consent document is approved."}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-slate-500" />
          <div>
            <div className="text-sm font-semibold text-slate-900">Landlord Consent</div>
            <div className="text-xs text-slate-500">
              Required by the executed lease. Upload a consent PDF to proceed.
            </div>
          </div>
        </div>

        {/* ✅ Pending state (uploaded but analysis not yet true/false) */}
        {consentRequired && hasConsentUpload && consentAnalysis === undefined ? (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs font-semibold text-amber-800">
            Consent uploaded and under verification…
          </div>
        ) : null}

        {isFailed ? (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs font-semibold text-rose-700">
            Landlord consent verification failed. Please upload a valid landlord consent document.
          </div>
        ) : null}

        {/* ✅ Upload UI only when NOT verified */}
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <label className="text-xs font-semibold text-slate-600">Attachment name</label>
          <input
            value={attachmentName}
            onChange={(e) => setAttachmentName(e.target.value)}
            placeholder="e.g., Landlord Consent"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          />

          <input
            ref={fileRef}
            type="file"
            className="hidden"
            accept=".pdf,application/pdf"
            onChange={onFileChange}
          />

          <div className="mt-3">
            <PdfDropField
              label=""
              value={consentFile}
              disabled={false}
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
            disabled={loading || !attachmentName.trim() || !consentFile}
            className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Upload attachment
          </button>

          <div className="mt-2 text-xs text-slate-500">PDF only.</div>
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
