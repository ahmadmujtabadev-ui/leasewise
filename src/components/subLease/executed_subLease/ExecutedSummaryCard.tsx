"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { money } from "@/constants/subLeaseHelper/format";

export default function ExecutedSummaryCard({
  entity,
  onDownloadPdf,
  onDownloadCertificate,
}: {
  entity: SubLeaseEntity;
  onDownloadPdf: () => void;
  onDownloadCertificate: () => void;
}) {
  const d = entity.details;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Executed Sub-lease</div>
      <div className="mt-1 text-xs text-slate-500">Executed envelope completed on Pending execution</div>

      <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
        <Info label="Sub-lease" value={d.subLeaseLegalEntity || "—"} />
        <Info
          label="Premises"
          value={`${d.suiteUnit || "—"}${d.squareFootage ? `, ${d.squareFootage} SF` : ""}`}
          rightOnDesktop
        />

        <Info label="Term" value={`${d.subLeaseStart || "—"} → ${d.subLeaseEnd || "—"}`} />
        <Info label="Sub-rent" value={`${money(d.monthlyRent)} / month`} rightOnDesktop />

        <Info
          label="Deposit"
          value={(d as any).securityDeposit ? money((d as any).securityDeposit) : "$12,000"}
        />

        <Info
          label="Executed at"
          value={entity.executed.executedAt ? new Date(entity.executed.executedAt).toLocaleString() : "—"}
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
