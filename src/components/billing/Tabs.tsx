// src/components/billing/Tabs.tsx
"use client";

import React from "react";

export type TabKey = "plans" | "active" | "history";

export const BillingTabs: React.FC<{
  value: TabKey;
  onChange: (v: TabKey) => void;
}> = ({ value, onChange }) => {
  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "plans", label: "Plans & Add-ons" },
    { key: "active", label: "Current Plan" },
    { key: "history", label: "Subscription History" },
  ];

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[980px]">
        <div className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-gray-100 p-1 shadow-sm">
          {tabs.map((t) => {
            const active = value === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => onChange(t.key)}
                className={[
                  "w-full rounded-full px-4 py-2 text-sm font-semibold transition",
                  active ? "bg-white text-slate-900 shadow" : "text-gray-600 hover:text-slate-900",
                ].join(" ")}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
