 
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type ConfirmDeductionDialogProps = {
  open: boolean;
  title?: string;

  /** Main disclaimer text (string or JSX) */
  description?: React.ReactNode;

  /** Bullet list (optional) */
  bullets?: React.ReactNode[];

  /** Checkbox label */
  checkboxLabel?: React.ReactNode;

  /** If set, user must type this exact text to enable confirm */
  requireTypeText?: string; // e.g. "CONFIRM"

  /** Button labels */
  cancelText?: string;
  confirmText?: string;

  /** Danger/primary styling */
  variant?: "primary" | "danger";

  /** Disable closing by clicking backdrop (default false) */
  lockBackdrop?: boolean;

  /** Loading state during confirm */
  confirming?: boolean;

  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
};

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function ConfirmDeductionDialog({
  open,
  title = "Confirm to continue",
  description = "Please confirm the details before continuing.",
  bullets,
  checkboxLabel = (
    <>
      I understand this action will <span className="font-semibold">deduct credits</span> and{" "}
      <span className="font-semibold">cannot be undone</span>.
    </>
  ),
  requireTypeText,
  cancelText = "Cancel",
  confirmText = "Yes, continue",
  variant = "danger",
  lockBackdrop = false,
  confirming = false,
  onCancel,
  onConfirm,
}: ConfirmDeductionDialogProps) {
  const [checked, setChecked] = useState(false);
  const [typed, setTyped] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);

  const canConfirm = useMemo(() => {
    const typeOk = requireTypeText ? typed.trim() === requireTypeText : true;
    return checked && typeOk && !confirming;
  }, [checked, typed, requireTypeText, confirming]);

  useEffect(() => {
    if (!open) {
      setChecked(false);
      setTyped("");
      return;
    }

    // Focus the modal when opened
    const t = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 0);

    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmBtnClass =
    variant === "danger"
      ? "bg-red-600 hover:bg-red-700"
      : "bg-blue-600 hover:bg-blue-700";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-black/40"
        onClick={() => {
          if (!lockBackdrop) onCancel();
        }}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative z-[101] w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 shadow-xl outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="confirm-title" className="text-[16px] font-semibold text-slate-900">
              {title}
            </h2>
            <div className="mt-1 text-sm text-slate-600">{description}</div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            ✕
          </button>
        </div>

        {bullets?.length ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-slate-300"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              disabled={confirming}
            />
            <span className="text-sm text-slate-700">{checkboxLabel}</span>
          </label>

          {requireTypeText ? (
            <div className="mt-3">
              <div className="text-xs font-semibold text-slate-600">
                Type <span className="rounded bg-white px-1.5 py-0.5">{requireTypeText}</span> to confirm
              </div>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={requireTypeText}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-200"
                disabled={confirming}
              />
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={confirming}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={() => onConfirm()}
            disabled={!canConfirm}
            className={cx(
              "w-full rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto",
              confirmBtnClass
            )}
          >
            {confirming ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

