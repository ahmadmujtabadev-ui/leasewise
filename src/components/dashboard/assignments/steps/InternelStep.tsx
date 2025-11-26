import React, { useState } from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues, ClauseStatus } from '@/types/assignments';
import { AssignmentDetailsModal } from '@/components/models/assignmentClauseModel';


// InternalReviewStep Component
const formatDueDate = (iso?: string) => {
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

export const InternalReviewStep: React.FC = () => {
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();

  const [selectedClause, setSelectedClause] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const reviewClauses = values.internalReview?.clauses || [];
  const clausesData = values.clauses || [];

  const markApproved = (clauseId: string) => {
    const updated = reviewClauses.map(c =>
      c.id === clauseId ? { ...c, status: 'approved' as ClauseStatus } : c
    );
    setFieldValue('internalReview.clauses', updated);

    if (updated.every(c => c.status === 'approved')) {
      setFieldValue('internalReview.status', 'approved');
    }
  };

  const markRejected = (clauseId: string) => {
    const updated = reviewClauses.map(c =>
      c.id === clauseId ? { ...c, status: 'pending' as ClauseStatus } : c
    );
    setFieldValue('internalReview.clauses', updated);
    setFieldValue('internalReview.status', 'pending');
  };

  const handleSaveClauseText = async (clauseId: string, newText: string) => {
    setModalLoading(true);
    try {
      const updatedClausesData = clausesData.map((c: any) =>
        c.id === clauseId ? { ...c, text: newText } : c
      );
      setFieldValue('clauses', updatedClausesData);

      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    } finally {
      setModalLoading(false);
    }
  };

  const allApproved = reviewClauses.length > 0 && reviewClauses.every(c => c.status === 'approved');

  return (
    <div className="space-y-4">
      {selectedClause && (
        <AssignmentDetailsModal
          loading={modalLoading}
          onClose={() => setSelectedClause(null)}
          clause={selectedClause}
          onApprove={() => {
            markApproved(selectedClause.id);
            setSelectedClause(null);
          }}
          onReject={() => {
            markRejected(selectedClause.id);
            setSelectedClause(null);
          }}
          onRequestReview={() => {
            // Handle request review
            setSelectedClause(null);
          }}
          onSaveCurrentVersion={(text) => handleSaveClauseText(selectedClause.id, text)}
        />
      )}

      <div className="flex items-start justify-between bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex-1">
          <h3 className="text-[16px] font-semibold text-gray-900">Internal Review</h3>
          <p className="text-[13px] text-gray-600 mt-1">
            Review each clause for accuracy and compliance. All clauses must be approved before proceeding to signature.
          </p>
        </div>
        {allApproved ? (
          <span className="ml-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            All Approved
          </span>
        ) : (
          <span className="ml-4 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
            In Review
          </span>
        )}
      </div>

      {reviewClauses.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
          <svg width="48" height="48" viewBox="0 0 24 24" className="mx-auto text-gray-400 mb-3">
            <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
          <p className="text-[14px] text-gray-600 font-medium">No clauses available for review</p>
          <p className="text-[13px] text-gray-500 mt-1">Complete the previous steps to generate clauses</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviewClauses.map((reviewClause, idx) => {
            const clauseData = clausesData.find((c: any) => c.id === reviewClause.id) || clausesData[idx];
            const clauseText = clauseData?.text || '';

            return (
              <div
                key={reviewClause.id}
                className="rounded-lg border border-gray-200 bg-white overflow-hidden hover:border-blue-300 transition-colors cursor-pointer"
                onClick={() => setSelectedClause({
                  id: reviewClause.id,
                  title: reviewClause.title,
                  text: clauseText,
                  originalText: clauseText,
                  status: reviewClause.status,
                  dueAt: reviewClause.dueAt,
                  risk: 'LOW RISK',
                })}
              >
                <div className="p-4 bg-[#EFF6FF]">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0 px-4 pb-8">
                      <div className="flex items-center gap-2">
                        <h4 className="text-[15px] font-semibold text-gray-900">
                          {reviewClause.title}
                        </h4>
                      </div>

                      {reviewClause.dueAt && (
                        <div className="flex items-center text-[12px] text-gray-600 mt-1">
                          <svg width="14" height="14" viewBox="0 0 24 24" className="text-gray-400 mr-1">
                            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" fill="none" />
                          </svg>
                          <span>Due: {formatDueDate(reviewClause.dueAt)}</span>
                        </div>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-2 flex-shrink-0"
                      onClick={(e) => e.stopPropagation()} // prevent row click / modal open
                    >
                      {reviewClause.status === 'approved' ? (
                        <div className="flex items-center gap-2">
                          <svg width="20" height="20" viewBox="0 0 24 24" className="text-emerald-600">
                            <path
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              fill="currentColor"
                            />
                          </svg>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Approved
                          </span>

                          {/* Edit button (approved state) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              // use your actual edit handler here:
                              // e.g. setSelectedClause({ ... }) or onEditClause(reviewClause)
                              setSelectedClause({
                                id: reviewClause.id,
                                title: reviewClause.title,
                                text: clauseText,
                                status: reviewClause.status,
                                dueAt: reviewClause.dueAt,
                              });
                            }}
                            className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            Pending
                          </span>

                          {/* Edit button (pending state) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedClause({
                                id: reviewClause.id,
                                title: reviewClause.title,
                                text: clauseText,
                                status: reviewClause.status,
                                dueAt: reviewClause.dueAt,
                              });
                            }}
                            className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markApproved(reviewClause.id);
                            }}
                            className="h-8 px-3 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors"
                          >
                            Approve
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