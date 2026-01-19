// /* eslint-disable @typescript-eslint/no-explicit-any */

// // hooks/useClauseActions.ts
// import { useState, useCallback } from "react";
// import { useAppDispatch } from "@/hooks/hooks";
// import {
//   approveRejectBulletAsync,
//   addBulletCommentAsync,
//   changeBulletTextAsync,
// } from "@/services/clause/asyncThunk";
// import { bulletKeyFromClause, getLeaseId } from "@/components/dashboard/lease/utils/viewleaseSectionHelpers/clauseHelpers";
// import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";

// export const useClauseActions = (currentLease: any, onClauseUpdate?: (updatedClause: any) => void) => {
//   const dispatch = useAppDispatch();
//   const [selectedClause, setSelectedClause] = useState<any>(null);
//   const [isEditing, setIsEditing] = useState(false);
//   const [editedText, setEditedText] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [commentText, setCommentText] = useState("");

//   const updateClauseState = useCallback((updatedClause: any) => {
//     const keyed = { ...updatedClause, id: clauseKey(updatedClause) };
//     setSelectedClause(keyed);
//     onClauseUpdate?.(keyed);
//   }, [onClauseUpdate]);

//   const handleClauseClick = useCallback((clause: any) => {
//     setSelectedClause(clause);
//     setEditedText( clause.current_version || clause.clause_details );
//     setIsEditing(false);
//   }, []);

//   const handleAccept = async () => {
//     if (!selectedClause || !currentLease) return;
//     setLoading(true);

//     try {
//       const { section, bullet_number } = bulletKeyFromClause(selectedClause);
//       await dispatch(
//         approveRejectBulletAsync({
//           leaseId: getLeaseId(currentLease),
//           section,
//           bullet_number,
//           action: "approved",
//         })
//       ).unwrap();

//       const updatedClause = { ...selectedClause, status: "approved" };
//       updateClauseState(updatedClause);
//     } catch (error) {
//       console.error("Failed to approve clause:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleReject = async () => {
//     if (!selectedClause || !currentLease) return;
//     setLoading(true);

//     try {
//       const { section, bullet_number } = bulletKeyFromClause(selectedClause);
//       await dispatch(
//         approveRejectBulletAsync({
//           leaseId: getLeaseId(currentLease),
//           section,
//           bullet_number,
//           action: "rejected",
//         })
//       ).unwrap();

//       const updatedClause = { ...selectedClause, status: "rejected" };
//       updateClauseState(updatedClause);
//     } catch (error) {
//       console.error("Failed to reject clause:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSaveEdit = async (text:string) => {
//     if (!selectedClause || !currentLease) return;
//     setLoading(true);

//     try {
//       const { section, bullet_number } = bulletKeyFromClause(selectedClause);
//       await dispatch(
//         changeBulletTextAsync({
//           leaseId: getLeaseId(currentLease),
//           section,
//           bullet_number,
//           text: text,
//         })
//       ).unwrap();

//       const updatedClause = {
//         ...selectedClause,
//         // clause_details: text,
//         current_version: text,
//         // title: text,
//       };

//       updateClauseState(updatedClause);
//       setIsEditing(false);
//     } catch (error) {
//       console.error("Failed to save edit:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//  const handleAddComment = async (text: string) => {
//   const trimmed = text.trim();
//   if (!selectedClause || !currentLease || !trimmed) return;

//   setLoading(true);

//   try {
//     const { section, bullet_number } = bulletKeyFromClause(selectedClause);

//     await dispatch(
//       addBulletCommentAsync({
//         leaseId: getLeaseId(currentLease),
//         section,
//         bullet_number,
//         text: trimmed,
//       })
//     ).unwrap();

//     const newComment = {
//       text: trimmed,
//       author: "You",
//       created_at: new Date().toISOString(),
//     };

//     const updatedClause = {
//       ...selectedClause,
//       comments: [...(selectedClause.comments || []), newComment],
//     };

//     updateClauseState(updatedClause);
//   } catch (error){
//     console.error("Failed to add comment:", error);
//   } finally {
//     setLoading(false);
//   }
// };

//   return {
//     selectedClause,
//     isEditing,
//     editedText,
//     loading,
//     commentText,
//     setSelectedClause,
//     setIsEditing,
//     setEditedText,
//     setCommentText,
//     handleClauseClick,
//     handleAccept,
//     handleReject,
//     handleSaveEdit,
//     handleAddComment,
//   };
// };

