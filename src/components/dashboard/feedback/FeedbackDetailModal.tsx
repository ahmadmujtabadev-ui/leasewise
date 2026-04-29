/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from "react";
import { useAppDispatch } from "@/hooks/hooks";
// import { FeedbackItem } from "@/services/evicton/endpoints";
import { getFeedbackByIdAsync, solveFeedbackAsync } from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";

interface FeedbackDetailModalProps {
  item: any;
  onClose: () => void;
  onStatusChange?: (id: string, solved: boolean) => void;
}

function formatDate(v?: string) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return d.toLocaleString();
}

export const FeedbackDetailModal: React.FC<FeedbackDetailModalProps> = ({
  item,
  onClose,
  onStatusChange,
}) => {
  const dispatch = useAppDispatch();
  const [isUpdating, setIsUpdating] = useState(false);
  const [detailItem, setDetailItem] = useState(item);
  const [isSolved, setIsSolved] = useState(!!item.feedback_solve);

  const feedbackType =
    detailItem?.feedback_type ??
    item?.feedback_type ??
    detailItem?.source ??
    item?.source;

  React.useEffect(() => {
    let mounted = true;

    const loadDetail = async () => {
      if (!item?._id) return;
      try {
        const result = await dispatch(
          getFeedbackByIdAsync({ id: item._id, feedbackType: feedbackType as "anonymous" | "registered" | undefined })
        ).unwrap();
        if (!mounted) return;
        setDetailItem({
          ...result,
          feedback_type: result.feedback_type ?? feedbackType,
          source: result.source ?? result.feedback_type ?? feedbackType,
        });
        setIsSolved(!!(result.feedback_solve ?? result.solved));
      } catch {
        if (!mounted) return;
        setDetailItem({
          ...item,
          feedback_type: item.feedback_type ?? feedbackType,
          source: item.source ?? item.feedback_type ?? feedbackType,
        });
        setIsSolved(!!item.feedback_solve);
      }
    };

    loadDetail();
    return () => {
      mounted = false;
    };
  }, [dispatch, item, feedbackType]);

  const handleToggleStatus = async () => {
    if (!detailItem?._id || isUpdating || isSolved) return;

    try {
      setIsUpdating(true);

      const resultAction = await dispatch(
        solveFeedbackAsync({ id: detailItem._id, feedbackType })
      );

      if (solveFeedbackAsync.fulfilled.match(resultAction)) {
        setIsSolved(true);
        onStatusChange?.(detailItem._id, true);
      } else {
        Toast.fire(
          typeof resultAction.payload === "string"
            ? resultAction.payload
            : "Failed to update feedback status"
        );
      }
    } catch {
      Toast.fire("Failed to update feedback status");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-lg border border-gray-200 bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-gray-900">
              {detailItem.feedback_title}
            </div>
            <div className="mt-0.5 text-xs text-gray-500">
              Workflow: {detailItem.workflow}
            </div>
            <div className="mt-0.5 text-xs text-gray-500 capitalize">
              Type: {feedbackType || "-"}
            </div>

            <div className="mt-2">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                  isSolved
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {isSolved ? "Solved" : "Pending"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-5 py-4">
          {(detailItem.name || detailItem.email || detailItem.user?.username || detailItem.user?.email) && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                <div className="text-xs text-gray-500">Name</div>
                <div className="mt-0.5 text-sm font-medium text-gray-900">
                  {detailItem.name || detailItem.user?.username || "-"}
                </div>
              </div>

              <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                <div className="text-xs text-gray-500">Email</div>
                <div className="mt-0.5 text-sm font-medium text-gray-900 break-all">
                  {detailItem.email || detailItem.user?.email || "-"}
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="mb-1 text-xs font-medium text-gray-500">
              Feedback Details
            </div>
            <div className="whitespace-pre-wrap rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800">
              {detailItem.feedback_text}
            </div>
          </div>

          {(detailItem.feedback_file || detailItem.feedback_attached_url) && (
            <div>
              <div className="mb-1 text-xs font-medium text-gray-500">
                Attachment
              </div>
              <a
                href={detailItem.feedback_file || detailItem.feedback_attached_url || "#"}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-4 py-2 text-sm text-blue-600 hover:bg-gray-50"
              >
                Open file
              </a>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <div className="text-xs text-gray-500">Submitted</div>
              <div className="mt-0.5 text-sm font-medium text-gray-900">
                {formatDate(detailItem.created_at)}
              </div>
            </div>

            <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
              <div className="text-xs text-gray-500">Feedback ID</div>
              <div className="mt-0.5 truncate font-mono text-xs text-gray-700">
                {detailItem._id}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
            {!isSolved && (
              <button
                type="button"
                onClick={handleToggleStatus}
                disabled={isUpdating}
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating ? "Updating..." : "Mark as Solved"}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
