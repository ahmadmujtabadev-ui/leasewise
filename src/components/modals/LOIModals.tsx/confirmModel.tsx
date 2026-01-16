"use client";

import React from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export const ConfirmModal: React.FC<Props> = ({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}) => {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] bg-black/20 backdrop-blur-sm flex items-center justify-center px-4"
      // ✅ close ONLY if user clicks the backdrop itself
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* ✅ stop propagation so clicks inside never close it */}
      <div
        className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-center pt-6 pb-4">
          <div className={`w-12 h-12 ${danger ? "bg-red-100" : "bg-blue-100"} rounded-full flex items-center justify-center`}>
            <svg className={`w-6 h-6 ${danger ? "text-red-600" : "text-blue-600"}`} viewBox="0 0 24 24" fill="none">
              <path d="M6 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M9 7v-.5a2.5 2.5 0 0 1 2.5-2.5h1A2.5 2.5 0 0 1 15 6.5V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M7 7l1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="px-6 pb-6">
          <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">{title}</h3>
          {message ? <p className="text-sm text-gray-600 text-center mb-6">{message}</p> : null}

          <div className="space-y-3">
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`w-full ${danger ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}
                text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-60`}
            >
              {loading ? "Please wait..." : confirmText}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-60"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
