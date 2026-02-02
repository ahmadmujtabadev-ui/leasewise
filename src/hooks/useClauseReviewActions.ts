/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from "react";
import { AssignmentFormValues, ClauseStatus } from "@/types/assignments";
import { useAppDispatch } from "@/hooks/hooks";
import { updateClauseStatusAsync, updateClauseTextAsync } from "@/services/assignment/asyncThunk";

interface UseClauseReviewActionsArgs {
  assignmentId?: string;
  values: AssignmentFormValues;
  setFieldValue: (field: string, value: unknown) => void;
}

export const useClauseReviewActions = ({
  assignmentId,
  values,
  setFieldValue,
}: UseClauseReviewActionsArgs) => {
  const dispatch = useAppDispatch();
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  const approveClause = useCallback(
    async (clauseId: string, clauseName?: string) => {
      const reviewClauses = values.internalReview?.clauses ?? [];
      const prevReview = [...reviewClauses];
      const prevStatus = values.internalReview?.status ?? "in_internal_review";

      const updatedReview = reviewClauses.map((c) =>
        c.id === clauseId ? { ...c, status: "approved" as ClauseStatus } : c
      );

      const allApproved =
        updatedReview.length > 0 && updatedReview.every((c) => c.status === "approved");
      const newStatus = allApproved ? "approved" : "in_internal_review";

      // optimistic local update
      setFieldValue("internalReview.clauses", updatedReview);
      setFieldValue("internalReview.status", newStatus);

      if (!assignmentId) return;

      const displayName =
        clauseName || reviewClauses.find((c) => c.id === clauseId)?.title || "";

      if (!displayName) return;

      setStatusUpdatingId(clauseId);
      try {
        await dispatch(
          updateClauseStatusAsync({
            id: assignmentId,
            clauseName: displayName,
            status: "Approved",
          })
        ).unwrap();
      } catch {
        // rollback on failure
        setFieldValue("internalReview.clauses", prevReview);
        setFieldValue("internalReview.status", prevStatus);
      } finally {
        setStatusUpdatingId(null);
      }
    },
    [assignmentId, dispatch, setFieldValue, values.internalReview]
  );

  const rejectClause = useCallback(
    async (clauseId: string, clauseName?: string) => {
      const reviewClauses = values.internalReview?.clauses ?? [];
      const prevReview = [...reviewClauses];
      const prevStatus = values.internalReview?.status ?? "in_internal_review";

      const updatedReview = reviewClauses.map((c) =>
        c.id === clauseId ? { ...c, status: "rejected" as ClauseStatus } : c
      );

      // optimistic local update
      setFieldValue("internalReview.clauses", updatedReview);
      setFieldValue("internalReview.status", "in_internal_review");

      if (!assignmentId) return;

      const displayName =
        clauseName || reviewClauses.find((c) => c.id === clauseId)?.title || "";

      if (!displayName) return;

      setStatusUpdatingId(clauseId);
      try {
        await dispatch(
          updateClauseStatusAsync({
            id: assignmentId,
            clauseName: displayName,
            status: "Rejected",
          })
        ).unwrap();
      } catch {
        // rollback on failure
        setFieldValue("internalReview.clauses", prevReview);
        setFieldValue("internalReview.status", prevStatus);
      } finally {
        setStatusUpdatingId(null);
      }
    },
    [assignmentId, dispatch, setFieldValue, values.internalReview]
  );

  const saveClauseText = useCallback(
    async (clauseId: string, newText: string): Promise<boolean> => {
      const clauses = values.clauses ?? [];
      const existingClause = clauses.find((c: any) => c.id === clauseId);

      if (!existingClause) return false;

      const clauseName =
        (existingClause as any).title ||
        (existingClause as any).clause_name ||
        "";

      const prevClauses = [...clauses];

      // optimistic local update
      const nextClauses = clauses.map((c: any) =>
        c.id === clauseId ? { ...c, text: newText } : c
      );
      setFieldValue("clauses", nextClauses);

      // if no assignmentId, still OK (local-only)
      if (!assignmentId || !clauseName) return true;

      setStatusUpdatingId(clauseId);
      try {
        await dispatch(
          updateClauseTextAsync({
            id: assignmentId,
            clauseName,
            text: newText,
          })
        ).unwrap();

        return true;
      } catch (err) {
        // rollback
        console.error("Error saving clause text", err);
        setFieldValue("clauses", prevClauses);
        return false;
      } finally {
        setStatusUpdatingId(null);
      }
    },
    [assignmentId, dispatch, setFieldValue, values.clauses]
  );

  return {
    approveClause,
    rejectClause,
    saveClauseText,
    loading: Boolean(statusUpdatingId),
    statusUpdatingId,
  };
};


