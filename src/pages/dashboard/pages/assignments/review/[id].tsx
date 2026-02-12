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
import { LeaseContextCard } from "@/components/dashboard/assignments/shared/leaseContextCard";


export const money = (v: any) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return "N/A";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
};

export const asText = (v: any) => {
  const s = String(v ?? "").trim();
  return s && s !== "null" && s !== "undefined" ? s : "N/A";
};

export const clampClause = (text: any) => {
  const s = asText(text);
  if (s === "N/A") return s;
  return s.length > 380 ? `${s.slice(0, 380)}…` : s;
};

const InternalReviewStep: React.FC<InternalReviewStepProps> = ({ assignmentId }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const id = useMemo(() => {
    return (
      (router.query.id as string | undefined) || ""
    );
  }, [assignmentId, router.query.id]);

  const assignmentState = useAppSelector((s: any) => s.assignment);
  const rawDetails = assignmentState?.details ?? assignmentState?.current ?? null;
  const detailsLoading = assignmentState?.detailsLoading ?? false
  const [bootLoading, setBootLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);
  const [localValues, setLocalValues] = useState<AssignmentFormValues>({} as any);

  const loadingPage = Boolean(detailsLoading || bootLoading);

  const { assignment, normalizedClauses } = useReviewUtilities(rawDetails);

  const lease = rawDetails?.Lease_data;

  const setFieldValue = useCallback((path: string, value: any) => {
    setLocalValues((prev) => setByPath(prev, path, value));
  }, []);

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

  const reviewClauses: ReviewClause[] = (localValues as any)?.internalReview?.clauses || [];
  const clausesData = (localValues as any)?.clauses || [];

  const selectedClause = useMemo<SelectedClause | null>(() => {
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

  const { approveClause, rejectClause, saveClauseText, loading: actionLoading } =
    useClauseReviewActions({
      assignmentId: id,
      values: localValues,
      setFieldValue,
    });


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
      // console.log("error", msg)
      Toast.fire({ icon: "error", title: "Submit Failed", text: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [dispatch, router, id, reviewClauses]);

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

      <div className="mt-6 grid grid-cols-12 gap-4">
        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <LeaseContextCard lease={lease} />
        </aside>
        <section className="col-span-12 lg:col-span-9">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[16px] font-semibold text-[#09090B]">Internal Review</h3>
                <p className="mt-1 text-[12px] leading-[18px] text-gray-600">
                  History updates in Timeline & Audit automatically once approvals are logged.
                </p>
              </div>

              <div className="inline-flex items-center px-3 py-1 text-[12px] font-medium leading-[20px] bg-[#3B82F626] text-blue-700 border border-blue-200 rounded-md">
                In Internal Review
              </div>
            </div>
          </div>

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
          <div className="mt-3">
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
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className="h-10 px-6 rounded-md bg-blue-600 text-white text-[12px] font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center justify-center min-w-[140px]"
              onClick={handleSubmitToSignature}
              disabled={!allClausesApproved || isSubmitting || reviewClauses.length === 0}
            >
              {isSubmitting ? <LoadingOverlay visible /> : "Approve"}
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );

};

export default InternalReviewStep;