/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { FeedbackSourceFilter, getAllFeedbacksAsync } from "@/services/evicton/asyncthunk";
import { FeedbackItem } from "@/services/evicton/endpoints";
import { FeedbackTable } from "@/components/dashboard/feedback/FeedbackTable";
import { FeedbackDetailModal } from "@/components/dashboard/feedback/FeedbackDetailModal";

type Props = {
  sourceFilter: FeedbackSourceFilter;
  heading?: string;
  showTabs?: boolean;
};

export const FeedbackAdminPage: React.FC<Props> = ({
 
  heading = "Feedbacks",
  showTabs = true,
}) => {
  const dispatch = useAppDispatch();

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);

  const fetchFeedbacks = async (p = page) => {
    setLoading(true);
    setError(null);
    setFeedbacks([]);
    setSelectedFeedback(null);

    try {
      const result = await dispatch(getAllFeedbacksAsync({ page: p, limit })).unwrap();

      setFeedbacks(result.feedbacks);
      setTotalPages(result.pagination?.total_pages ?? 1);
      setTotalItems(result.pagination?.total_items ?? result.feedbacks.length);
    } catch (err: any) {
      setFeedbacks([]);
      setTotalPages(1);
      setTotalItems(0);
      setError(err || "Failed to load feedbacks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks(page);
  }, [page]);

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
        <div className="w-full mx-auto">
          <div className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{heading}</h1>
              </div>
              <button
                type="button"
                onClick={() => fetchFeedbacks(page)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap"
              >
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3">
              {error}
            </div>
          )}

          <FeedbackTable
            feedbacks={feedbacks}
            loading={loading}
            onViewClick={setSelectedFeedback}
            activeFilter="all"
            onFilterChange={() => {}}
            showTabs={showTabs}
          />

          {!loading && totalItems > 0 && (
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-600">
              <span>
                Showing {startItem}â€“{endItem} of {totalItems} feedbacks
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-2">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedFeedback && (
        <FeedbackDetailModal
          item={selectedFeedback}
          onClose={() => setSelectedFeedback(null)}
        />
      )}
    </DashboardLayout>
  );
};
