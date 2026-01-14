"use client";

import React from "react";

export default function FormActions({
  onCancel,
  submitting,
  helperText,
}: {
  onCancel: () => void;
  submitting: boolean;
  helperText: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
        onClick={onCancel}
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        Continue to Draft
      </button>
    </div>
  );
}
