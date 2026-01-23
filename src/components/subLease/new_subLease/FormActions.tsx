"use client";

import React from "react";

export default function FormActions({
  onContinue,
  submitting,
  disabled,
  helperText,
  continueLabel = "Continue to Draft",
}: {
  onContinue: () => void;
  submitting: boolean;
  disabled?: boolean;
  helperText?: string;
  continueLabel?: string;
}) {
  const isDisabled = Boolean(submitting || disabled);

  return (
    <div className="pt-2">
      {helperText ? (
        <div className="mb-2 text-xs font-medium text-slate-500">{helperText}</div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={isDisabled}
          onClick={onContinue}
          className="w-full rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed sm:w-auto"
        >
          {continueLabel}
        </button>
      </div>
    </div>
  );
}
