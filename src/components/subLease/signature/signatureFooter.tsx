"use client";

import React from "react";

export default function SignatureFooterBar({
  onBack,
  onViewExecuted,
}: {
  onBack: () => void;
  onViewExecuted: () => void;
}) {
  return (
    <div className="mt-4 flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <div>Envelope sent to recipients</div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
        <button
          type="button"
          className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onBack}
        >
          Back
        </button>

        <button
          type="button"
          className="w-full sm:w-auto rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          onClick={onViewExecuted}
        >
          View Executed Summary
        </button>
      </div>
    </div>
  );
}
