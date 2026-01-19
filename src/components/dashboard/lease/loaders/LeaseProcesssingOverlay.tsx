"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type LoaderStatus = "idle" | "loading" | "success" | "error";

type Stage = {
  key: string;
  label: string;
  /** time (ms) after start when this stage becomes active */
  atMs: number;
};

type Props = {
  open: boolean;
  status: LoaderStatus;
  title?: string;
  /**
   * If provided, this message overrides stage-based message
   * (useful for error text or custom messages)
   */
  overrideMessage?: string;
  /**
   * When status becomes "success", force message to "Finalizing lease"
   * and keep it visible for this long before calling onAutoClose.
   */
  successHoldMs?: number;
  /**
   * When status becomes "error", keep overlay visible this long
   * (or close immediately if set to 0)
   */
  errorHoldMs?: number;
  /**
   * Called after success/error hold ends (optional).
   * You can close overlay and navigate.
   */
  onAutoClose?: () => void;

  /**
   * Defaults to the schedule you requested:
   * 0-1m: processing lease data
   * 1-2m: ai processing
   * 2-5m: clauses generation (3 min)
   * 5-6m: risk generation
   * 6m+: finalizing lease
   */
  stages?: Stage[];

  /**
   * Optional hint under the message, like "This may take up to 10 minutes"
   */
  hint?: string;
};

const DEFAULT_STAGES: Stage[] = [
  { key: "processing", label: "processing lease data", atMs: 0 },
  { key: "ai", label: "ai processing", atMs: 60_000 },
  { key: "clauses", label: "clauses generation", atMs: 120_000 }, // active for 3 minutes
  { key: "risk", label: "risk generation", atMs: 300_000 },
  { key: "final", label: "finalizing lease", atMs: 360_000 },
];

function formatElapsed(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getActiveStageLabel(stages: Stage[], elapsedMs: number) {
  // Find last stage whose atMs <= elapsedMs
  let active = stages[0]?.label ?? "processing...";
  for (const st of stages) {
    if (elapsedMs >= st.atMs) active = st.label;
    else break;
  }
  return active;
}

export const LeaseProcessingOverlay: React.FC<Props> = ({
  open,
  status,
  title = "Submitting Lease",
  overrideMessage,
  successHoldMs = 900,
  errorHoldMs = 1200,
  onAutoClose,
  stages,
  hint = "This may take several minutes. Please don't close this window.",
}) => {
  const schedule = useMemo(() => {
    const s = (stages?.length ? stages : DEFAULT_STAGES).slice().sort((a, b) => a.atMs - b.atMs);
    // Ensure first stage starts at 0
    if (s.length && s[0].atMs !== 0) s.unshift({ key: "processing", label: "processing lease data", atMs: 0 });
    return s;
  }, [stages]);

  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef<number | null>(null);

  const autoCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start/stop elapsed timer based on open
  useEffect(() => {
    if (!open) {
      startRef.current = null;
      setElapsedMs(0);
      return;
    }

    startRef.current = Date.now();
    setElapsedMs(0);

    const id = setInterval(() => {
      if (!startRef.current) return;
      setElapsedMs(Date.now() - startRef.current);
    }, 250);

    return () => clearInterval(id);
  }, [open]);

  // Auto-close behavior on success / error
  useEffect(() => {
    if (!open) return;

    if (autoCloseTimer.current) {
      clearTimeout(autoCloseTimer.current);
      autoCloseTimer.current = null;
    }

    if (status === "success") {
      autoCloseTimer.current = setTimeout(() => {
        onAutoClose?.();
      }, Math.max(0, successHoldMs));
    }

    if (status === "error") {
      autoCloseTimer.current = setTimeout(() => {
        onAutoClose?.();
      }, Math.max(0, errorHoldMs));
    }

    return () => {
      if (autoCloseTimer.current) {
        clearTimeout(autoCloseTimer.current);
        autoCloseTimer.current = null;
      }
    };
  }, [open, status, successHoldMs, errorHoldMs, onAutoClose]);

  if (!open) return null;

  const stageMessage = getActiveStageLabel(schedule, elapsedMs);

  // If API finishes quickly: show "finalizing lease" immediately
  const message =
    overrideMessage ??
    (status === "success" ? "finalizing lease" : status === "error" ? "request failed" : stageMessage);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      aria-live="polite"
      aria-busy={status === "loading"}
      role="dialog"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />

      {/* Card */}
      <div className="relative w-[92%] max-w-md rounded-2xl bg-white shadow-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600 mt-1">{hint}</p>
          </div>

          {/* elapsed */}
          <div className="text-xs text-gray-500 mt-1 whitespace-nowrap">
            {status === "loading" ? formatElapsed(elapsedMs) : ""}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          {/* Spinner / Status icon */}
          {status === "success" ? (
            <div className="h-12 w-12 rounded-full bg-green-50 border border-green-200 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-green-600"
                />
              </svg>
            </div>
          ) : status === "error" ? (
            <div className="h-12 w-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                <path
                  d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-red-600"
                />
              </svg>
            </div>
          ) : (
            <div className="h-12 w-12 rounded-full border-2 border-gray-200 flex items-center justify-center">
              <div className="h-7 w-7 rounded-full border-2 border-gray-300 border-t-gray-900 animate-spin" />
            </div>
          )}

          {/* Message */}
          <div className="mt-4 text-sm font-medium text-gray-900 capitalize text-center">
            {message}
          </div>

          {/* Optional secondary line */}
          {status === "loading" && (
            <div className="mt-2 text-xs text-gray-500 text-center">
              Steps update every minute (clauses generation ~3 min).
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
