/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Building2, Shield } from "lucide-react";
import { ConsentPill } from "./ConsentPill";
import LandlordConsentApprovedCard from "./LandlordConsentApprovedCard";

const toTrimmed = (v: any) => String(v ?? "").trim();

export default function LeaseContextPanel({ doc }: { doc?: any }) {
  const leaseData = doc?.leaseData || {};
  const consent = doc?.landlordConsent || {};

  const consentRequired = leaseData?.Landlord_consent === true;

  const hasConsentUpload = Boolean(
    toTrimmed(consent?.Consent_file) || toTrimmed(consent?.Attachment_name)
  );

  const consentAnalysis = consent?.Consent_analysis as boolean | undefined;

  const isVerified = consentRequired && hasConsentUpload && consentAnalysis === true;
  const isFailed = consentRequired && hasConsentUpload && consentAnalysis === false;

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

        <ConsentPill required={consentRequired} hasUpload={hasConsentUpload} analysis={consentAnalysis} />

        <LandlordConsentApprovedCard show={isVerified} />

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
          <div className="mt-1 break-words text-sm text-slate-600">{leaseData?.Sublease_clause || "-"}</div>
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
      </div>
    </div>
  );
}
