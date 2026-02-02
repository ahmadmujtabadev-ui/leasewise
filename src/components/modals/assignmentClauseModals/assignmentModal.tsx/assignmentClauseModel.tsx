/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/models/assignmentClauseModel.tsx

import React, { useEffect, useRef, useState } from "react";
import { X, Check, Pencil } from "lucide-react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

type AssignmentDetailsModalProps = {
  loading?: boolean;
  assignmentId?: string; // (kept, but not required anymore)
  onClose: () => void;
  clause: {
    id: string;
    title?: string;
    text?: string;
    originalText?: string;
    status?: string;
    dueAt?: string;
    risk?: string;
  };
  onApprove?: () => void;
  onReject?: () => void;
  onRequestReview?: () => void;

  // ✅ NEW: parent handles saving (updates localValues + thunk)
  onSaveText?: (clauseId: string, newText: string) => Promise<boolean>;
};

export function AssignmentDetailsModal({
  loading,
  onClose,
  clause,
  onApprove,
  onReject,
  onSaveText,
}: AssignmentDetailsModalProps) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const displayStatus = clause.status ?? "pending";
  const displayRisk = clause.risk ?? "LOW RISK";

  const initialCurrent = clause.text ?? "";
  const originalText = clause.originalText ?? "";

  const [currentText, setCurrentText] = useState<string>(initialCurrent);

  // whenever clause changes (or text updated from parent), reset editor
  useEffect(() => {
    setCurrentText(initialCurrent);
    setIsEditing(false);
    setIsSaving(false);
  }, [clause.id, initialCurrent]);

  const initialCurrentRef = useRef(initialCurrent);
  useEffect(() => {
    initialCurrentRef.current = initialCurrent;
  }, [initialCurrent]);

  const hasUnsaved = currentText !== initialCurrentRef.current;

  const handleSaveCurrent = async (): Promise<boolean> => {
    if (!hasUnsaved) {
      setIsEditing(false);
      return true;
    }

    // If parent didn't provide save function, just treat as local save
    if (!onSaveText) {
      initialCurrentRef.current = currentText;
      setIsEditing(false);
      return true;
    }

    setIsSaving(true);
    try {
      const ok = await onSaveText(clause.id, currentText);
      if (ok) {
        // parent will update clause.text -> triggers effect above
        setIsEditing(false);
      }
      return ok;
    } catch (err) {
      console.error("Failed to save clause text", err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async () => {
    if (hasUnsaved) {
      const ok = await handleSaveCurrent();
      if (!ok) return;
    }
    onApprove?.();
  };

  const title = clause.title ?? clause.id ?? "Clause";

  return (
    <>
      {(loading || isSaving) && <LoadingOverlay visible />}

      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4">
        <div
          className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden border border-gray-300"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>

                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    displayStatus === "approved"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {displayStatus === "approved" ? "✓ Approved" : "Rent"}
                </span>

                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                  {displayRisk}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              type="button"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full bg-gray-400 text-white text-xs font-semibold">
                    O
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900">
                    Original Clause
                  </h3>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-[200px]">
                  <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                    {originalText || "—"}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white text-xs font-semibold">
                    ✓
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900">
                    Current Version
                  </h3>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 min-h-[200px] relative">
                  {!isEditing ? (
                    <>
                      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap mb-8">
                        {currentText || "—"}
                      </p>

                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-50 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit Text
                      </button>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        value={currentText}
                        onChange={(e) => setCurrentText(e.target.value)}
                        rows={8}
                        className="w-full p-3 border-2 border-emerald-300 rounded-md resize-y focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-sm"
                        placeholder="Edit the clause content..."
                      />

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          {currentText.length} characters
                        </span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (hasUnsaved && !confirm("Discard changes?")) return;
                              setCurrentText(initialCurrentRef.current);
                              setIsEditing(false);
                            }}
                            className="px-3 py-1.5 text-xs rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                            disabled={isSaving || loading}
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            onClick={handleSaveCurrent}
                            disabled={isSaving || loading || !hasUnsaved}
                            className="px-3 py-1.5 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {isSaving ? "Saving..." : "Save"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-500 text-red-600 rounded text-sm font-medium hover:bg-red-50 transition-colors"
                onClick={onReject}
                type="button"
                disabled={isSaving || loading}
              >
                <X className="w-4 h-4" />
                Reject
              </button>

              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                onClick={handleApprove}
                type="button"
                disabled={isSaving || loading}
              >
                <Check className="w-4 h-4" />
                {isSaving ? "Saving…" : "Approve"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
