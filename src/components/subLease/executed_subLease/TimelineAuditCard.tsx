"use client";

import React from "react";

export type AuditItem = { at: string; message: string };

export default function TimelineAuditCard({
  audit,
  onBack,
}: {
  audit: AuditItem[];
  onBack: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Timeline & Audit</div>
      <div className="mt-1 text-xs text-slate-500">Key events for this sub-lease</div>

      <div className="mt-3 space-y-2">
        {audit.length === 0 ? (
          <div className="text-sm text-slate-500">No activity yet.</div>
        ) : (
          audit.map((a, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <div className="text-[11px] text-slate-500">{new Date(a.at).toLocaleString()} • You</div>
              <div className="text-sm font-semibold text-slate-900">{a.message}</div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onBack}
          type="button"
        >
          Back
        </button>
      </div>
    </div>
  );
}
