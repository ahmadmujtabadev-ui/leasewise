/* pages/dashboard/pages/eviction/index.tsx
 * Evictions list — fixed table/pagination container clipping issue
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionsAsync,
  deleteEvictionAsync,
} from "@/services/evicton/asyncthunk";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { Eviction } from "@/types/eviction";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";
import { useTableControls } from "@/hooks/useTableControls";
import {
  Pagination,
  SearchBar,
  SortIcon,
} from "@/components/pagination/TableControls";

const STATUS_STEP_MAP: Record<string, number> = {
  eligibility: 2,
  vacate: 3,
  timer: 4,
  petition: 5,
  "hearing-timer": 7,
  service: 6,
  "hearing-judgment": 8,
  "post-judgment": 9,
};

const getEvictionId = (eviction: Eviction): string =>
  String(
    eviction?.eviction_id ||
      (eviction as any)?._id ||
      (eviction as any)?.id ||
      ""
  );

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
  return STATUS_STEP_MAP[normalizedStatus];
};

const EvictionsListPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const evictions = useAppSelector((state) => state.eviction.evictions) || [];
  const pagination = useAppSelector((state) => state.eviction.pagination);
  const isLoadingEvictions = useAppSelector(
    (state) => state.eviction.loading.getEvictions
  );
  const isDeletingEviction = useAppSelector(
    (state) => state.eviction.loading.deleteEviction
  );

  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [evictionToDelete, setEvictionToDelete] = React.useState<string | null>(
    null
  );

  const gate = useFeatureGate(FEATURE_IDS.EVICTION, {
    title: "Eviction is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const controls = useTableControls({
    initialPage: 1,
    initialLimit: 10,
    pageSizeOptions: [10, 20, 50],
  });

  const {
    page,
    limit,
    searchQuery,
    setSearchQuery,
    debouncedQuery,
    sort,
    toggleSort,
    buildMeta,
  } = controls;

  useEffect(() => {
    controls.setPage(1);
  }, [debouncedQuery]);

  useEffect(() => {
    dispatch(
      getEvictionsAsync({
        page,
        limit,
      } as any)
    );
  }, [dispatch, page, limit]);

  const apiTotal = pagination?.total_items;
  const hasServerPagination =
    typeof apiTotal === "number" &&
    apiTotal > 0 &&
    evictions.length <= limit &&
    apiTotal > evictions.length;

  const filteredEvictions = React.useMemo(() => {
    if (!Array.isArray(evictions)) return [];
    if (!debouncedQuery) return evictions;

    const q = debouncedQuery.toLowerCase();

    return evictions.filter((ev) => {
      const fields = [
        (ev as any)?.title,
        (ev as any)?.property_address,
        (ev as any)?.leaseData?.property_address,
        (ev as any)?.reason_for_eviction,
        (ev as any)?.status,
      ];

      return fields.some((f) =>
        String(f ?? "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [evictions, debouncedQuery]);

  const visibleEvictions = React.useMemo(() => {
    if (hasServerPagination) return filteredEvictions;

    const start = (page - 1) * limit;
    return filteredEvictions.slice(start, start + limit);
  }, [filteredEvictions, hasServerPagination, page, limit]);

  const totalItems = hasServerPagination
    ? pagination?.total_items ?? 0
    : filteredEvictions.length;

  const totalPages = hasServerPagination
    ? pagination?.total_pages ?? 1
    : Math.max(1, Math.ceil(totalItems / limit));

  const meta = buildMeta(totalItems, totalPages);

  const navigateToEviction = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      if (!id) return;

      const status = ((eviction as any)?.status || "").trim().toLowerCase();

      if (status === "cured") {
        router.push(`/dashboard/pages/eviction/cure/${id}`);
        return;
      }

      router.push(
        `/dashboard/pages/eviction/${id}?step=${getNextStep(
          (eviction as any)?.status
        )}`
      );
    },
    [router]
  );

  const handleRegisterDefault = useCallback(() => {
    if (!gate.requireAccess()) return;
    router.push(`/dashboard/pages/eviction/eviction?step=1&new=1`);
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
      controls.setPage(1);
      dispatch(getEvictionsAsync({ page: 1, limit } as any));
    }
  }, [evictionToDelete, dispatch, closeDeleteModal, limit, controls]);

  const SortableHeader = ({
    field,
    label,
    className = "",
  }: {
    field: string;
    label: string;
    className?: string;
  }) => (
    <button
      type="button"
      onClick={() => toggleSort(field)}
      className={`flex items-center gap-0.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hover:text-gray-700 transition-colors ${className}`}
    >
      {label}
      <SortIcon field={field} sort={sort} />
    </button>
  );

  const renderTableHeader = () => (
    <div className="hidden lg:grid grid-cols-10 gap-2 px-6 py-3 border-b border-gray-200 bg-gray-50/70">
      <div className="col-span-3 min-w-0">
        <SortableHeader field="title" label="Title" />
      </div>
      <div className="col-span-2 min-w-0">
        <SortableHeader field="reason_for_eviction" label="Base Lease" />
      </div>
      <div className="col-span-2 min-w-0">
        <SortableHeader field="status" label="Status" />
      </div>
      <div className="col-span-1 min-w-0">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Cure Deadline
        </span>
      </div>
      <div className="col-span-1 min-w-0">
        <SortableHeader field="updated_at" label="Updated" />
      </div>
      <div className="col-span-1" />
    </div>
  );

  const renderMobileCard = useCallback(
    (eviction: Eviction) => {
      const id = getEvictionId(eviction);
      const step = getNextStep((eviction as any)?.status);

      return (
        <div
          key={id}
          className="border-b border-gray-100 p-4 hover:bg-gray-50 cursor-pointer lg:hidden transition-colors"
          onClick={() => navigateToEviction(eviction)}
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium text-gray-900">
                {(eviction as any)?.title || "—"}
              </h3>
              <p className="mt-0.5 text-xs text-gray-500 break-words">
                {(eviction as any)?.property_address ||
                  (eviction as any)?.leaseData?.property_address ||
                  "—"}
              </p>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="ml-2 shrink-0"
            >
              <ActionsDropdown
                onDelete={() => openDeleteModal(id)}
                onView={() => navigateToEviction(eviction)}
                showView={true}
                showEdit={false}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="min-w-0">
              <span className="block text-gray-500">Base Lease</span>
              <span className="mt-0.5 block break-words text-gray-900">
                {(eviction as any)?.reason_for_eviction || "—"}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-gray-500">Status</span>
              <span className="mt-0.5 block break-words text-gray-900">
                {(eviction as any)?.status
                  ? `${(eviction as any).status} (Step ${step})`
                  : "—"}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-gray-500">Cure Deadline</span>
              <span className="mt-0.5 block text-gray-900">
                {calculateCureDeadline(eviction)}
              </span>
            </div>

            <div className="min-w-0">
              <span className="block text-gray-500">Updated</span>
              <span className="mt-0.5 block text-gray-900">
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

      return (
        <div
          key={id}
          className="hidden lg:grid grid-cols-10 gap-2 px-6 py-4 border-b border-gray-100 hover:bg-blue-50/30 cursor-pointer transition-colors"
          onClick={() => navigateToEviction(eviction)}
        >
          <div className="col-span-3 min-w-0">
            <div className="text-sm font-medium text-gray-900 break-words">
              {(eviction as any)?.title || "—"}
            </div>
            <div className="mt-0.5 text-xs text-gray-400 break-words">
              {(eviction as any)?.property_address ||
                (eviction as any)?.leaseData?.property_address ||
                "—"}
            </div>
          </div>

          <div className="col-span-2 min-w-0 self-center text-sm text-gray-600 break-words">
            {(eviction as any)?.reason_for_eviction || "—"}
          </div>

          <div className="col-span-2 min-w-0 self-center text-sm text-gray-600 break-words">
            {(eviction as any)?.status ? (
              <>
                {(eviction as any).status}{" "}
                <span className="text-xs text-gray-400">(Step {step})</span>
              </>
            ) : (
              "—"
            )}
          </div>

          <div className="col-span-1 min-w-0 self-center text-sm text-gray-600">
            {calculateCureDeadline(eviction)}
          </div>

          <div className="col-span-1 min-w-0 self-center text-sm text-gray-600">
            {formatDate((eviction as any)?.updated_at)}
          </div>

          <div className="col-span-1 flex items-center justify-end">
            <div onClick={(e) => e.stopPropagation()}>
              <ActionsDropdown
                onDelete={() => openDeleteModal(id)}
                onView={() => navigateToEviction(eviction)}
                showView={true}
                showEdit={false}
              />
            </div>
          </div>
        </div>
      );
    },
    [navigateToEviction, openDeleteModal]
  );

  const renderTableContent = () => {
    if (isLoadingEvictions) {
      return (
        <div className="relative min-h-[240px]">
          <LoadingOverlay visible />
        </div>
      );
    }

    if (!visibleEvictions.length) {
      return (
        <div className="px-4 py-12 text-center text-sm text-gray-400">
          {debouncedQuery
            ? `No evictions matching "${debouncedQuery}".`
            : "No evictions found."}
        </div>
      );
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
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="mb-0.5 text-lg font-semibold text-gray-900 sm:text-xl">
              Evictions
            </h1>
            <p className="text-sm text-gray-500">
              Manage lease defaults and eviction proceedings
            </p>
          </div>

          <button
            onClick={handleRegisterDefault}
            className="rounded-lg bg-[#2D8EEF] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors sm:w-auto"
          >
            + Add Eviction
          </button>
        </div>

        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by title, address, status…"
          className="mb-4 max-w-sm"
        />

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <div className="min-w-[980px] lg:min-w-0">
              {renderTableHeader()}
              {renderTableContent()}
            </div>
          </div>

          <div className="relative z-20 overflow-visible border-t border-gray-200 bg-white px-4 py-3 sm:px-6">
            <Pagination
              meta={meta}
              limit={limit}
              pageSizeOptions={controls.pageSizeOptions}
              onPageChange={controls.setPage}
              onLimitChange={controls.setLimit}
            />
          </div>
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        itemType="eviction"
        isDeleting={isDeletingEviction}
      />
    </DashboardLayout>
  );
};

export default EvictionsListPage;

// /* pages/dashboard/pages/eviction/index.tsx
//  * ─────────────────────────────────────────────────────────────────────────────
//  * Evictions list — refactored to use useTableControls + TableControls UI.
//  * ─────────────────────────────────────────────────────────────────────────────
//  */

// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useEffect, useCallback } from "react";
// import { useRouter } from "next/router";
// import { DashboardLayout } from "@/components/layouts";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { getEvictionsAsync, deleteEvictionAsync } from "@/services/evicton/asyncthunk";
// import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
// import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import { Eviction } from "@/types/eviction";
// import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
// import { FEATURE_IDS } from "@/constants/featureIds";
// import { useTableControls } from "@/hooks/useTableControls";
// import { Pagination, SearchBar, SortIcon } from "@/components/pagination/TableControls";

// // ─── Constants ─────────────────────────────────────────────────────────────────

// const STATUS_STEP_MAP: Record<string, number> = {
//   eligibility: 2,
//   vacate: 3,
//   timer: 4,
//   petition: 5,
//   "hearing-timer": 7,
//   service: 6,
//   "hearing-judgment": 8,
//   "post-judgment": 9,
// };

// // ─── Helpers ───────────────────────────────────────────────────────────────────

// const getEvictionId = (eviction: Eviction): string =>
//   String(eviction?.eviction_id || (eviction as any)?._id || (eviction as any)?.id || "");

// const formatDate = (dateString?: string): string => {
//   if (!dateString) return "—";
//   const date = new Date(dateString);
//   return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
// };

// const calculateCureDeadline = (eviction: Eviction): string => {
//   if (!(eviction as any)?.days_counter || !(eviction as any)?.days) return "—";
//   const baseDate = new Date((eviction as any).days_counter);
//   if (Number.isNaN(baseDate.getTime())) return "—";
//   const deadlineDate = new Date(baseDate);
//   deadlineDate.setDate(deadlineDate.getDate() + Number((eviction as any).days));
//   return deadlineDate.toLocaleDateString("en-GB");
// };

