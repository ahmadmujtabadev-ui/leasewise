import { ReviewClause } from "@/types/assignments";
import { ApprovedActions } from "./approveClause";
import { PendingActions } from "./pendingAction";

interface ClausesListProps {
  reviewClauses: ReviewClause[];
  onOpenModal: (clause: ReviewClause) => void;
  onApprove: (clauseId: string, title?: string) => Promise<void>;
  loading: boolean;
}

/**
 * List of review clauses with action buttons
 */
export const ClausesList: React.FC<ClausesListProps> = ({
  reviewClauses,
  onOpenModal,
  onApprove,
  loading,
}) => {
  return (
    <div className="space-y-3">
      {reviewClauses.map((reviewClause) => {
        const isApproved = String(reviewClause.status).toLowerCase() === "approved";

        return (
          <div
            key={reviewClause.id}
            className="rounded-lg border border-gray-200 bg-white overflow-hidden hover:border-blue-300 transition-colors cursor-pointer"
            onClick={() => onOpenModal(reviewClause)}
          >
            <div className="p-4 bg-[#EFF6FF]">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0 px-4 pb-8">
                  <h4 className="text-[15px] font-semibold text-gray-900">
                    {reviewClause.title}
                  </h4>
                </div>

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
          </div>
        );
      })}
    </div>
  );
};
