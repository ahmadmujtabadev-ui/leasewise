import { useState } from "react";

export const useDeleteModal = () => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);

  const openDelete = (noticeId: string) => {
    setSelectedNoticeId(noticeId);
    setDeleteModalOpen(true);
  };

  const closeDelete = () => {
    setDeleteModalOpen(false);
    setSelectedNoticeId(null);
  };

  return {
    deleteModalOpen,
    selectedNoticeId,
    openDelete,
    closeDelete,
  };
};