// src/components/steps/InternalReviewStep.tsx

import React, { useState } from "react";
import { useFormikContext } from "formik";
import { AssignmentFormValues, ClauseStatus } from "@/types/assignments";
import { useClauseReviewActions } from "@/hooks/useClauseReviewActions";
import { AssignmentDetailsModal } from "@/components/modals/assignmentClauseModals/assignmentModal.tsx/assignmentClauseModel";

interface InternalReviewStepProps {
  assignmentId?: string;
}

interface SelectedClause {
  id: string;
  title?: string;
  text: string;
  originalText: string;
  status?: ClauseStatus;
  original?: string;
  dueAt?: string;
  risk: string;
}

export const InternalReviewStep: React.FC<InternalReviewStepProps> = ({
  assignmentId,
}) => {
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const [selectedClause, setSelectedClause] = useState<SelectedClause | null>(
    null
  );
  const reviewClauses = values.internalReview?.clauses || [];
  const clausesData = values.clauses || [];
  const { approveClause, rejectClause, loading } = useClauseReviewActions({
    assignmentId,
    values,
    setFieldValue,
  });

  return (
    <div className="space-y-4">
      {selectedClause && (
        <AssignmentDetailsModal
          loading={loading}
          assignmentId={assignmentId}
          onClose={() => setSelectedClause(null)}
          clause={selectedClause}
          onApprove={async () => {
            await approveClause(selectedClause.id, selectedClause.title);
            setSelectedClause(null);
          }}
          onReject={async () => {
            await rejectClause(selectedClause.id, selectedClause.title);
            setSelectedClause(null);
          }}
          onRequestReview={() => {
            setSelectedClause(null);
          }}
        />
      )}

      <div className="flex items-start justify-between bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex-1">
          <h3 className="text-[16px] font-semibold text-gray-900">
            Internal Review
          </h3>
          <p className="text-[13px] text-gray-600 mt-1">
            Review each clause for accuracy and compliance. All clauses must be
            approved before proceeding to signature.
          </p>
        </div>
      </div>

      {reviewClauses.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            className="mx-auto text-gray-400 mb-3"
          >
            <path
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </svg>
          <p className="text-[14px] text-gray-600 font-medium">
            No clauses available for review
          </p>
          <p className="text-[13px] text-gray-500 mt-1">
            Complete the previous steps to generate clauses
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviewClauses.map((reviewClause, idx) => {
            const clauseData =
              clausesData.find((c) => c.id === reviewClause.id) ||
              clausesData[idx];
            const clauseText = clauseData?.text || "";
            const originalClause = reviewClause?.original;

            const openClauseModal = () =>
              setSelectedClause({
                id: reviewClause.id,
                title: reviewClause.title,
                text: clauseText,
                originalText: originalClause,
                status: reviewClause.status,
                // dueAt: reviewClause.dueAt,
                risk: "LOW RISK",
              });

            return (
              <div
                key={reviewClause.id}
                className="rounded-lg border border-gray-200 bg-white overflow-hidden hover:border-blue-300 transition-colors cursor-pointer"
                onClick={openClauseModal}
              >
                <div className="p-4 bg-[#EFF6FF]">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0 px-4 pb-8">
                      <div className="flex items-center gap-2">
                        <h4 className="text-[15px] font-semibold text-gray-900">
                          {reviewClause.title}
                        </h4>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 flex-shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {reviewClause.status === "approved" ? (
                        <div className="flex items-center gap-2">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            className="text-emerald-600"
                          >
                            <path
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              fill="currentColor"
                            />
                          </svg>
                          <span className="text-[13px] font-medium text-emerald-700">
                            {reviewClause.status}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openClauseModal();
                            }}
                            className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200">
                            {reviewClause.status}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openClauseModal();
                            }}
                            className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await approveClause(
                                reviewClause.id,
                                reviewClause.title
                              );
                            }}
                            className="h-8 px-3 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                            disabled={loading}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await rejectClause(
                                reviewClause.id,
                                reviewClause.title
                              );
                            }}
                            className="h-8 px-3 rounded-md border border-red-500 text-[13px] font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                            disabled={loading}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