// const getNextStep = (status?: string): number => {
//   const normalizedStatus = (status || "").trim().toLowerCase();
//   console.log("normalized", normalizedStatus)
//   return STATUS_STEP_MAP[normalizedStatus];
// };

// const EvictionsListPage: React.FC = () => {
//   const router = useRouter();
//   const dispatch = useAppDispatch();

//   const evictions = useAppSelector((state) => state.eviction.evictions) || [];
//   const pagination = useAppSelector((state) => state.eviction.pagination);
//   const isLoadingEvictions = useAppSelector((state) => state.eviction.loading.getEvictions);
//   const isDeletingEviction = useAppSelector((state) => state.eviction.loading.deleteEviction);

//   // ── Delete modal state ──────────────────────────────────────────────────────
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
//   const [evictionToDelete, setEvictionToDelete] = React.useState<string | null>(null);

//   // ── Feature gate ───────────────────────────────────────────────────────────
//   const gate = useFeatureGate(FEATURE_IDS.EVICTION, {
//     title: "Eviction is a paid feature",
//     redirectTo: "/dashboard/pages/billings",
//   });

//   // ── Table controls (pagination + search + sort) ────────────────────────────
//   const controls = useTableControls({
//     initialPage: 1,
//     initialLimit: 10,
//     pageSizeOptions: [10, 20, 50],
//   });

