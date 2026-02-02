/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAssignmentDetailsAsync, saveAssignmentAsync } from "@/services/assignment/asyncThunk";
import { useClauseReviewActions } from "@/hooks/useClauseReviewActions";
import { AssignmentDetailsModal } from "@/components/modals/assignmentClauseModals/assignmentModal.tsx/assignmentClauseModel";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import { DashboardLayout } from "@/components/layouts";
import { StepperNavigation } from "@/components/StepperNavigation";
import { stepTitles } from "@/constants/assignmentFormData";
import type { AssignmentFormValues, InternalReviewStepProps, ReviewClause, SelectedClause } from "@/types/assignments";
import { setByPath, useReviewUtilities } from "@/hooks/assignment/useReviewutilites";
import { EmptyState } from "@/components/dashboard/assignments/review/empty";
import { ClausesList } from "@/components/dashboard/assignments/review/ClausesList";


// MAIN COMPONENT

const InternalReviewStep: React.FC<InternalReviewStepProps> = ({ assignmentId }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // ---- Determine assignment ID ----
  const id = useMemo(() => {
    return (
      assignmentId ||
      (router.query.id as string | undefined) ||
      (router.query.assignmentId as string | undefined) ||
      ""
    );
  }, [assignmentId, router.query.id, router.query.assignmentId]);

  // ---- Redux state ----
  const assignmentState = useAppSelector((s: any) => s.assignment);
  const rawDetails = assignmentState?.details ?? assignmentState?.current ?? null;
  const detailsLoading =
    assignmentState?.detailsLoading ??
    assignmentState?.loadingDetails ??
    assignmentState?.detailLoading ??
    false;

  // ---- Local state ----
  const [bootLoading, setBootLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);
  const [localValues, setLocalValues] = useState<AssignmentFormValues>({} as any);

  const loadingPage = Boolean(detailsLoading || bootLoading);

  // ---- Use custom hook for utilities ----
  const { assignment, normalizedClauses } = useReviewUtilities(rawDetails);

  // ---- Custom setter for field values ----
  const setFieldValue = useCallback((path: string, value: any) => {
    setLocalValues((prev) => setByPath(prev, path, value));
  }, []);

  // ---- Fetch assignment details ----
  useEffect(() => {
    if (!router.isReady || !id) return;

    setBootLoading(true);
    dispatch(getAssignmentDetailsAsync(id) as any)
      .unwrap()
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load assignment details.";
        Toast.fire({ icon: "error", title: "Load Failed", text: msg });
      })
      .finally(() => setBootLoading(false));
  }, [dispatch, router.isReady, id]);

  // ---- Update local values when assignment changes ----
  useEffect(() => {
    if (!assignment) return;

    const internalReviewClauses = normalizedClauses.map((c: any) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      original: c.original,
    }));

    setLocalValues((prev: any) => {
      const prevClauses = prev?.clauses || [];

      const mergedClauses = normalizedClauses.map((c: any) => {
        const existingClause = prevClauses.find((pc: any) => pc.id === c.id);
        return {
          id: c.id,
          title: c.title,
          text: existingClause?.text || c.text,
        };
      });

      return {
        ...(prev || {}),
        assignmentId: assignment?._id ?? id,
        clauses: mergedClauses,
        internalReview: {
          ...(prev?.internalReview || {}),
          clauses: internalReviewClauses,
        },
      };
    });
  }, [assignment, id, normalizedClauses]);

  // ---- Derived data ----
  const reviewClauses: ReviewClause[] = (localValues as any)?.internalReview?.clauses || [];
  const clausesData = (localValues as any)?.clauses || [];

  const selectedClause = useMemo<SelectedClause   | null>(() => {
    if (!selectedClauseId) return null;

    const reviewClause = reviewClauses.find((c: any) => c.id === selectedClauseId);
    if (!reviewClause) return null;

    const clauseData = clausesData.find((c: any) => c.id === selectedClauseId);

    return {
      id: selectedClauseId,
      title: reviewClause.title,
      text: clauseData?.text || "",
      originalText: reviewClause.original || "",
      status: reviewClause.status,
      risk: "LOW RISK",
    };
  }, [selectedClauseId, reviewClauses, clausesData]);

  // ---- Use clause review actions hook ----
  const { approveClause, rejectClause, saveClauseText, loading: actionLoading } =
    useClauseReviewActions({
      assignmentId: id,
      values: localValues,
      setFieldValue,
    });

  // HANDLERS

  const openClauseModal = useCallback((reviewClause: ReviewClause) => {
    setSelectedClauseId(reviewClause.id);
  }, []);

  const handleApprove = useCallback(
    async (clauseId: string, title?: string) => {
      await approveClause(clauseId, title);
    },
    [approveClause]
  );

  const handleReject = useCallback(
    async (clauseId: string, title?: string) => {
      await rejectClause(clauseId, title);
    },
    [rejectClause]
  );

  const handleSubmitToSignature = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
      return;
    }

    const allApproved = reviewClauses.every(
      (clause) => String(clause.status).toLowerCase() === "approved"
    );

    if (!allApproved) {
      Toast.fire({
        icon: "warning",
        title: "Action Required",
        text: "All clauses must be approved before proceeding to signature.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const body = { doc_id: id, status: "Signature" };
      await dispatch(saveAssignmentAsync({ body }) as any).unwrap();

      Toast.fire({
        icon: "success",
        title: "Success",
        text: "Assignment moved to signature step.",
      });

      setTimeout(() => {
        router.push(`/dashboard/pages/assignments/signature/${id}`);
      }, 350);
    } catch (err: any) {
      const msg =
        err.message
        console.log("error", msg)
      Toast.fire({ icon: "error", title: "Submit Failed", text: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [dispatch, router, id, reviewClauses]);

  // RENDER

  if (loadingPage) {
    return (
      <DashboardLayout>
        <div className="py-10">
          <LoadingOverlay visible />
        </div>
      </DashboardLayout>
    );
  }

  const allClausesApproved =
    reviewClauses.length > 0 &&
    reviewClauses.every((clause) => String(clause.status).toLowerCase() === "approved");

  return (
    <DashboardLayout>
      <StepperNavigation
        steps={stepTitles}
        currentStep={3}
        isStepComplete={() => false}
        values={localValues}
        onStepClick={() => null}
      />

      <div className="space-y-4 mt-6">
        {selectedClause && (
          <AssignmentDetailsModal
            loading={actionLoading}
            assignmentId={id}
            onClose={() => setSelectedClauseId(null)}
            clause={selectedClause}
            onApprove={async () => {
              await handleApprove(selectedClause.id, selectedClause.title);
              setSelectedClauseId(null);
            }}
            onReject={async () => {
              await handleReject(selectedClause.id, selectedClause.title);
              setSelectedClauseId(null);
            }}
            onSaveText={async (clauseId, newText) => {
              return await saveClauseText(clauseId, newText);
            }}
          />
        )}

        <div className="flex items-start justify-between bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex-1">
            <h3 className="text-[16px] font-semibold text-gray-900">Internal Review</h3>
            <p className="text-[13px] text-gray-600 mt-1">
              Review each clause for accuracy and compliance. All clauses must be approved before
              proceeding to signature.
            </p>
          </div>
        </div>

        {reviewClauses.length === 0 ? (
          <EmptyState />
        ) : (
          <ClausesList
            reviewClauses={reviewClauses}
            onOpenModal={openClauseModal}
            onApprove={handleApprove}
            loading={actionLoading}
          />
        )}

        <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
          <button
            type="button"
            className="h-10 px-6 rounded-md bg-blue-600 text-white text-[14px] font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[180px]"
            onClick={handleSubmitToSignature}
            disabled={!allClausesApproved || isSubmitting || reviewClauses.length === 0}
          >
            {isSubmitting ? "Submitting..." : "Submit to Signature"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default InternalReviewStep;