// src/features/billing/components/ActivePlanTab.tsx
"use client";

import React from "react";
import { useAppSelector } from "@/hooks/hooks";
import { getProductById } from "@/constants/pricingCatalog";

export const ActivePlanTab: React.FC = () => {
  const active = useAppSelector((s) => s.billingSubscription.activePlan);

  if (!active) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="text-lg font-semibold text-slate-900">No active plan</div>
        <div className="mt-1 text-sm text-gray-500">
          Purchase a plan from the Plans tab to activate it.
        </div>
      </div>
    );
  }

  const p = getProductById(active.productId);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="text-lg font-semibold text-slate-900">Current Plan</div>
      <div className="mt-1 text-sm text-gray-500">Your active subscription/plan details.</div>

      <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="text-sm font-semibold text-slate-900">{active.name}</div>
        <div className="mt-1 text-xs text-gray-500">
          Activated: {new Date(active.activatedAt).toLocaleString()}
        </div>

        {p?.included?.length ? (
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-600">
            {p.included.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
};
