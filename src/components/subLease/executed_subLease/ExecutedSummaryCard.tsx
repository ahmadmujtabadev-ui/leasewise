
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo } from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { money } from "@/constants/subLeaseHelper/format";

function safeDateLabel(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function ExecutedSummaryCard({
  entity,
  onDownloadPdf,
  onDownloadCertificate,
}: {
  entity: SubLeaseEntity;
  onDownloadPdf: () => void | Promise<void>;
  onDownloadCertificate: () => void | Promise<void>;
}) {
  const d = entity.details;

  // ✅ Your API does not return executedAt, so we derive it from signers (tenant signed date)
  const executedAt = useMemo(() => {
    const signers = (entity as any)?.signers || {};
    return (
      signers?.tenant?.Signature_date ||
      signers?.subtenant?.Signature_date ||
      signers?.landlord?.Signature_date ||
      (entity as any)?.updatedAt ||
      (entity as any)?.updated_at
    );
  }, [entity]);

  // ✅ Deposit comes from leaseData.Deposit in your response
  const deposit = useMemo(() => {
    const leaseDeposit = (entity as any)?.leaseData?.Deposit;
    const securityDeposit = (d as any)?.securityDeposit;
    return securityDeposit ?? leaseDeposit ?? null;
  }, [entity, d]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Executed Sub-lease</div>
      <div className="mt-1 text-xs text-slate-500">
        Executed envelope completed on {safeDateLabel(executedAt)}
      </div>

      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <Info label="Sub-lease" value={d.subLeaseLegalEntity || "—"} />

        <Info
          label="Premises"
          value={`${d.suiteUnit || "—"}${d.squareFootage ? `, ${d.squareFootage} SF` : ""}`}
          rightOnDesktop
        />

        <Info label="Term" value={`${d.subLeaseStart || "—"} → ${d.subLeaseEnd || "—"}`} />

        <Info
          label="Sub-rent"
          value={d.monthlyRent ? `${money(d.monthlyRent)} / month` : "—"}
          rightOnDesktop
        />

        <Info
          label="Deposit"
          value={deposit !== null ? money(String(deposit)) : "—"}
        />

        <Info
          label="Status"
          value={(entity as any)?.status || "—"}
          rightOnDesktop
        />
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-2">
        <button
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onDownloadPdf}
          type="button"
        >
          Download Executed PDF
        </button>

        <button
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onDownloadCertificate}
          type="button"
        >
          Download Certificate
        </button>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
  rightOnDesktop,
}: {
  label: string;
  value: string;
  rightOnDesktop?: boolean;
}) {
  return (
    <div className={`space-y-1 ${rightOnDesktop ? "md:text-right" : ""}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-medium text-slate-900 break-words">{value}</div>
    </div>
  );
}
