// components/subLease/new_subLease/ConsentErrorModal.tsx
"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConsentErrorModal({
  isOpen,
  onClose,
  onRetry,
}: {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-start gap-4 border-b border-slate-200 p-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="text-red-700" size={20} />
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-900">
              Landlord Consent Verification Failed
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              The uploaded consent document could not be verified. Please upload a valid landlord consent PDF.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            type="button"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-900">What to check:</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li>• Make sure this is the landlord consent letter</li>
              <li>• Ensure signatures / required fields are present</li>
              <li>• Upload a clear readable PDF (not corrupted)</li>
            </ul>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              type="button"
            >
              Close
            </button>

            <button
              onClick={() => {
                onRetry();
                onClose();
              }}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              type="button"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
