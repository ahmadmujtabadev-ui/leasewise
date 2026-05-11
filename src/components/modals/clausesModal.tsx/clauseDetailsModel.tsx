/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Check, Pencil, AlertTriangle } from "lucide-react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { clampText } from "@/utils/text";

export type ClauseHistoryComment = {
  text: string;
  author?: string;
  created_at?: string;
};

export type ClauseHistoryEntry = {
  status?: string;
  clause_details?: string;
  current_version?: string;
  ai_confidence_score?: number;
  ai_suggested_clause_details?: string;
  comment?: ClauseHistoryComment[];
  risk?: string;
  risk_line?: string;
  Recommendation?: string;
  Analysis?: string;
  compare_loi_vs_lease?: string;
  accepted_ai?: boolean;
  created_at?: string;
  updated_at?: string;

  why_suggestion?: string;
  why_suggestions?: string;

  suggestion_type?: string;
  language_updated?: string;
};

type Props = {
  loading?: boolean;
  onClose: () => void;
  clause: any;

  history?: ClauseHistoryEntry | { Content?: ClauseHistoryEntry } | any;

  // ✅ allow async so we can await and show loading correctly
  onApprove?: () => Promise<void> | void;
  onReject?: () => Promise<void> | void;

  onSaveCurrentVersion?: (text: string) => Promise<boolean | void>;
  onAddComment?:
  | ((text: string) => Promise<ClauseHistoryComment | undefined>)
  | ((text: string) => ClauseHistoryComment | undefined);
};

function normalizeStatus(s?: string) {
  const v = String(s ?? "").trim().toLowerCase();
  if (!v) return "pending";
  if (v.includes("approve")) return "approved";
  if (v.includes("reject")) return "rejected";
  if (v.includes("pending")) return "pending";
  return v;
}

function normalizeRisk(s?: string) {
  const v = String(s ?? "").trim().toLowerCase();
  if (!v) return "low";
  if (v.includes("high")) return "high";
  if (v.includes("med")) return "medium";
  if (v.includes("low")) return "low";
  return v;
}

function StatusBadge({ value }: { value: string }) {
  const v = normalizeStatus(value);

  const cls =
    v === "approved"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : v === "rejected"
        ? "bg-rose-50 text-rose-700 ring-rose-200"
        : "bg-slate-50 text-slate-700 ring-slate-200";

  const label =
    v === "approved" ? "Approved" : v === "rejected" ? "Rejected" : "Pending";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset ${cls}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${v === "approved"
          ? "bg-emerald-500"
          : v === "rejected"
            ? "bg-rose-500"
            : "bg-slate-400"
          }`}
      />
      {label}
    </span>
  );
}

function RiskBadge({ value }: { value: string }) {
  const v = normalizeRisk(value);

  const cls =
    v === "high"
      ? "bg-rose-50 text-rose-700 ring-rose-200"
      : v === "medium"
        ? "bg-amber-50 text-amber-800 ring-amber-200"
        : "bg-emerald-50 text-emerald-700 ring-emerald-200";

  const label =
    v === "high" ? "High risk" : v === "medium" ? "Medium risk" : "Low risk";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ring-inset ${cls}`}
    >
      {label}
    </span>
  );
}

function InfoBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200">
      {children}
    </span>
  );
}

