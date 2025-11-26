// src/components/models/AssignmentDetailsModal.tsx

import React, { useEffect, useRef, useState } from 'react';
import { X, Check, Pencil, MessageSquare, History, AlertCircle } from 'lucide-react';

const formatDueDateInline = (iso?: string) => {
  if (!iso) return 'No due date';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Invalid date';
  }
};

type AssignmentDetailsModalProps = {
  loading?: boolean;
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
  onSaveCurrentVersion?: (text: string) => Promise<boolean | void>;
};

export function AssignmentDetailsModal({
  loading,
  onClose,
  clause,
  onApprove,
  onReject,
  onRequestReview,
  onSaveCurrentVersion,
}: AssignmentDetailsModalProps) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const displayStatus = clause.status ?? 'pending';
  const displayRisk = clause.risk ?? 'LOW RISK';
  const initialCurrent = clause.text ?? '';
  const originalText = clause.originalText ?? clause.text ?? '';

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
    if (onSaveCurrentVersion && hasUnsaved) {
      setIsSaving(true);
      try {
        await onSaveCurrentVersion(currentText);
        initialCurrentRef.current = currentText;
      } finally {
        setIsSaving(false);
      }
    }
    onApprove?.();
  };

  const title = clause.title ?? clause.id ?? 'Clause';

  return (
    <>
      {loading && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-6 shadow-xl">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      )}
      
      <div
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto px-4">
        <div
          className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden border border-gray-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  {title}
                </h2>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                  displayStatus === 'approved' 
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {displayStatus === 'approved' ? '✓ Approved' : 'Rent'}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                  {displayRisk}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <button className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700">
                  <History className="w-3.5 h-3.5" />
                  History (2)
                </button>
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

          {/* Content - Three Column Layout */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-240px)]">
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Original Clause */}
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
                    {originalText || '—'}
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
                        {currentText || '—'}
                      </p>
                      {onSaveCurrentVersion && (
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-emerald-600 bg-white text-emerald-700 hover:bg-emerald-50 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit Text
                        </button>
                      )}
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
                              if (hasUnsaved && !confirm('Discard changes?')) return;
                              setCurrentText(initialCurrentRef.current);
                              setIsEditing(false);
                            }}
                            className="px-3 py-1.5 text-xs rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveCurrent}
                            disabled={isSaving || !hasUnsaved}
                            className="px-3 py-1.5 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {isSaving ? 'Saving…' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Comments Section - Hidden but structure present */}
            <div className="border-t border-gray-200 pt-4" style={{ display: 'none' }}>
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-gray-500" />
                <h3 className="font-semibold text-sm text-gray-900">
                  Comments (0)
                </h3>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 italic">No comments yet</p>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
            <p className="text-xs text-gray-500">
              Last edited {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })} by John Doe
            </p>
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-500 text-red-600 rounded text-sm font-medium hover:bg-red-50 transition-colors"
                onClick={onReject}
                type="button"
              >
                <X className="w-4 h-4" />
                Reject
              </button>

              {onRequestReview && (
                <button
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-amber-500 text-amber-700 rounded text-sm font-medium hover:bg-amber-50 transition-colors"
                  onClick={onRequestReview}
                  type="button"
                >
                  <AlertCircle className="w-4 h-4" />
                  Request Review
                </button>
              )}

              <button
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                onClick={handleApprove}
                type="button"
                disabled={isSaving}
              >
                <Check className="w-4 h-4" />
                {isSaving ? 'Saving…' : 'Approve'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}