"use client";

import React from "react";

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="text-sm font-semibold text-slate-900">{children}</div>;
}

export function SegmentedYesNo({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center rounded-lg bg-slate-100 p-1">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
          !value ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
        }`}
      >
        No
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
          value ? "bg-blue-600 text-white shadow-sm" : "text-slate-600"
        }`}
      >
        Yes
      </button>
    </div>
  );
}
