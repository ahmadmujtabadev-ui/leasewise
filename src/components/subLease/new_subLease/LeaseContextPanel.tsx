/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useRef, useState } from "react";
import { Building2, Shield, Upload, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { uploadConsentAsync } from "@/services/subLease/asyncThunk";
import { ConsentPill } from "./ConsentPill";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

export default function LeaseContextPanel({ doc }: { doc?: any }) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((s) => s.subLease.isLoading);

  const leaseData = doc?.leaseData || {};
  const consent = doc?.landlordConsent || {};

  const consentRequired = !!leaseData?.Landlord_consent;
  const consentOk = !!consent?.Consent_analysis;

  const badge = useMemo(() => {
    if (!doc) return { text: "Upload base lease to view context", cls: "bg-slate-50 text-slate-700" };
    if (!consentRequired) return { text: "No landlord consent required", cls: "bg-emerald-50 text-emerald-700" };
    if (consentOk) return { text: "Consent verified", cls: "bg-emerald-50 text-emerald-700" };
    return { text: "Landlord consent required", cls: "bg-red-50 text-red-700" };
  }, [doc, consentRequired, consentOk]);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [attachmentName, setAttachmentName] = useState("");
  const [consentFile, setConsentFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>("");

  const pick = () => fileRef.current?.click();

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = "";

    setFileError("");
    if (f && !isPdf(f)) {
      setConsentFile(null);
      setFileError("Only PDF files are allowed.");
      return;
    }
    setConsentFile(f);
  };

  const remove = () => {
    setConsentFile(null);
    setFileError("");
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

    await dispatch(
      uploadConsentAsync({
        subleaseId: doc.id,
        consentFile,
        attachmentName: name,
      }) as any
    ).unwrap();

    setConsentFile(null);
    setAttachmentName("");
  };
  console.log(leaseData)
  console.log(leaseData.Landlord_consent)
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

        <ConsentPill value={leaseData?.Landlord_consent} />

        {doc ? (
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-start justify-between gap-2 text-slate-600">
              <span className="shrink-0">Property</span>
              <span className="min-w-0 text-right font-medium text-slate-900 break-words">
                {leaseData?.Property || "-"}
              </span>
            </div>

            <div className="flex items-start justify-between gap-2 text-slate-600">
              <span className="shrink-0">Term</span>
              <span className="min-w-0 text-right font-medium text-slate-900 break-words">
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
          <div className="mt-1 text-sm text-slate-600 break-words">{leaseData?.Sublease_clause || "-"}</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-sm font-semibold text-slate-900">Use restrictions</div>
          <div className="mt-1 text-sm text-slate-600 break-words">{leaseData?.Restriction || "-"}</div>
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

        {/* Consent attachments (PDF only) */}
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

          {!consentFile ? (
            <button
              type="button"
              disabled={!doc?.id}
              onClick={pick}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload size={16} />
              Choose PDF
            </button>
          ) : (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                <span className="min-w-0 break-words text-xs text-slate-700">{consentFile.name}</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                  onClick={remove}
                >
                  <X size={14} /> Remove
                </button>
              </div>

              <button
                type="button"
                onClick={upload}
                disabled={loading || !attachmentName.trim()}
                className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Upload attachment
              </button>
            </div>
          )}

          {fileError ? <div className="mt-2 text-xs font-semibold text-red-600">{fileError}</div> : null}
          <div className="mt-2 text-xs text-slate-500">PDF only.</div>
        </div>
      </div>
    </div>
  );
}
