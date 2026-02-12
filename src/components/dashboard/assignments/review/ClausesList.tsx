import React from "react";
import { ReviewClause } from "@/types/assignments";
import { ApprovedActions } from "./approveClause";
import { PendingActions } from "./pendingAction";

interface ClausesListProps {
  reviewClauses: ReviewClause[];
  onOpenModal: (clause: ReviewClause) => void;
  onApprove: (clauseId: string, title?: string) => Promise<void>;
  loading: boolean;
}

export const ClausesList: React.FC<ClausesListProps> = ({
  reviewClauses,
  onOpenModal,
  onApprove,
  loading,
}) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
      {reviewClauses.map((reviewClause, idx) => {
        const isApproved = String(reviewClause.status).toLowerCase() === "approved";

        return (
          <div
            key={reviewClause.id}
            onClick={() => onOpenModal(reviewClause)}
            className={[
              "cursor-pointer bg-[#F1F5F9] transition-colors",
              idx !== 0 ? "border-t border-[#D1D5DB]" : "",
            ].join(" ")}
          >
            <div className="flex items-center justify-between px-4 py-3">
              {/* Left */}
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#09090B] truncate">
                  {reviewClause.title}
                </div>

                {/* Replace with your real due date if available */}
                <div className="mt-0.5 flex items-center gap-2 text-[12px] leading-[20px] text-gray-500">
                  <span className="inline-flex h-3 w-3 items-center justify-center rounded-sm border border-blue-200 bg-blue-50">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  </span>
                  <span>Due 23/09/2025, 20:48:44</span>
                </div>
              </div>

              {/* Right */}
              <div
                className="flex items-center gap-2 flex-shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {isApproved ? (
                  <ApprovedActions
                    status={reviewClause.status}
                    onEdit={() => onOpenModal(reviewClause)}
                  />
                ) : (
                  <PendingActions
                    clause={reviewClause}
                    onEdit={() => onOpenModal(reviewClause)}
                    onApprove={() => onApprove(reviewClause.id, reviewClause.title)}
                    loading={loading}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
