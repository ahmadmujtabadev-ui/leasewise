/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEvictionsAsync, deleteEvictionAsync } from "@/services/evicton/asyncthunk";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { Eviction } from "@/types/eviction";
// import { FILTER_ALL } from "@/constants/eviction";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const DEFAULT_LIMIT = 10;

const STATUS_STEP_MAP: Record<string, number> = {
  eligibility: 2,
  vacate: 3,
  timer: 4,
  petition: 5,
  "hearing-timer": 6,
  service: 7,
  "hearing-judgment": 8,
  "post-judgment": 9,
};

// const useDebouncedValue = <T,>(value: T, delay = 350) => {
//   const [debounced, setDebounced] = useState(value);
//   useEffect(() => {
//     const t = setTimeout(() => setDebounced(value), delay);
//     return () => clearTimeout(t);
//   }, [value, delay]);
//   return debounced;
// };

const getEvictionId = (eviction: Eviction): string =>
  String(eviction?.eviction_id || (eviction as any)?._id || (eviction as any)?.id || "");

const formatDate = (dateString?: string): string => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
};

const calculateCureDeadline = (eviction: Eviction): string => {
  if (!(eviction as any)?.days_counter || !(eviction as any)?.days) return "—";
  const baseDate = new Date((eviction as any).days_counter);
  if (Number.isNaN(baseDate.getTime())) return "—";
  const deadlineDate = new Date(baseDate);
  deadlineDate.setDate(deadlineDate.getDate() + Number((eviction as any).days));
  return deadlineDate.toLocaleDateString("en-GB");
};

const getNextStep = (status?: string): number => {
  const normalizedStatus = (status || "").trim().toLowerCase();
  console.log("normalized", normalizedStatus)
  return STATUS_STEP_MAP[normalizedStatus];
};

const EvictionsListPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const evictions = useAppSelector((state) => state.eviction.evictions) || [];
  const pagination = useAppSelector((state) => state.eviction.pagination);
  const isLoadingEvictions = useAppSelector((state) => state.eviction.loading.getEvictions);
  const evictionsError = useAppSelector((state) => state.eviction.error.getEvictions);
  const isDeletingEviction = useAppSelector((state) => state.eviction.loading.deleteEviction);

  // const [searchQuery, setSearchQuery] = useState("");
  // const debouncedQuery = useDebouncedValue(searchQuery.trim(), 350);
  // const [selectedStatus, setSelectedStatus] = useState<string>(FILTER_ALL);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(DEFAULT_LIMIT);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [evictionToDelete, setEvictionToDelete] = useState<string | null>(null);

  const gate = useFeatureGate(FEATURE_IDS.EVICTION, {
    title: "Eviction is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [limit]);

  useEffect(() => {
    dispatch(
      getEvictionsAsync({
        page,
        limit,
      } as any)
    );
  }, [dispatch, page, limit]);

  const currentPage = pagination?.current_page ?? page;

  const hasServerPagination = useMemo(() => {
    // if API sends total_items and it’s bigger than what you received,
    // that means API is paginating
    const apiTotal = pagination?.total_items;
    if (typeof apiTotal === "number" && apiTotal > 0) {
      return evictions.length <= limit && apiTotal > evictions.length;
    }
    return false;
  }, [pagination?.total_items, evictions.length, limit]);

  const visibleEvictions = useMemo(() => {
    if (!Array.isArray(evictions)) return [];

    // ✅ Server pagination -> use what API returns
    if (hasServerPagination) return evictions;

    // ✅ Client pagination fallback -> slice
    const startIdx = (page - 1) * limit;
    const endIdx = startIdx + limit;
    return evictions.slice(startIdx, endIdx);
  }, [evictions, hasServerPagination, page, limit]);

  const totalItems = hasServerPagination
    ? (pagination?.total_items ?? 0)
    : evictions.length;

  const totalPages = hasServerPagination
    ? (pagination?.total_pages ?? 1)
    : Math.max(1, Math.ceil(totalItems / limit));

  const showingFrom = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const showingTo = Math.min(currentPage * limit, totalItems);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;
  const navigateToEviction = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      if (!id) return;

      const status = ((eviction as any)?.status || "").trim().toLowerCase();
      if (status === "cured") {
        router.push(`/dashboard/pages/eviction/cure/${id}`);
        return;
      }

      const step = getNextStep((eviction as any)?.status);
      router.push(`/dashboard/pages/eviction/${id}?step=${step}`);
    },
    [router]
  );

  const params = new URLSearchParams({ step: "1", new: "1" });

  const handleRegisterDefault = useCallback(() => {
    if (!gate.requireAccess()) return;
    router.push(`/dashboard/pages/eviction/eviction?${params.toString()}`);
  }, [router, gate]);

  const openDeleteModal = useCallback((id: string) => {
    if (!id) return;
    setEvictionToDelete(id);
    setIsDeleteModalOpen(true);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setIsDeleteModalOpen(false);
    setEvictionToDelete(null);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!evictionToDelete) return;

    const result = await dispatch(deleteEvictionAsync(evictionToDelete));

    if (deleteEvictionAsync.fulfilled.match(result)) {
      closeDeleteModal();

      setPage(1);

      dispatch(
        getEvictionsAsync({
          page,
          limit,
        } as any)
      );
    }
  }, [
    evictionToDelete,
    dispatch,
    closeDeleteModal,
    totalItems,
    limit,
    currentPage,
    page,
    // debouncedQuery,
  ]);

  const renderTableHeader = () => (
    <div className="hidden lg:grid grid-cols-10 gap-2 px-6 py-3 text-xs font-semibold text-gray-500 border-b border-gray-200">
      <div className="col-span-3">TITLE</div>
      <div className="col-span-2">BASE LEASE</div>
      <div className="col-span-2">STATUS</div>
      <div className="col-span-1">CURE DEADLINE</div>
      <div className="col-span-1">UPDATED</div>
      <div className="col-span-1 text-right">ACTIONS</div>
    </div>
  );

  const renderMobileCard = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      const step = getNextStep((eviction as any)?.status);

      return (
        <div
          key={id}
          className="border-b border-gray-100 p-4 hover:bg-gray-50 cursor-pointer lg:hidden"
          onClick={() => navigateToEviction(eviction)}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-900 truncate">
                {(eviction as any)?.title || "—"}
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {(eviction as any)?.property_address ||
                  (eviction as any)?.leaseData?.property_address ||
                  "—"}
              </p>
            </div>
            <div onClick={(e) => e.stopPropagation()} className="ml-2 flex-shrink-0">
              <ActionsDropdown onDelete={() => openDeleteModal(id)} showEdit={false} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-gray-500 block">Base Lease</span>
              <span className="text-gray-900 mt-1 block">
                {(eviction as any)?.reason_for_eviction || "—"}
              </span>
            </div>
            <div>
              <span className="text-gray-500 block">Status</span>
              <span className="text-gray-900 mt-1 block">
                {(eviction as any)?.status ? (
                  <>
                    {(eviction as any).status} <span className="text-gray-500">(Step {step})</span>
                  </>
                ) : (
                  "—"
                )}
              </span>
            </div>
            <div>
              <span className="text-gray-500 block">Cure Deadline</span>
              <span className="text-gray-900 mt-1 block">{calculateCureDeadline(eviction)}</span>
            </div>
            <div>
              <span className="text-gray-500 block">Updated</span>
              <span className="text-gray-900 mt-1 block">
                {formatDate((eviction as any)?.updated_at)}
              </span>
            </div>
          </div>
        </div>
      );
    },
    [navigateToEviction, openDeleteModal]
  );

  const renderDesktopRow = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      const step = getNextStep((eviction as any)?.status);
      console.log("Step", step)
      return (
        <div
          key={id}
          className="hidden lg:grid grid-cols-10 gap-2 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
          onClick={() => navigateToEviction(eviction)}
        >
          <div className="col-span-3">
            <div className="text-sm font-medium text-gray-900">{(eviction as any)?.title || "—"}</div>
            <div className="text-xs text-gray-500">
              {(eviction as any)?.property_address ||
                (eviction as any)?.leaseData?.property_address ||
                "—"}
            </div>
          </div>

          <div className="col-span-2 text-sm text-gray-700">
            {(eviction as any)?.reason_for_eviction || "—"}
          </div>

          <div className="col-span-2 text-sm text-gray-700">
            {(eviction as any)?.status ? (
              <span>
                {(eviction as any).status}{" "}
                <span className="text-xs text-gray-500">(Step {step})</span>
              </span>
            ) : (
              "—"
            )}
          </div>

          <div className="col-span-1 text-sm text-gray-700">{calculateCureDeadline(eviction)}</div>

          <div className="col-span-1 text-sm text-gray-700">{formatDate((eviction as any)?.updated_at)}</div>

          <div className="col-span-1 flex justify-end">
            <div onClick={(e) => e.stopPropagation()}>
              <ActionsDropdown onDelete={() => openDeleteModal(id)} showEdit={false} />
            </div>
          </div>
        </div>
      );
    },
    [navigateToEviction, openDeleteModal]
  );

  const renderTableContent = () => {
    if (isLoadingEvictions) return <LoadingOverlay visible />;
    if (evictionsError) {
      return <div className="px-4 py-6 text-sm text-red-600">{evictionsError}</div>;
    }
    if (!visibleEvictions.length) {
      return <div className="px-4 py-6 text-sm text-center text-gray-500">No evictions found.</div>;
    }
    return visibleEvictions.map((eviction) => (
      <React.Fragment key={getEvictionId(eviction)}>
        {renderMobileCard(eviction)}
        {renderDesktopRow(eviction)}
      </React.Fragment>
    ));
  };

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">Evictions</h1>
            <p className="text-sm text-gray-600">Manage lease defaults and eviction proceedings</p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={handleRegisterDefault}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              Add Eviction
            </button>
          </div>
        </div>

        {/* Table/List */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {renderTableHeader()}
          {renderTableContent()}
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
          <div className="text-sm text-gray-600 text-center sm:text-left">
            Showing{" "}
            <span className="font-medium">
              {showingFrom}-{showingTo}
            </span>{" "}
            of <span className="font-medium">{totalItems}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                disabled={!canPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex-1 sm:flex-initial px-3 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Prev
              </button>

              <div className="text-sm text-gray-700 px-2 whitespace-nowrap">
                Page <span className="font-medium">{currentPage}</span> /{" "}
                <span className="font-medium">{totalPages}</span>
              </div>

              <button
                disabled={!canNext}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex-1 sm:flex-initial px-3 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Next
              </button>
            </div>

            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full sm:w-auto px-3 py-2 border rounded-md bg-white text-sm"
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>
        </div>

        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={closeDeleteModal}
          itemType="eviction"
          isDeleting={isDeletingEviction}
        />
      </div>
    </DashboardLayout>
  );
};

export default EvictionsListPage;
