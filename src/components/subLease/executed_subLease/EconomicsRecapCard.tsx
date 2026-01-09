"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { money } from "@/constants/subLeaseHelper/format";

export default function EconomicsRecapCard({
  entity,
  onLogView,
}: {
  entity: SubLeaseEntity;
  onLogView: () => void | Promise<void>;
}) {
  const d = entity.details;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Premises & Notices</div>
      <div className="mt-1 text-xs text-slate-500">Confirm scope and updated notice addresses</div>

      <div className="mt-3 space-y-1 text-sm text-slate-700">
        <div>Sub-rent: {money(d.monthlyRent)} / month</div>
        <div>Escalation: {d.escalation || "—"}</div>
        <div>CAM & Operating: {d.camPassThrough || "—"}</div>
        <div>Utilities: {d.utilitiesAllocation || "—"}</div>
        <div>Profit share: {d.profitShare || "—"}</div>
        <div>
          Deposit:{" "}
          {(d as any).securityDeposit
            ? `${money((d as any).securityDeposit)} (Separate; held by landlord)`
            : "$12,000 (Separate; held by landlord)"}
        </div>
      </div>

      <div className="mt-4">
        <button
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          onClick={onLogView}
          type="button"
        >
          Log View
        </button>
      </div>
    </div>
  );
}
