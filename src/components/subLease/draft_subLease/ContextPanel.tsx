"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { cardTitle, money } from "@/constants/subLeaseHelper/constants";

export default function ContextPanel({ entity }: { entity: SubLeaseEntity }) {
  const d = entity.details;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className={cardTitle}>Lease Context</div>
      <div className="mt-1 text-xs text-slate-500">Pulled from the executed lease</div>

      <div className="mt-3 space-y-2 text-sm">
        <Row label="Property" value={d.propertyAddress || "—"} />
        <Row label="Term" value={`${d.baseTermStart || "—"} → ${d.baseTermEnd || "—"}`} />
        <Row label="Rent" value={money(d.baseRent)} />
        <Row label="Deposit" value={money(d.baseDeposit)} />
      </div>

      <Box title="Sub-lease clause" value={d.subLeaseClause || "—"} />
      <Box title="Use restrictions" value={d.useRestrictions || "—"} />

      {d.landlordConsentRequired && (
        <div className="mt-2 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Landlord consent required
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className="text-right font-medium text-slate-900 break-words">{value}</span>
    </div>
  );
}

function Box({ title, value }: { title: string; value: string }) {
  return (
    <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="text-xs font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-xs text-slate-600 break-words">{value}</div>
    </div>
  );
}