export default function ClauseDetailsModel({
  loading,
  onClose,
  clause,
  history,
  onApprove,
  onReject,
  onAddComment,
  onSaveCurrentVersion,
}: Props) {
  // lock background scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev || "auto";
    };
  }, []);
  console.log("clause", clause)
  // close on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const effectiveHistory = useMemo<ClauseHistoryEntry | undefined>(() => {
    const fromPropContent = (history as any)?.Content as ClauseHistoryEntry | undefined;
    const fromPropFlat = history as ClauseHistoryEntry | undefined;

    const fromClauseContent = clause?.history?.Content as ClauseHistoryEntry | undefined;
    const fromClauseFlat = clause?.history as ClauseHistoryEntry | undefined;

    return fromPropContent ?? fromPropFlat ?? fromClauseContent ?? fromClauseFlat ?? undefined;
  }, [history, clause]);

  const displayStatus = effectiveHistory?.status ?? clause?.status ?? "Pending";
  const displayRisk = effectiveHistory?.risk ?? clause?.risk ?? "Low";
  const riskLine = String(effectiveHistory?.risk_line ?? clause?.risk_line ?? "").trim();

  const originalText =
    effectiveHistory?.clause_details ??
    clause?.clause_details ??
    clause?.originalText ??
    clause?.current_version ??
    clause?.currentVersion ??
    clause?.details ??
    "—";

  const aiSuggested =
    effectiveHistory?.ai_suggested_clause_details ??
    clause?.ai_suggested_clause_details ??
    "—";

  const whysuggested =
    effectiveHistory?.why_suggestion ??
    effectiveHistory?.why_suggestions ??
    clause?.why_suggestion ??
    clause?.why_suggestions ??
    "";

  const suggestiontype = effectiveHistory?.suggestion_type ?? clause?.suggestion_type ?? "—";
  // const languageType = effectiveHistory?.language_updated ?? clause?.language_updated ?? "";

  // const initialCurrent =
  //   effectiveHistory?.current_version ??
  //   clause?.current_version ??
  //   clause?.currentVersion ??
  //   effectiveHistory?.clause_details ??
  //   clause?.clause_details ??
  //   clause?.details ??
  //   "";

  const initialCurrent = clause?.current_version ||
    effectiveHistory?.current_version ||
    effectiveHistory?.clause_details ||
    clause?.clause_details ||
    clause?.details ||
    "";

  const aiScore =
    typeof effectiveHistory?.ai_confidence_score === "number"
      ? `${Math.round(effectiveHistory.ai_confidence_score * 100)}%`
      : undefined;

  const allcomments = useMemo<ClauseHistoryComment[]>(() => {
    const fromClause = clause?.comments;
    const fromHistory = effectiveHistory?.comment;

    if (Array.isArray(fromClause) && fromClause.length) return fromClause;
    if (Array.isArray(fromHistory)) return fromHistory;
    return [];
  }, [clause?.comments, effectiveHistory?.comment]);

  const [currentText, setCurrentText] = useState<string>(initialCurrent);

  useEffect(() => {
    setCurrentText(initialCurrent);
    setIsEditing(false);
    setIsSaving(false);
  }, [initialCurrent]);

  const initialCurrentRef = useRef(initialCurrent);
  useEffect(() => {
    initialCurrentRef.current = initialCurrent;
  }, [initialCurrent]);

  const hasUnsaved = currentText !== initialCurrentRef.current;

  const canAcceptAi =
    typeof aiSuggested === "string" &&
    aiSuggested.trim() !== "" &&
    aiSuggested !== "—" &&
    aiSuggested.trim() !== (currentText ?? "").trim();

  const handleSubmitComment = async () => {
    const text = commentText.trim();
    if (!text || !onAddComment) return;

    setSubmitting(true);
    try {
      await onAddComment(text);
      setCommentText("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveCurrent = async () => {
    if (!onSaveCurrentVersion || !hasUnsaved) return;

    setIsSaving(true);
    try {
      await onSaveCurrentVersion(currentText);
      initialCurrentRef.current = currentText;
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!onApprove) return;

    setIsApproving(true);
    try {
      // save edited text first
      if (onSaveCurrentVersion && hasUnsaved) {
        setIsSaving(true);
        try {
          await onSaveCurrentVersion(currentText);
          initialCurrentRef.current = currentText;
        } finally {
          setIsSaving(false);
        }
      }

      await onApprove();
      onClose();
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!onReject) return;

    setIsRejecting(true);
    try {
      await onReject();
      onClose();
    } finally {
      setIsRejecting(false);
    }
  };

  const handleAcceptAISuggestion = async () => {
    if (!canAcceptAi) return;

    if (onSaveCurrentVersion) {
      setIsAccepting(true);
      try {
        setCurrentText(aiSuggested as string);
        await onSaveCurrentVersion(aiSuggested as string);
        initialCurrentRef.current = aiSuggested as string;
        setIsEditing(false);
      } finally {
        setIsAccepting(false);
      }
    } else {
      setCurrentText(aiSuggested as string);
      setIsEditing(true);
    }
  };

  const title = clause?.name ?? clause?.title ?? clause?.id ?? "Clause";
  const DEFAULT_WHY =
    "This clause is already consistent with customary real estate industry standards.";
  const whyText = (whysuggested ?? "").toString().trim();
  const displayWhy = whyText.length > 0 ? whyText : DEFAULT_WHY;

  const blockClose = isSaving || isApproving || isRejecting;

  return (
    <>
      {(loading || isApproving || isRejecting) ? <LoadingOverlay visible /> : null}

      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        onClick={() => (!blockClose ? onClose() : null)}
      />
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:px-4">
        <div
          className="
            bg-white w-full
            rounded-t-2xl sm:rounded-2xl
            shadow-xl border border-gray-200
            sm:max-w-5xl
            h-[92vh] sm:h-auto
            sm:max-h-[90vh]
            overflow-hidden
            flex flex-col
          "
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-4 sm:p-5 border-b border-gray-200 sticky top-0 bg-white z-10">
            <div className="min-w-0">
              <h2 className="text-[16px] sm:text-[18px] font-semibold text-gray-900 truncate" title={title}>
                {clampText(title, 60)}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge value={String(displayStatus)} />
                <RiskBadge value={String(displayRisk)} />
                {aiScore ? <InfoBadge>AI confidence {aiScore}</InfoBadge> : null}
              </div>

              {riskLine && (
                <div className="mt-3 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 w-fit max-w-full">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <p className="text-[13px] font-bold text-amber-900 leading-snug">
                    {riskLine}
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => (!blockClose ? onClose() : null)}
              className="ml-3 p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-60"
              type="button"
              aria-label="Close"
              disabled={blockClose}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body scroll */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="font-medium text-gray-900 mb-2">Original Clause</h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {originalText || "—"}
                </p>
              </div>

              <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 w-full flex flex-col">
                {(suggestiontype === "missing_data") && (
                  <>
                    <div className="bg-amber-50 border-t border-amber-200 px-5 py-4 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 110 20A10 10 0 0112 2z" />
                          </svg>
                        </div>
                        <h4 className="font-semibold text-amber-800 text-sm tracking-wide uppercase">
                          AI Comment
                        </h4>
                      </div>

                      <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap pl-7">
                        {displayWhy}
                      </p>
                    </div>
                  </>
                )}

                {(suggestiontype === "language_updated") && (
                  <>
                    <div className="bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 p-5 flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <h3 className="font-semibold text-indigo-900 text-sm tracking-wide uppercase">
                          AI Suggestion
                        </h3>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {aiSuggested}
                      </p>

                    </div>
                    <div className="bg-amber-50 border-t border-amber-200 px-5 py-4 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 110 20A10 10 0 0112 2z" />
                          </svg>
                        </div>
                        <h4 className="font-semibold text-amber-800 text-sm tracking-wide uppercase">
                          AI Comment
                        </h4>
                      </div>

                      <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap pl-7">
                        {displayWhy}
                      </p>
                    </div>
                  </>
                )}


                {(suggestiontype === "approved") && (
                  <>


                    <div className="bg-amber-50 border-t border-amber-200 px-5 py-4 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 110 20A10 10 0 0112 2z" />
                          </svg>
                        </div>
                        <h4 className="font-semibold text-amber-800 text-sm tracking-wide uppercase">
                          AI Comment
                        </h4>
                      </div>

                      <p className="text-sm text-amber-900 leading-relaxed whitespace-pre-wrap pl-7">
                        This clause is already consistent with customary real estate industry standards.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">Current Version</h3>

                  {onSaveCurrentVersion ? (
                    <button
                      type="button"
                      onClick={() => setIsEditing((v) => !v)}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-100/50"
                      disabled={isApproving || isRejecting}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {isEditing ? "Cancel" : "Edit"}
                    </button>
                  ) : null}
                </div>

                {!isEditing ? (
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {currentText || "—"}
                  </p>
                ) : (
                  <>
                    <textarea
                      value={currentText}
                      onChange={(e) => setCurrentText(e.target.value)}
                      rows={8}
                      className="w-full p-3 border border-emerald-200 rounded-xl resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                      placeholder="Edit the current version..."
                      disabled={isApproving || isRejecting}
                    />
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <span className="text-xs text-gray-500">{currentText.length} chars</span>
                      <button
                        type="button"
                        onClick={handleSaveCurrent}
                        disabled={isSaving || !hasUnsaved || isApproving || isRejecting}
                        className="px-3 py-2 text-xs rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {isSaving ? "Saving…" : "Save"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Comments */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-medium text-gray-900">
                  Comments ({allcomments?.length})
                </h3>

                <button
                  type="button"
                  onClick={handleAcceptAISuggestion}
                  disabled={!canAcceptAi || isSaving || isAccepting || isApproving || isRejecting}
                  className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 disabled:cursor-not-allowed"
                  title={
                    !canAcceptAi
                      ? "No AI suggestion to accept (or already applied)"
                      : "Replace Current Version with AI suggestion"
                  }
                >
                  <Check className="w-4 h-4" />
                  {isAccepting ? "Applying..." : "Accept AI Suggestion"}
                </button>
              </div>

              <div className="space-y-3">
                {allcomments?.length === 0 ? (
                  <div className="text-sm text-gray-500">No comments yet.</div>
                ) : (
                  allcomments?.map((cm, i) => (
                    <div key={`${cm?.created_at ?? i}-${i}`} className="border border-gray-200 rounded-xl p-3">
                      <div className="text-sm text-gray-800 whitespace-pre-wrap">{cm?.text}</div>
                      <div className="mt-1 text-xs text-gray-500">
                        {cm?.author ? cm.author : "by System"}
                        {cm?.created_at ? ` • ${new Date(cm.created_at).toLocaleString()}` : ""}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {onAddComment ? (
                <div className="mt-4">
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment…"
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isApproving || isRejecting}
                  />

                  <div className="flex flex-col sm:flex-row sm:justify-between mt-2 gap-3">
                    <button
                      onClick={handleSubmitComment}
                      disabled={submitting || !commentText.trim() || isApproving || isRejecting}
                      className="bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-60"
                      type="button"
                    >
                      {submitting ? "Adding…" : "Add Comment"}
                    </button>

                    {false && !(suggestiontype === "approved" ||
                      suggestiontype === "missing_data" ||
                      suggestiontype === "language_updated") && (
                        <button
                          type="button"
                          onClick={handleAcceptAISuggestion}
                          disabled={!canAcceptAi || isSaving || isAccepting || isApproving || isRejecting}
                          className="inline-flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
                          title={
                            !canAcceptAi
                              ? "No AI suggestion to accept (or already applied)"
                              : "Replace Current Version with AI suggestion"
                          }
                        >
                          <Check className="w-4 h-4" />
                          {isAccepting ? "Applying…" : "Accept AI Suggestion"}
                        </button>
                      )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Footer Actions sticky */}
          <div className="border-t border-gray-200 px-4 sm:px-6 py-3 flex justify-end gap-3 sticky bottom-0 bg-white">
            <button
              className="flex items-center px-4 py-2.5 border border-rose-300 text-rose-700 rounded-xl hover:bg-rose-50 text-sm disabled:opacity-60"
              onClick={handleReject}
              type="button"
              disabled={isSaving || isApproving || isRejecting || !onReject}
              title="Reject"
            >
              <X className="w-4 h-4 mr-2" />
              {isRejecting ? "Rejecting…" : "Reject"}
            </button>

            <button
              className="flex items-center px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-sm disabled:opacity-60"
              onClick={handleApprove}
              type="button"
              disabled={isSaving || isApproving || isRejecting || !onApprove}
            >
              <Check className="w-4 h-4 mr-2" />
              {isApproving ? "Approving..." : "Approve"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
