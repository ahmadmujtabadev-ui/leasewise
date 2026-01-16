
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";

export default function PremisesNoticesCard({
  entity,
  onViewFloorPlan,
}: {
  entity: SubLeaseEntity;
  onViewFloorPlan: () => void;
}) {
  const d = entity.details;

  const floorPlanUrl =
    (entity as any)?.Floor_plan ||
    d.floorPlanRef ||
    (entity as any)?.details?.floorPlanRef ||
    "";

  const hasFloorPlan = Boolean(String(floorPlanUrl || "").trim());

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Premises & Notices</div>
      <div className="mt-1 text-xs text-slate-500">Confirm scope and updated notice addresses</div>

      <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200">
        <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
          <span className="text-slate-500">Premises</span>
          <span className="font-medium text-slate-900 break-words text-right">
            {d.suiteUnit || "—"}
            {d.squareFootage ? `, ${d.squareFootage} SF` : ""}
          </span>
        </div>

        {/* ✅ Only show if floor plan exists */}
        {hasFloorPlan && (
          <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
            <span className="text-slate-500">Floor Plan</span>
            <button
              className="text-sm font-semibold text-blue-600 hover:underline"
              onClick={onViewFloorPlan}
              type="button"
            >
              View floor plan
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
          <span className="text-slate-500">Notices</span>
          <span className="text-sm text-slate-700 break-words text-right">
            Updated notice addresses included in Exhibit B.
          </span>
        </div>
      </div>
    </div>
  );
}
