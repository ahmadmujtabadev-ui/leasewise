"use client";

import React, { useMemo, useState } from "react";

type CommentItem = {
  id: string;
  text: string;
  at?: string;
  author?: string;
};

function fmtTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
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
}: {
  updatedAtIso: string;
  localText: string;
  setLocalText: (v: string) => void;
  metaNote?: string;
  onDownload: () => void | Promise<void>;
  onApprove: () => void | Promise<void>;

  comments?: CommentItem[];
  onAddComment?: (text: string) => void | Promise<void>;
}) {
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const canSubmit = useMemo(() => commentText.trim().length > 0 && !!onAddComment, [
    commentText,
    onAddComment,
  ]);

  const handleSubmitComment = async () => {
    if (!canSubmit || !onAddComment) return;

    const text = commentText.trim();
    setIsSubmittingComment(true);
    try {
      await onAddComment(text);
      setCommentText("");
    } finally {
      setIsSubmittingComment(false);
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

      {/* Draft editor */}
      <div className="mt-3 rounded-lg border border-slate-200 bg-white">
        <textarea
          value={localText}
          onChange={(e) => setLocalText(e.target.value)}
          className="h-[420px] sm:h-[520px] w-full resize-none rounded-lg px-3 py-3 text-sm text-slate-800 outline-none"
          placeholder="Clauses from API..."
        />
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
        <button
          className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          onClick={onDownload}
          type="button"
        >
          Download
        </button>

        <button
          className="w-full sm:w-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          onClick={onApprove}
          type="button"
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
              disabled={!canSubmit || isSubmittingComment}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmittingComment ? "Adding..." : "Add comment"}
            </button>
          </div>
        </div>

        {/* Comments list */}
        <div className="mt-4 space-y-2">
          {comments?.length ? (
            comments.map((c) => (
              <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-medium text-slate-700">
                    {c.author ? c.author : "Comment"}
                  </div>
                  <div className="text-[11px] text-slate-400">{fmtTime(c.at)}</div>
                </div>
                <div className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{c.text}</div>
              </div>
            ))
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
