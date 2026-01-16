 /* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo, useState } from "react";

type CommentItem = {
  id?: string;

  // UI shape
  text?: string;
  at?: string;
  author?: string;
  verified?: boolean | string | number;

  // API shape
  userName?: string;
  userEmail?: string;
  comment_text?: string;
  userRole?: string;
  varified?: boolean | string | number; // API typo
  created_at?: string;
};

function fmtTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

function getCommentText(c: CommentItem) {
  return c.text ?? c.comment_text ?? "";
}
function getCommentAuthor(c: CommentItem) {
  return c.author ?? c.userName ?? "Comment";
}
function getCommentTime(c: CommentItem) {
  return c.at ?? c.created_at ?? "";
}

// ✅ strict boolean parser
function toBoolStrict(v: unknown): boolean | undefined {
  if (typeof v === "boolean") return v;

  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (s === "true") return true;
    if (s === "false") return false;
  }

  if (typeof v === "number") {
    if (v === 1) return true;
    if (v === 0) return false;
  }

  return undefined;
}

// ✅ show button only when explicitly false
function isExplicitlyUnverified(c: CommentItem): boolean {
  const raw = (c as any)?.varified ?? (c as any)?.verified;
  return toBoolStrict(raw) === false;
}

export default function DraftEditorCard({
  updatedAtIso,
  localText,
  setLocalText,
  metaNote,
  onDownload,
  onApprove,
  comments = [],
  onAddComment,
  onSaveDraft,
}: {
  updatedAtIso: string;
  localText: string;
  setLocalText: (v: string) => void;
  metaNote?: string;

  onDownload: () => void | Promise<void>;
  onApprove: () => void | Promise<void>;

  comments?: CommentItem[];
  onAddComment?: (text: string) => void | Promise<void>;

  onSaveDraft?: () => void | Promise<void>;
}) {
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isUpdatingClauses, setIsUpdatingClauses] = useState(false);

  const canSubmitComment = useMemo(
    () => commentText.trim().length > 0 && !!onAddComment,
    [commentText, onAddComment]
  );

  // ✅ ONLY when any comment is explicitly unverified
  const shouldShowUpdateClauses = useMemo(() => {
    return (comments ?? []).some(isExplicitlyUnverified);
  }, [comments]);

  const handleSubmitComment = async () => {
    if (!canSubmitComment || !onAddComment) return;

    const text = commentText.trim();
    setIsSubmittingComment(true);
    try {
      await onAddComment(text);
      setCommentText("");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleUpdateClauses = async () => {
    if (!onSaveDraft) return;

    setIsUpdatingClauses(true);
    try {
      await onSaveDraft();
    } finally {
      setIsUpdatingClauses(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <div className="text-sm font-semibold text-slate-900">Sub-lease Draft</div>
        <div className="mt-1 text-xs text-slate-500">
          Last updated {updatedAtIso ? new Date(updatedAtIso).toLocaleString() : "—"}
          {metaNote ? ` • ${metaNote}` : ""}
        </div>
      </div>

      {/* Draft text (read-only) */}
      <div className="mt-3 rounded-lg border border-slate-200 bg-white">
        <textarea
          value={localText}
          onChange={(e) => setLocalText(e.target.value)}
          readOnly
          className="h-[420px] w-full resize-none rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none sm:h-[520px]"
          placeholder="Clauses from API..."
        />
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 sm:w-auto disabled:opacity-60"
          onClick={onDownload}
          type="button"
          disabled={isSubmittingComment || isUpdatingClauses}
        >
          Download
        </button>

        {shouldShowUpdateClauses && (
          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:w-auto disabled:opacity-60"
            onClick={handleUpdateClauses}
            type="button"
            disabled={!onSaveDraft || isSubmittingComment || isUpdatingClauses}
          >
            {isUpdatingClauses ? "Updating..." : "Update Clauses"}
          </button>
        )}

        <button
          className="w-full rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 sm:w-auto disabled:opacity-60"
          onClick={onApprove}
          type="button"
          disabled={isSubmittingComment || isUpdatingClauses}
        >
          Approve Sublease
        </button>
      </div>

      {/* Comments */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-900">Comments</div>
          <div className="text-xs text-slate-500">{comments?.length ?? 0} total</div>
        </div>

        {/* Add comment */}
        <div className="mt-3">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="min-h-[90px] w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-300"
            placeholder="Write a comment..."
          />

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSubmitComment}
              disabled={!canSubmitComment || isSubmittingComment}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isSubmittingComment ? "Adding..." : "Add comment"}
            </button>
          </div>
        </div>

        {/* Comments list */}
        <div className="mt-4 space-y-2">
          {comments?.length ? (
            comments.map((c, idx) => {
              const text = getCommentText(c);
              const author = getCommentAuthor(c);
              const at = getCommentTime(c);
              const key = c.id ?? `${author}-${at}-${idx}`;

              return (
                <div key={key} className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs font-medium text-slate-700">{author}</div>
                    <div className="text-[11px] text-slate-400">{fmtTime(at)}</div>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                    {text || "—"}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-500">
              No comments yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
