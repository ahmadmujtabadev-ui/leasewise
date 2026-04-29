/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from "react";
import { FeedbackItem } from "@/services/evicton/endpoints";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import type { FeedbackSourceFilter } from "@/services/evicton/asyncthunk";

interface FeedbackTableProps {
  feedbacks: any[];
  loading: boolean;
  onViewClick: (item: FeedbackItem) => void;
  activeFilter: FeedbackSourceFilter;
  onFilterChange: (filter: FeedbackSourceFilter) => void;
  showTabs?: boolean;
}

function formatDate(v?: string) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const WorkflowBadge: React.FC<{ workflow: string }> = ({ workflow }) => {
  const colors: Record<string, string> = {
    Eviction: "bg-red-50 text-red-700 border-red-200",
    Lease: "bg-blue-50 text-blue-700 border-blue-200",
    Legal: "bg-purple-50 text-purple-700 border-purple-200",
  };
  const cls = colors[workflow] ?? "bg-gray-100 text-gray-700 border-gray-200";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${cls}`}>
      {workflow}
    </span>
  );
};

export const FeedbackTable: React.FC<FeedbackTableProps> = ({
  feedbacks,
  loading,
  onViewClick,
  activeFilter,
  onFilterChange,
  showTabs = true,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (loading) return <LoadingOverlay visible />;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Tab bar */}
      {showTabs && (
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              type="button"
              onClick={() => onFilterChange(activeFilter)}
              className="px-4 sm:px-6 py-3 text-sm font-medium border-b-2 border-blue-600 text-blue-600 whitespace-nowrap"
            >
              All Feedbacks
            </button>
          </div>
        </div>
      )}

      <div className="p-3 sm:p-6">
        {/* <p className="text-xs sm:text-sm text-gray-600 mb-4">
          User-submitted feedback across all workflows
        </p> */}

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                <th className="text-left px-4 py-3 font-semibold">Title</th>
                <th className="text-left px-4 py-3 font-semibold">Workflow</th>
                <th className="text-left px-4 py-3 font-semibold">Details</th>
                <th className="text-left px-4 py-3 font-semibold">Attachment</th>
                <th className="text-left px-4 py-3 font-semibold">Submitted</th>
                <th className="text-left px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                    No feedbacks found.
                  </td>
                </tr>
              ) : (
                feedbacks.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-[160px] truncate">
                      {item.feedback_title}
                    </td>
                    <td className="px-4 py-3">
                      <WorkflowBadge workflow={item.workflow} />
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[240px]">
                      <span className="line-clamp-2">{item.feedback_text}</span>
                    </td>
                    <td className="px-4 py-3">
                      {item.feedback_attached_url ? (
                        <a
                          href={item.feedback_attached_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs"
                        >
                          View file
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onViewClick(item)}
                        className="px-3 py-1.5 border border-gray-300 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="sm:hidden space-y-3">
          {feedbacks.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500">No feedbacks found.</div>
          ) : (
            feedbacks.map((item) => (
              <div key={item._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-medium text-gray-900 text-sm">{item.feedback_title}</span>
                  <WorkflowBadge workflow={item.workflow} />
                </div>

                <p className="text-xs text-gray-600 mb-3 line-clamp-3">{item.feedback_text}</p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
                  <div className="flex items-center gap-2">
                    {item.feedback_file && (
                      <a
                        href={item.feedback_file}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Attachment
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onViewClick(item)}
                      className="px-3 py-1 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50"
                    >
                      View
                    </button>
                  </div>
                </div>

                {/* Expandable details */}
                {expandedId === item._id && (
                  <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-700 whitespace-pre-wrap">
                    {item.feedback_text}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setExpandedId(expandedId === item._id ? null : item._id)}
                  className="mt-2 text-xs text-gray-400 hover:text-gray-600"
                >
                  {expandedId === item._id ? "Show less" : "Show more"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
