"use client";

import React from "react";
import type { Chip } from "@/constants/subLeaseHelper/constants";

export default function DraftEditorCard({
  updatedAtIso,
  localText,
  setLocalText,
  chips,
  onAiSuggestions,
  onApprove,
}: {
  updatedAtIso: string;
  localText: string;
  setLocalText: (v: string) => void;
  chips: Chip[];
  onAiSuggestions: () => void | Promise<void>;
  onApprove: () => void | Promise<void>;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Sub-lease Draft</div>
          <div className="mt-1 text-xs text-slate-500">
            Last auto-saved {new Date(updatedAtIso).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-slate-200 bg-white">
        <textarea
          value={localText}
          onChange={(e) => setLocalText(e.target.value)}
          className="h-[420px] sm:h-[520px] w-full resize-none rounded-lg px-3 py-3 text-sm text-slate-800 outline-none"
          placeholder="Draft text..."
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <span
            key={c.k}
            className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
          >
            {c.k}: {c.v}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          className="w-full sm:w-auto rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          onClick={onAiSuggestions}
          type="button"
        >
          ✨ AI Suggestions
        </button>

        <button
          className="w-full sm:w-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          onClick={onApprove}
          type="button"
        >
          Approve Sublease
        </button>
      </div>
    </div>
  );
}
