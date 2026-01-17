/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo } from "react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { updateDraftAsync } from "@/services/estoppel/asyncthunk";
import { extractErrorMessage } from "@/utils/error";

type EstoppelComment = {
    userName?: string;
    userEmail?: string;
    comment_text?: string;
    userRole?: string;
    varified?: boolean;
    created_at?: string;
};

interface CommentSectionProps {
    estoppelId: string;
    onAddComment: (text: string) => void | Promise<void>;
    adding?: boolean;
    onAfterGenerate?: () => Promise<void> | void;
}

function formatDate(v?: string) {
    if (!v) return "—";
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return v;
    return d.toLocaleString();
}

export default function CommentSection({
    estoppelId,
    onAddComment,
    adding,
    onAfterGenerate,
}: CommentSectionProps) {
    const dispatch = useAppDispatch();
    const { currentEstoppel, loading } = useAppSelector((s) => s.estoppel);

    const [comment, setComment] = React.useState("");

    const comments = useMemo<EstoppelComment[]>(() => {
        const list = ((currentEstoppel as any)?.Comments ?? []) as EstoppelComment[];
        return [...list].sort((a, b) => {
            const ta = a?.created_at ? new Date(a.created_at).getTime() : 0;
            const tb = b?.created_at ? new Date(b.created_at).getTime() : 0;
            return ta - tb;
        });
    }, [currentEstoppel]);

    const latestCommentText = useMemo(() => {
        const last = comments[comments.length - 1];
        return (last?.comment_text ?? "").trim();
    }, [comments]);

    const isGenerating = !!loading.updateDraft;

    const handleSubmit = async () => {
        const txt = comment.trim();
        if (!txt) return;

        try {
            await onAddComment(txt);
            setComment("");
        } catch (err) {
            Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
        }
    };

    const handleGenerateFromComment = async () => {
        if (!estoppelId) return;

        const txt = (comment.trim() || latestCommentText).trim();
        if (!txt) {
            Toast.fire({ icon: "warning", title: "Please add a comment first." });
            return;
        }

        try {
            await dispatch(
                updateDraftAsync({
                    estoppelId,
                    type: "comment",
                    comment: txt,
                })
            ).unwrap();

            if (onAfterGenerate) await onAfterGenerate();
        } catch (err) {
            Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
        }
    };

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm space-y-4">
            <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Comments</div>
                <div className="text-xs text-gray-500">{comments.length} total</div>
            </div>

            {comments.length ? (
                <div className="max-h-[260px] overflow-auto rounded-md border border-gray-200 bg-gray-50">
                    <ul className="divide-y divide-gray-200">
                        {comments.map((c, idx) => {
                            const name = c.userName || "Unknown";
                            const role = c.userRole ? String(c.userRole) : "";
                            const text = c.comment_text || "";
                            const time = formatDate(c.created_at);

                            return (
                                <li key={`${c.created_at || "t"}-${idx}`} className="p-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-medium text-gray-900 truncate">{name}</span>
                                                {role ? (
                                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border text-gray-600">
                                                        {role}
                                                    </span>
                                                ) : null}
                                            </div>

                                            {c.userEmail ? (
                                                <div className="text-xs text-gray-500 mt-0.5">{c.userEmail}</div>
                                            ) : null}
                                        </div>

                                        <div className="text-xs text-gray-500 whitespace-nowrap">{time}</div>
                                    </div>

                                    <div className="mt-2 text-sm text-gray-800 whitespace-pre-wrap">{text}</div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ) : (
                <div className="text-sm text-gray-500">No comments yet.</div>
            )}

            {/* Add comment box */}
            <div className="space-y-2">
                <div className="text-sm font-semibold">Add Comment</div>
                <textarea
                    className="w-full min-h-[100px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write comment to adjust certificate..."
                />

                <div className="flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!!adding || !comment.trim()}
                        className="h-9 px-6 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                        {adding ? <LoadingOverlay visible /> : "Save Comment"}
                    </button>

                    <button
                        type="button"
                        onClick={handleGenerateFromComment}
                        disabled={isGenerating || (!comment.trim() && !latestCommentText)}
                        className="h-9 rounded-md bg-blue-600 text-white text-sm font-medium px-5 hover:bg-violet-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                        {isGenerating ? <LoadingOverlay visible /> : "Add Comments In Certificate Body"}
                    </button>
                </div>

                {!comment.trim() && latestCommentText ? (
                    <div className="text-xs text-gray-500">
                        Generate will use the latest saved comment if the textbox is empty.
                    </div>
                ) : null}
            </div>
        </div>
    );
}
