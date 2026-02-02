/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAssignmentDetailsAsync, saveAssignmentAsync } from "@/services/assignment/asyncThunk";
import { useClauseReviewActions } from "@/hooks/useClauseReviewActions";
import { AssignmentDetailsModal } from "@/components/modals/assignmentClauseModals/assignmentModal.tsx/assignmentClauseModel";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import type { AssignmentFormValues, ClauseStatus } from "@/types/assignments";
import { DashboardLayout } from "@/components/layouts";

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

const pickAssignment = (details: any) => {
  if (!details) return null;
  const d =
    details?.data ??
    details?.result ??
    details?.assignment ??
    details?.item ??
    details?.payload ??
    details;
  return d?.data ?? d?.assignment ?? d;
};

const toClauseStatus = (s: any): ClauseStatus => {
  const v = String(s || "").toLowerCase();
  if (v === "approved") return "approved" as ClauseStatus;
  if (v === "rejected") return "rejected" as ClauseStatus;
  if (v === "pending") return "pending" as ClauseStatus;
  return (v || "pending") as ClauseStatus;
};

const slugId = (title: string) =>
  String(title || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `clause-${Math.random().toString(16).slice(2)}`;

const setByPath = (obj: any, path: string, value: any) => {
  const keys = path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);

  const cloned = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cur: any = cloned;

  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const nextK = keys[i + 1];
    const nextIsIndex = /^\d+$/.test(nextK);

    if (cur[k] == null) {
      cur[k] = nextIsIndex ? [] : {};
    } else {
      cur[k] = Array.isArray(cur[k]) ? [...cur[k]] : { ...cur[k] };
    }
    cur = cur[k];
  }

  cur[keys[keys.length - 1]] = value;
  return cloned;
};

const normalizeApiClauses = (clausesRaw: any) => {
  if (!clausesRaw || typeof clausesRaw !== "object") return [];

  return Object.entries(clausesRaw).map(([title, val]: any) => {
    const id = slugId(title);
    const current = val?.current_version ?? "";
    const original = val?.clause_details ?? val?.original ?? current;

    return {
      id,
      title,
      text: current,
      original,
      status: toClauseStatus(val?.status),
    };
  });
};

const InternalReviewStep: React.FC<InternalReviewStepProps> = ({ assignmentId }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const id = useMemo(() => {
    return (
      assignmentId ||
      (router.query.id as string | undefined) ||
      (router.query.assignmentId as string | undefined) ||
      ""
    );
  }, [assignmentId, router.query.id, router.query.assignmentId]);

  const assignmentState = useAppSelector((s: any) => s.assignment);
  const rawDetails = assignmentState?.details ?? assignmentState?.current ?? null;

  const detailsLoading =
    assignmentState?.detailsLoading ??
    assignmentState?.loadingDetails ??
    assignmentState?.detailLoading ??
    false;

  const [bootLoading, setBootLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loadingPage = Boolean(detailsLoading || bootLoading);

  const [localValues, setLocalValues] = useState<AssignmentFormValues>({} as any);

  const setFieldValue = useCallback((path: string, value: any) => {
    setLocalValues((prev) => setByPath(prev, path, value));
  }, []);

  // ✅ store only ID to avoid stale copied data
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);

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

  const assignment = useMemo(() => pickAssignment(rawDetails), [rawDetails]);

  useEffect(() => {
    if (!assignment) return;

    const clausesRaw =
      assignment?.clauses ??
      assignment?.form?.clauses ??
      assignment?.template_data?.clauses ??
      assignment?.data?.clauses ??
      null;

    const normalizedClauses = normalizeApiClauses(clausesRaw);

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
  }, [assignment, id]);

  const reviewClauses = (localValues as any)?.internalReview?.clauses || [];
  const clausesData = (localValues as any)?.clauses || [];

  // ✅ derived clause: always fresh from localValues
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

  // ✅ IMPORTANT: include saveClauseText
  const { approveClause, rejectClause, saveClauseText, loading } = useClauseReviewActions({
    assignmentId: id,
    values: localValues,
    setFieldValue,
  });

  const openClauseModal = useCallback((reviewClause: any) => {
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
      (clause: any) => String(clause.status).toLowerCase() === "approved"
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
        err?.response?.data?.message || err?.message || "Failed to submit for signature.";
      Toast.fire({ icon: "error", title: "Submit Failed", text: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [dispatch, router, id, reviewClauses]);

  if (loadingPage) {
    return (
      <div className="py-10">
        <LoadingOverlay visible />
      </div>
    );
  }

  const allClausesApproved =
    reviewClauses.length > 0 &&
    reviewClauses.every((clause: any) => String(clause.status).toLowerCase() === "approved");

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {selectedClause && (
          <AssignmentDetailsModal
            loading={loading}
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
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-[14px] text-gray-600 font-medium">No clauses available for review</p>
            <p className="text-[13px] text-gray-500 mt-1">
              Clauses were not returned by the API for this assignment.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviewClauses.map((reviewClause: any) => {
              const open = () => openClauseModal(reviewClause);

              return (
                <div
                  key={reviewClause.id}
                  className="rounded-lg border border-gray-200 bg-white overflow-hidden hover:border-blue-300 transition-colors cursor-pointer"
                  onClick={open}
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
                        {String(reviewClause.status).toLowerCase() === "approved" ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium text-emerald-700">
                              {reviewClause.status}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                open();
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
                                open();
                              }}
                              className="h-8 px-3 rounded-md border border-gray-300 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                await handleApprove(reviewClause.id, reviewClause.title);
                              }}
                              className="h-8 px-3 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                              disabled={loading}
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