//   const { page, limit, searchQuery, setSearchQuery, debouncedQuery, sort, toggleSort, buildMeta } =
//     controls;

//   // Reset to page 1 whenever search changes so you never land on an empty page
//   useEffect(() => {
//     controls.setPage(1);
//   }, [debouncedQuery]);

//   // ── Fetch on page/limit change (search is client-side only) ───────────────
//   useEffect(() => {
//     dispatch(
//       getEvictionsAsync({
//         page,
//         limit,
//       } as any)
//     );
//   }, [dispatch, page, limit]);

//   // ── Server vs client pagination logic ─────────────────────────────────────
//   const apiTotal = pagination?.total_items;
//   const hasServerPagination =
//     typeof apiTotal === "number" && apiTotal > 0 && evictions.length <= limit && apiTotal > evictions.length;

//   /**
//    * Client-side filtered list.
//    * If the API paginates server-side we skip filtering here (search would need
//    * to be sent as a query param instead — wire that up when the API supports it).
//    */
//   const filteredEvictions = React.useMemo(() => {
//     if (!Array.isArray(evictions)) return [];
//     // Always filter the locally-held data (current page from Redux).
//     // hasServerPagination only controls pagination slicing — never skip filtering.
//     if (!debouncedQuery) return evictions;

//     const q = debouncedQuery.toLowerCase();
//     return evictions.filter((ev) => {
//       const fields = [
//         (ev as any)?.title,
//         (ev as any)?.property_address,
//         (ev as any)?.leaseData?.property_address,
//         (ev as any)?.reason_for_eviction,
//         (ev as any)?.status,
//       ];
//       return fields.some((f) => String(f ?? "").toLowerCase().includes(q));
//     });
//   }, [evictions, debouncedQuery]);

//   const visibleEvictions = React.useMemo(() => {
//     if (hasServerPagination) return filteredEvictions;
//     const start = (page - 1) * limit;
//     return filteredEvictions.slice(start, start + limit);
//   }, [filteredEvictions, hasServerPagination, page, limit]);

//   const totalItems = hasServerPagination
//     ? (pagination?.total_items ?? 0)
//     : filteredEvictions.length;

//   const totalPages = hasServerPagination
//     ? (pagination?.total_pages ?? 1)
//     : Math.max(1, Math.ceil(totalItems / limit));

//   const meta = buildMeta(totalItems, totalPages);

//   // ── Navigation ─────────────────────────────────────────────────────────────
//   const navigateToEviction = useCallback(
//     (eviction: Eviction) => {
//       const id = getEvictionId(eviction);
//       if (!id) return;
//       const status = ((eviction as any)?.status || "").trim().toLowerCase();
//       if (status === "cured") {
//         router.push(`/dashboard/pages/eviction/cure/${id}`);
//         return;
//       }
//       router.push(`/dashboard/pages/eviction/${id}?step=${getNextStep((eviction as any)?.status)}`);
//     },
//     [router]
//   );

//   const handleRegisterDefault = useCallback(() => {
//     if (!gate.requireAccess()) return;
//     router.push(`/dashboard/pages/eviction/eviction?step=1&new=1`);
//   }, [router, gate]);

