/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAmendmentsAsync, deleteAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { filterAmendments } from "@/utils/amendments/utils/amendmentsFilters";
import { getRouteForStatus } from "@/utils/amendments/utils/amendmentRoutes";

export const useAmendmentsPage = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { rows: amendmentsResponse, deleteLoading } = useAppSelector((s) => s.ammendment);
  const amendments = amendmentsResponse ?? [];

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedAmendmentId, setSelectedAmendmentId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(getAmendmentsAsync());
  }, [dispatch]);

  const filteredAmendments = useMemo(
    () => filterAmendments(amendments as any[], searchTerm),
    [amendments, searchTerm]
  );

  const stats = useMemo(() => {
    const total = amendments.length;
    const executed = amendments.filter((a: any) => a.status === "Executed").length;
    const inProgress = amendments.filter(
      (a: any) => a.status === "In Review" || a.status === "Signature"
    ).length;

    return { total, executed, inProgress };
  }, [amendments]);

  const onRowClick = (amendment: any) => {
    const route = getRouteForStatus(amendment._id, amendment.status);
    router.push(route);
  };

  const onDeleteClick = (id: string) => {
    setSelectedAmendmentId(id);
    setDeleteModalOpen(true);
  };

  const onDeleteConfirm = async () => {
    if (!selectedAmendmentId) return;
    await dispatch(deleteAmendmentAsync(selectedAmendmentId));
    setDeleteModalOpen(false);
    setSelectedAmendmentId(null);
  };

  const onDeleteCancel = () => {
    setDeleteModalOpen(false);
    setSelectedAmendmentId(null);
  };

  const onSuccessCreate = () => {
    dispatch(getAmendmentsAsync());
  };

  return {
    amendments,
    filteredAmendments,
    deleteLoading,

    stats,

    searchTerm,
    setSearchTerm,

    isCreateModalOpen,
    setIsCreateModalOpen,

    deleteModalOpen,
    selectedAmendmentId,
    onDeleteClick,
    onDeleteConfirm,
    onDeleteCancel,

    onRowClick,
    onSuccessCreate,
  };
};
