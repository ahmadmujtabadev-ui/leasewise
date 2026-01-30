import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEvictionsAsync, deleteEvictionAsync } from "@/services/evicton/asyncthunk";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface Eviction {
  eviction_id?: string;
  _id?: string;
  id?: string;
  title?: string;
  property_address?: string;
  leaseData?: {
    property_address?: string;
    lease_title?: string;
  };
  base_lease_id?: string;
  reason_for_eviction?: string;
  status?: string;
  days_counter?: string;
  days?: number;
  updated_at?: string;
  tenant_name?: string;
  county?: string;
}

const FILTER_ALL = "All";
const DEFAULT_LIMIT = 10;

// ✅ Use fixed statuses (as your backend expects)
const STATUS_OPTIONS = [
  FILTER_ALL,
  "Eligibility",
  "Vacate",
  "Timer",
  "Petition",
  "Service",
  "Hearing-Judgment",
  "Post-Judgment",
];

const STATUS_STEP_MAP: Record<string, number> = {
  eligibility: 2,
  vacate: 3,
  timer: 4,
  petition: 5,
  service: 6,
  "hearing-judgment": 7,
  "post-judgment": 8,
};

const useDebouncedValue = <T,>(value: T, delay = 350) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
};

const getEvictionId = (eviction: Eviction): string =>
  String(eviction?.eviction_id || eviction?._id || eviction?.id || "");

const formatDate = (dateString?: string): string => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
};

const calculateCureDeadline = (eviction: Eviction): string => {
  if (!eviction?.days_counter || !eviction?.days) return "—";

  const baseDate = new Date(eviction.days_counter);
  if (Number.isNaN(baseDate.getTime())) return "—";

  const deadlineDate = new Date(baseDate);
  deadlineDate.setDate(deadlineDate.getDate() + Number(eviction.days));

  return deadlineDate.toLocaleDateString("en-GB");
};

const getNextStep = (status?: string): number => {
  const normalizedStatus = (status || "").trim().toLowerCase();
  return STATUS_STEP_MAP[normalizedStatus] ?? 1;
};

const EvictionsListPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const evictions = useAppSelector((state) => state.eviction.evictions) || [];
  const pagination = useAppSelector((state) => state.eviction.pagination); 
  // expected: { current_page, limit, total_items, total_pages }

  const isLoadingEvictions = useAppSelector((state) => state.eviction.loading.getEvictions);
  const evictionsError = useAppSelector((state) => state.eviction.error.getEvictions);
  const isDeletingEviction = useAppSelector((state) => state.eviction.loading.deleteEviction);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 350);

  const [selectedStatus, setSelectedStatus] = useState<string>(FILTER_ALL);

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(DEFAULT_LIMIT);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [evictionToDelete, setEvictionToDelete] = useState<string | null>(null);

  // ✅ Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, selectedStatus, limit]);

  // ✅ Fetch (server-side paging/search/filter)
  useEffect(() => {
    dispatch(
      getEvictionsAsync({
        page,
        limit,
        status: selectedStatus === FILTER_ALL ? undefined : selectedStatus,
        q: debouncedQuery || undefined,
      } as any)
    );
  }, [dispatch, page, limit, selectedStatus, debouncedQuery]);

  const currentPage = pagination?.current_page ?? page;
  const totalPages = pagination?.total_pages ?? 1;
  const totalItems = pagination?.total_items ?? 0;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const navigateToEviction = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      if (!id) return;

      const status = (eviction?.status || "").trim().toLowerCase();

      if (status === "cured") {
        router.push(`/dashboard/pages/eviction/cure/${id}`);
        return;
      }

      const step = getNextStep(eviction?.status);
      router.push(`/dashboard/pages/eviction/${id}?step=${step}`);
    },
    [router]
  );

  const handleRegisterDefault = useCallback(() => {
    router.push(`/dashboard/pages/eviction/eviction?step=1`);
  }, [router]);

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

      // ✅ refetch current page
      dispatch(
        getEvictionsAsync({
          page,
          limit,
          status: selectedStatus === FILTER_ALL ? undefined : selectedStatus,
          q: debouncedQuery || undefined,
        } as any)
      );
    }
  }, [evictionToDelete, dispatch, closeDeleteModal, page, limit, selectedStatus, debouncedQuery]);

  const renderTableHeader = () => (
    <div className="grid grid-cols-10 gap-2 px-6 py-3 text-xs font-semibold text-gray-500 border-b border-gray-200">
      <div className="col-span-3">TITLE</div>
      <div className="col-span-2">BASE LEASE</div>
      <div className="col-span-2">STATUS</div>
      <div className="col-span-1">CURE DEADLINE</div>
      <div className="col-span-1">UPDATED</div>
      <div className="col-span-1 text-right">ACTIONS</div>
    </div>
  );

  const renderEvictionRow = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      const step = getNextStep(eviction?.status);

      return (
        <div
          key={id}
          className="grid grid-cols-10 gap-2 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
          onClick={() => navigateToEviction(eviction)}
        >
          <div className="col-span-3">
            <div className="text-sm font-medium text-gray-900">
              {eviction?.title || "—"}
            </div>
            <div className="text-xs text-gray-500">
              {eviction?.property_address || eviction?.leaseData?.property_address || "—"}
            </div>
          </div>

          <div className="col-span-2 text-sm text-gray-700">
            {eviction?.reason_for_eviction || "—"}
          </div>

          <div className="col-span-2 text-sm text-gray-700">
            {eviction?.status ? (
              <span>
                {eviction.status}{" "}
                <span className="text-xs text-gray-500">(Step {step})</span>
              </span>
            ) : (
              "—"
            )}
          </div>

          <div className="col-span-1 text-sm text-gray-700">
            {calculateCureDeadline(eviction)}
          </div>

          <div className="col-span-1 text-sm text-gray-700">
            {formatDate(eviction?.updated_at)}
          </div>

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

    if (!evictions?.length) {
      return <div className="px-4 py-6 text-sm text-center text-gray-500">No evictions found.</div>;
    }

    return evictions.map(renderEvictionRow);
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-gray-900">Evictions</h1>
          <p className="text-sm text-gray-600">Manage lease defaults and eviction proceedings</p>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, tenant, county..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === FILTER_ALL ? "All Status" : status}
              </option>
            ))}
          </select>

          <button
            onClick={handleRegisterDefault}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            + Register Default
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg overflow-visible">
          {renderTableHeader()}
          {renderTableContent()}
        </div>

        {/* ✅ Pagination footer */}
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            Showing <span className="font-medium">{evictions.length}</span> of{" "}
            <span className="font-medium">{totalItems}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={!canPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-2 border rounded-md disabled:opacity-50"
            >
              Prev
            </button>

            <div className="text-sm text-gray-700">
              Page <span className="font-medium">{currentPage}</span> /{" "}
              <span className="font-medium">{totalPages}</span>
            </div>

            <button
              disabled={!canNext}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-2 border rounded-md disabled:opacity-50"
            >
              Next
            </button>

            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="px-3 py-2 border rounded-md bg-white"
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