//   // ── Delete handlers ────────────────────────────────────────────────────────
//   const openDeleteModal = useCallback((id: string) => {
//     if (!id) return;
//     setEvictionToDelete(id);
//     setIsDeleteModalOpen(true);
//   }, []);

//   const closeDeleteModal = useCallback(() => {
//     setIsDeleteModalOpen(false);
//     setEvictionToDelete(null);
//   }, []);

//   const handleDeleteConfirm = useCallback(async () => {
//     if (!evictionToDelete) return;
//     const result = await dispatch(deleteEvictionAsync(evictionToDelete));
//     if (deleteEvictionAsync.fulfilled.match(result)) {
//       closeDeleteModal();
//       controls.setPage(1);
//       dispatch(getEvictionsAsync({ page: 1, limit } as any));
//     }
//   }, [evictionToDelete, dispatch, closeDeleteModal, limit, controls]);

//   // ── Table header with sortable columns ────────────────────────────────────
//   const SortableHeader = ({
//     field,
//     label,
//     className = "",
//   }: {
//     field: string;
//     label: string;
//     className?: string;
//   }) => (
//     <button
//       type="button"
//       onClick={() => toggleSort(field)}
//       className={`flex items-center gap-0.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hover:text-gray-700 transition-colors ${className}`}
//     >
//       {label}
//       <SortIcon field={field} sort={sort} />
//     </button>
//   );

//   const renderTableHeader = () => (
//     <div className="hidden lg:grid grid-cols-10 gap-2 px-6 py-3 border-b border-gray-200 bg-gray-50/70">
//       <div className="col-span-3">
//         <SortableHeader field="title" label="Title" />
//       </div>
//       <div className="col-span-2">
//         <SortableHeader field="reason_for_eviction" label="Base Lease" />
//       </div>
//       <div className="col-span-2">
//         <SortableHeader field="status" label="Status" />
//       </div>
//       <div className="col-span-1">
//         <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
//           Cure Deadline
//         </span>
//       </div>
//       <div className="col-span-1">
//         <SortableHeader field="updated_at" label="Updated" />
//       </div>
//       <div className="col-span-1" />
//     </div>
//   );

//   const renderMobileCard = useCallback(
//     (eviction: Eviction) => {
//       const id = getEvictionId(eviction);
//       const step = getNextStep((eviction as any)?.status);
//       return (
//         <div
//           key={id}
//           className="border-b border-gray-100 p-4 hover:bg-gray-50 cursor-pointer lg:hidden transition-colors"
//           onClick={() => navigateToEviction(eviction)}
//         >
//           <div className="flex items-start justify-between mb-3">
//             <div className="flex-1 min-w-0">
//               <h3 className="text-sm font-medium text-gray-900 truncate">
//                 {(eviction as any)?.title || "—"}
//               </h3>
//               <p className="text-xs text-gray-500 mt-0.5">
//                 {(eviction as any)?.property_address ||
//                   (eviction as any)?.leaseData?.property_address ||
//                   "—"}
//               </p>
//             </div>
//             <div onClick={(e) => e.stopPropagation()} className="ml-2 shrink-0">
//               <ActionsDropdown onDelete={() => openDeleteModal(id)} showEdit={false} />
//             </div>
//           </div>
//           <div className="grid grid-cols-2 gap-3 text-xs">
//             <div>
//               <span className="text-gray-500 block">Base Lease</span>
//               <span className="text-gray-900 mt-0.5 block">
//                 {(eviction as any)?.reason_for_eviction || "—"}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500 block">Status</span>
//               <span className="text-gray-900 mt-0.5 block">
//                 {(eviction as any)?.status
//                   ? `${(eviction as any).status} (Step ${step})`
//                   : "—"}
//               </span>
//             </div>
//             <div>
//               <span className="text-gray-500 block">Cure Deadline</span>
//               <span className="text-gray-900 mt-0.5 block">{calculateCureDeadline(eviction)}</span>
//             </div>
//             <div>
//               <span className="text-gray-500 block">Updated</span>
//               <span className="text-gray-900 mt-0.5 block">
//                 {formatDate((eviction as any)?.updated_at)}
//               </span>
//             </div>
//           </div>
//         </div>
//       );
//     },
//     [navigateToEviction, openDeleteModal]
//   );