// /* eslint-disable @typescript-eslint/no-explicit-any */

  // import { useCallback, useState } from "react";
  // import { AssignmentFormValues, ClauseStatus } from "@/types/assignments";
  // import { useAppDispatch } from "@/hooks/hooks";
  // import {
  //   updateClauseStatusAsync,
  //   updateClauseTextAsync,
  // } from "@/services/assignment/asyncThunk";

  // interface UseClauseReviewActionsArgs {
  //   assignmentId?: string;
  //   values: AssignmentFormValues;
  //   setFieldValue: (field: string, value: unknown) => void;
  // }

  // export const useClauseReviewActions = ({
  //   assignmentId,
  //   values,
  //   setFieldValue,
  // }: UseClauseReviewActionsArgs) => {
  //   const dispatch = useAppDispatch();
  //   const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  //   const approveClause = useCallback(
  //     async (clauseId: string, clauseName?: string) => {
  //       const reviewClauses = values.internalReview?.clauses ?? [];
  //       const prevReview = [...reviewClauses];
  //       const prevStatus = values.internalReview?.status ?? "in_internal_review";

  //       const updatedReview = reviewClauses.map((c) =>
  //         c.id === clauseId ? { ...c, status: "approved" as ClauseStatus } : c
  //       );

  //       const allApproved =
  //         updatedReview.length > 0 &&
  //         updatedReview.every((c) => c.status === "approved");
  //       const newStatus = allApproved ? "approved" : "in_internal_review";

  //       // optimistic local update
  //       setFieldValue("internalReview.clauses", updatedReview);
  //       setFieldValue("internalReview.status", newStatus);

  //       if (!assignmentId) return;

  //       const displayName =
  //         clauseName || reviewClauses.find((c) => c.id === clauseId)?.title || "";

  //       if (!displayName) return;

  //       setStatusUpdatingId(clauseId);
  //       try {
  //         await dispatch(
  //           updateClauseStatusAsync({
  //             id: assignmentId,
  //             clauseName: displayName,
  //             status: "Approved",
  //           })
  //         ).unwrap();

  //       } catch {
  //         // rollback on failure
  //         setFieldValue("internalReview.clauses", prevReview);
  //         setFieldValue("internalReview.status", prevStatus);
  //       } finally {
  //         setStatusUpdatingId(null);
  //       }
  //     },
  //     [assignmentId, dispatch, setFieldValue, values.internalReview]
  //   );

  //   const rejectClause = useCallback(
  //     async (clauseId: string, clauseName?: string) => {
  //       const reviewClauses = values.internalReview?.clauses ?? [];
  //       const prevReview = [...reviewClauses];
  //       const prevStatus = values.internalReview?.status ?? "in_internal_review";

  //       const updatedReview = reviewClauses.map((c) =>
  //         c.id === clauseId ? { ...c, status: "rejected" as ClauseStatus } : c
  //       );

  //       console.log("updatedReview", updatedReview)

  //       // optimistic local update
  //       setFieldValue("internalReview.clauses", updatedReview);
  //       setFieldValue("internalReview.status", "in_internal_review");

  //       if (!assignmentId) return;

  //       const displayName =
  //         clauseName || reviewClauses.find((c) => c.id === clauseId)?.title || "";

  //       if (!displayName) return;

  //       setStatusUpdatingId(clauseId);
  //       try {
  //         await dispatch(
  //           updateClauseStatusAsync({
  //             id: assignmentId,
  //             clauseName: displayName,
  //             status: "Rejected",
  //           })
  //         ).unwrap();
  //       } catch {
  //         // rollback on failure
  //         setFieldValue("internalReview.clauses", prevReview);
  //         setFieldValue("internalReview.status", prevStatus);
  //       } finally {
  //         setStatusUpdatingId(null);
  //       }
  //     },
  //     [assignmentId, dispatch, setFieldValue, values.internalReview]
  //   );

  //   const saveClauseText = useCallback(
  //     async (clauseId: string, newText: string): Promise<boolean> => {
  //       const clauses = values.clauses ?? [];
  //       const existingClause = clauses.find((c) => c.id === clauseId);
        
  //       if (!existingClause) {
  //         console.warn("Clause not found for saveClauseText:", clauseId);
  //         return false;
  //       }

  //       const clauseName =
  //         (existingClause as any).title ||
  //         (existingClause as any).clause_name ||
  //         "";

  //       const prevClauses = [...clauses];
  //       const nextClauses = clauses.map((c) =>
  //         c.id === clauseId ? { ...c, text: newText } : c
  //       );
  //       setFieldValue("clauses", nextClauses);

  //       if (!assignmentId || !clauseName) {
  //         return true;
  //       }

  //       setStatusUpdatingId(clauseId);
  //       try {
  //         await dispatch(
  //           updateClauseTextAsync({
  //             id: assignmentId,
  //             clauseName,
  //             text: newText,
  //           })
  //         ).unwrap();

  //         return true;
  //       } catch (err) {
  //         console.error("Error saving clause text", err);
  //         setFieldValue("clauses", prevClauses);
  //         return false;
  //       } finally {
  //         setStatusUpdatingId(null);
  //       }
  //     },
  //     [assignmentId, dispatch, setFieldValue, values.clauses]
  //   );

  //   const loading = Boolean(statusUpdatingId);

  //   return {
  //     approveClause,
  //     rejectClause,
  //     saveClauseText,
  //     loading,
  //   };
  // };
