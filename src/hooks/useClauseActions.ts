/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useCallback, useEffect, useRef } from "react";
import { useAppDispatch } from "@/hooks/hooks";
import {
  approveRejectBulletAsync,
  addBulletCommentAsync,
  changeBulletTextAsync,
  addLeaseSignAsync,
} from "@/services/clause/asyncThunk";
import {
  getLeaseId,
} from "@/components/dashboard/lease/utils/viewleaseSectionHelpers/clauseHelpers";
import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";
import { exhibitPayload } from "@/utils/mappers/clause";

type SignType = "image" | "text";

export const useClauseActions = (
  currentLease: any,
  onClauseUpdate?: (updatedClause: any) => void
) => {
  const dispatch = useAppDispatch();

  const [selectedClause, setSelectedClause] = useState<any>(null);
  console.log("SelectedClause", selectedClause)
  const selectedClauseRef = useRef<any>(null);

  useEffect(() => {
    selectedClauseRef.current = selectedClause;
  }, [selectedClause]);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");
  console.log("edited Text", editedText)
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState("");

  const [signType, setSignType] = useState<SignType>("image");
  const [signText, setSignText] = useState("");
  const [signFile, setSignFile] = useState<File | null>(null);

  const actionLockRef = useRef(false);

  const handleClauseClick = useCallback((clause: any) => {
    console.log("clause 45", clause)
    setSelectedClause(clause);
    setEditedText(clause.current_version || clause.clause_details );
    setIsEditing(false);
  }, []);

  const updateClauseState = useCallback(
    (updatedClause: any) => {
      const keyed = { ...updatedClause, id: clauseKey(updatedClause) };

      onClauseUpdate?.(keyed);

      const currentSelected = selectedClauseRef.current;
      if (currentSelected && clauseKey(currentSelected) === clauseKey(keyed)) {
        setSelectedClause(keyed);
      }
    },
    [onClauseUpdate]
  );

  const handleAccept = useCallback(
    async (clause?: any) => {
      console.log("clase",clause)
      const target = clause ?? selectedClauseRef.current;
      if (!target || !currentLease) return;
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setLoading(true);

      try {
        const { section, bullet_number, type } = exhibitPayload(clause); // ✅ type included
        console.log("section", section)
        console.log("bullet_number", bullet_number)
        console.log("type", type)

        await dispatch(
          approveRejectBulletAsync({
            leaseId: getLeaseId(currentLease),
            section,
            bullet_number,
            action: "approved",
            ...(type && { type }),
          })
        ).unwrap();

        updateClauseState({ ...target, status: "approved" });
      } catch (error) {
        console.error("Failed to approve clause:", error);
      } finally {
        setLoading(false);
        actionLockRef.current = false;
      }
    },
    [dispatch, currentLease, updateClauseState]
  );

  const handleReject = useCallback(
    async (clause?: any) => {
      const target = clause ?? selectedClauseRef.current;
      if (!target || !currentLease) return;
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setLoading(true);

      try {
        const { section, bullet_number, type } = exhibitPayload(target); // ✅

        await dispatch(
          approveRejectBulletAsync({
            leaseId: getLeaseId(currentLease),
            section,
            bullet_number,
            action: "rejected",
            ...(type && { type }),
          })
        ).unwrap();

        updateClauseState({ ...target, status: "rejected" });
      } catch (error) {
        console.error("Failed to reject clause:", error);
      } finally {
        setLoading(false);
        actionLockRef.current = false;
      }
    },
    [dispatch, currentLease, updateClauseState]
  );

  const handleSaveEdit = useCallback(
    async (text: string) => {
      const target = selectedClauseRef.current;
      if (!target || !currentLease) return;
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setLoading(true);

      try {
        const { section, bullet_number, type } = exhibitPayload(target); 

        await dispatch(
          changeBulletTextAsync({
            leaseId: getLeaseId(currentLease),
            section,
            bullet_number,
            text,
            ...(type && { type }),
          })
        ).unwrap();

        updateClauseState({ ...target, current_version: text });
        setIsEditing(false);
      } catch (error) {
        console.error("Failed to save edit:", error);
      } finally {
        setLoading(false);
        actionLockRef.current = false;
      }
    },
    [dispatch, currentLease, updateClauseState]
  );

  const handleAddComment = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      const target = selectedClauseRef.current;
      if (!target || !currentLease || !trimmed) return;
      if (actionLockRef.current) return;
      actionLockRef.current = true;
      setLoading(true);

      try {
        const { section, bullet_number, type } = exhibitPayload(target); // ✅

        await dispatch(
          addBulletCommentAsync({
            leaseId: getLeaseId(currentLease),
            section,
            bullet_number,
            text: trimmed,
            ...(type && { type }),
          })
        ).unwrap();

        const newComment = {
          text: trimmed,
          author: "You",
          created_at: new Date().toISOString(),
        };

        updateClauseState({
          ...target,
          comments: [...(target.comments || []), newComment],
        });
      } catch (error) {
        console.error("Failed to add comment:", error);
      } finally {
        setLoading(false);
        actionLockRef.current = false;
      }
    },
    [dispatch, currentLease, updateClauseState]
  );

  const handleAddSign = useCallback(async () => {
    if (!currentLease) return;

    const leaseId = getLeaseId(currentLease);
    if (!leaseId) return;

    if (signType === "image" && !signFile) return;
    if (signType === "text" && !signText.trim()) return;

    if (actionLockRef.current) return;
    actionLockRef.current = true;

    setLoading(true);
    try {
      await dispatch(
        addLeaseSignAsync({
          leaseId,
          sign_type: signType,
          sign_text: signType === "text" ? signText.trim() : undefined,
          signature_img: signType === "image" ? signFile ?? undefined : undefined,
        })
      ).unwrap();

      setSignText("");
      setSignFile(null);
      setSignType("image");
    } catch (error) {
      console.error("Failed to add signature:", error);
    } finally {
      setLoading(false);
      actionLockRef.current = false;
    }
  }, [dispatch, currentLease, signType, signText, signFile]);

  return {
    selectedClause,
    isEditing,
    editedText,
    loading,
    commentText,

    setSelectedClause,
    setIsEditing,
    setEditedText,
    setCommentText,

    handleClauseClick,
    handleAccept,
    handleReject,
    handleSaveEdit,
    handleAddComment,

    signType,
    signText,
    signFile,
    setSignType,
    setSignText,
    setSignFile,
    handleAddSign,
  };
};
