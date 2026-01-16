
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { cardTitle, money } from "@/constants/subLeaseHelper/constants";

export default function EconomicsPanel({ entity }: { entity: SubLeaseEntity }) {
  const d = entity.details;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className={cardTitle}>Economics & Deposits</div>
      <div className="mt-1 text-xs text-slate-500">Track cash flow alignment with master lease</div>

      <div className="mt-3 space-y-2 text-sm text-slate-700">
        <Line label="Sub-rent" value={`${money(d.monthlyRent)} / month`} />
        <Line label="Escalation" value={d.escalation || "—"} />
        <Line label="CAM & Operating" value={d.camPassThrough || "—"} small />
        <Line label="Utilities" value={d.utilitiesAllocation || "—"} small />
        <Line label="Profit share" value={d.profitShare || "—"} small />

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs font-semibold text-slate-700">Security Deposit</div>
          <div className="mt-1 text-xs text-slate-600">
            Amount:{" "}
            <span className="font-medium text-slate-900">
              {(d as any).securityDeposit ? `$${(d as any).securityDeposit}` : "$12,000"}
            </span>{" "}
            • Top-up: <span className="font-medium text-slate-900">$3,000</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Line({
  label,
  value,
  small,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="shrink-0">{label}</span>
      <span className={`text-right break-words ${small ? "text-xs text-slate-500" : "font-medium"}`}>
        {value}
      </span>
    </div>
  );
}