/* eslint-disable @typescript-eslint/no-explicit-any */

// hooks/useClauseActions.ts
import { useState, useCallback } from "react";
import { useAppDispatch } from "@/hooks/hooks";
import {
  approveRejectBulletAsync,
  addBulletCommentAsync,
  changeBulletTextAsync,
  addLeaseSignAsync, // ✅ add
} from "@/services/clause/asyncThunk";
import {
  bulletKeyFromClause,
  getLeaseId,
} from "@/components/dashboard/lease/utils/viewleaseSectionHelpers/clauseHelpers";
import { clauseKey } from "@/pages/dashboard/pages/lease/[id]/section/[sectionType]";

type SignType = "image" | "text";

export const useClauseActions = (
  currentLease: any,
  onClauseUpdate?: (updatedClause: any) => void
) => {
  const dispatch = useAppDispatch();

  const [selectedClause, setSelectedClause] = useState<any>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");

  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState("");

  const [signType, setSignType] = useState<SignType>("image");
  const [signText, setSignText] = useState("");
  const [signFile, setSignFile] = useState<File | null>(null);

  const updateClauseState = useCallback(
    (updatedClause: any) => {
      const keyed = { ...updatedClause, id: clauseKey(updatedClause) };
      setSelectedClause(keyed);
      onClauseUpdate?.(keyed);
    },
    [onClauseUpdate]
  );

  const handleClauseClick = useCallback((clause: any) => {
    setSelectedClause(clause);
    setEditedText(clause.current_version || clause.clause_details);
    setIsEditing(false);
  }, []);

  const handleAccept = async () => {
    if (!selectedClause || !currentLease) return;
    setLoading(true);

    try {
      const { section, bullet_number } = bulletKeyFromClause(selectedClause);

      await dispatch(
        approveRejectBulletAsync({
          leaseId: getLeaseId(currentLease),
          section,
          bullet_number,
          action: "approved",
        })
      ).unwrap();

      const updatedClause = { ...selectedClause, status: "approved" };
      updateClauseState(updatedClause);
    } catch (error) {
      console.error("Failed to approve clause:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedClause || !currentLease) return;
    setLoading(true);

    try {
      const { section, bullet_number } = bulletKeyFromClause(selectedClause);

      await dispatch(
        approveRejectBulletAsync({
          leaseId: getLeaseId(currentLease),
          section,
          bullet_number,
          action: "rejected",
        })
      ).unwrap();

      const updatedClause = { ...selectedClause, status: "rejected" };
      updateClauseState(updatedClause);
    } catch (error) {
      console.error("Failed to reject clause:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (text: string) => {
    if (!selectedClause || !currentLease) return;
    setLoading(true);

    try {
      const { section, bullet_number } = bulletKeyFromClause(selectedClause);

      await dispatch(
        changeBulletTextAsync({
          leaseId: getLeaseId(currentLease),
          section,
          bullet_number,
          text,
        })
      ).unwrap();

      const updatedClause = {
        ...selectedClause,
        current_version: text,
      };

      updateClauseState(updatedClause);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save edit:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (text: string) => {
    const trimmed = text.trim();
    if (!selectedClause || !currentLease || !trimmed) return;

    setLoading(true);

    try {
      const { section, bullet_number } = bulletKeyFromClause(selectedClause);

      await dispatch(
        addBulletCommentAsync({
          leaseId: getLeaseId(currentLease),
          section,
          bullet_number,
          text: trimmed,
        })
      ).unwrap();

      const newComment = {
        text: trimmed,
        author: "You",
        created_at: new Date().toISOString(),
      };

      const updatedClause = {
        ...selectedClause,
        comments: [...(selectedClause.comments || []), newComment],
      };

      updateClauseState(updatedClause);
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSign = async () => {
    if (!currentLease) return;

    const leaseId = getLeaseId(currentLease);
    if (!leaseId) return;

    if (signType === "image" && !signFile) {
      console.error("Signature image is required");
      return;
    }
    if (signType === "text" && !signText.trim()) {
      console.error("Signature text is required");
      return;
    }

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
    }
  };

  return {
    // existing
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