//   const renderDesktopRow = useCallback(
//     (eviction: Eviction) => {
//       const id = getEvictionId(eviction);
//       const step = getNextStep((eviction as any)?.status);
//       console.log("Step", step)
//       return (
//         <div
//           key={id}
//           className="hidden lg:grid grid-cols-10 gap-2 px-6 py-4 border-b border-gray-100 hover:bg-blue-50/30 cursor-pointer transition-colors"
//           onClick={() => navigateToEviction(eviction)}
//         >
//           <div className="col-span-3">
//             <div className="text-sm font-medium text-gray-900">
//               {(eviction as any)?.title || "—"}
//             </div>
//             <div className="text-xs text-gray-400 mt-0.5">
//               {(eviction as any)?.property_address ||
//                 (eviction as any)?.leaseData?.property_address ||
//                 "—"}
//             </div>
//           </div>
//           <div className="col-span-2 text-sm text-gray-600 self-center">
//             {(eviction as any)?.reason_for_eviction || "—"}
//           </div>
//           <div className="col-span-2 text-sm text-gray-600 self-center">
//             {(eviction as any)?.status ? (
//               <>
//                 {(eviction as any).status}{" "}
//                 <span className="text-xs text-gray-400">(Step {step})</span>
//               </>
//             ) : (
//               "—"
//             )}
//           </div>
//           <div className="col-span-1 text-sm text-gray-600 self-center">
//             {calculateCureDeadline(eviction)}
//           </div>
//           <div className="col-span-1 text-sm text-gray-600 self-center">
//             {formatDate((eviction as any)?.updated_at)}
//           </div>
//           <div className="col-span-1 flex justify-end items-center">
//             <div onClick={(e) => e.stopPropagation()}>
//               <ActionsDropdown onDelete={() => openDeleteModal(id)} showEdit={false} />
//             </div>
//           </div>
//         </div>
//       );
//     },
//     [navigateToEviction, openDeleteModal]
//   );

//   const renderTableContent = () => {
//     if (isLoadingEvictions) return <LoadingOverlay visible />;
//     if (!visibleEvictions.length) {
//       return (
//         <div className="px-4 py-12 text-sm text-center text-gray-400">
//           {debouncedQuery ? `No evictions matching "${debouncedQuery}".` : "No evictions found."}
//         </div>
//       );
//     }
//     return visibleEvictions.map((eviction) => (
//       <React.Fragment key={getEvictionId(eviction)}>
//         {renderMobileCard(eviction)}
//         {renderDesktopRow(eviction)}
//       </React.Fragment>
//     ));
//   };

//   // ── Render ────────────────────────────────────────────────────────────────
//   return (
//     <DashboardLayout>
//       <div className="p-4 sm:p-6 lg:p-8">
//         {/* Page header */}
//         <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
//           <div>
//             <h1 className="text-lg sm:text-xl font-semibold text-gray-900 mb-0.5">Evictions</h1>
//             <p className="text-sm text-gray-500">Manage lease defaults and eviction proceedings</p>
//           </div>
//           <button
//             onClick={handleRegisterDefault}
//             className="sm:w-auto px-4 py-2 bg-[#2D8EEF] text-white rounded-lg  text-sm font-medium transition-colors shadow-sm"
//           >
//             + Add Eviction
//           </button>
//         </div>

//         {/* Search bar */}
//         <SearchBar
//           value={searchQuery}
//           onChange={setSearchQuery}
//           placeholder="Search by title, address, status…"
//           className="mb-4 max-w-sm"
//         />

//         {/* Table */}
//         <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
//           {renderTableHeader()}
//           {renderTableContent()}
//         </div>

//         {/* Pagination */}
//         <Pagination
//           meta={meta}
//           limit={limit}
//           pageSizeOptions={controls.pageSizeOptions}
//           onPageChange={controls.setPage}
//           onLimitChange={controls.setLimit}
//         />
//       </div>

//       <DeleteConfirmationModal
//         isOpen={isDeleteModalOpen}
//         onConfirm={handleDeleteConfirm}
//         onCancel={closeDeleteModal}
//         itemType="eviction"
//         isDeleting={isDeletingEviction}
//       />
//     </DashboardLayout>
//   );
// };

// export default EvictionsListPage;
