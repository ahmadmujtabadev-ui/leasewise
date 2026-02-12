/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { deleteAssignmentAsync, getAssignmentsAsync } from "@/services/assignment/asyncThunk";
import { AssignmentRow, AssignmentStatus } from "@/types/assignments";
import { mapAssignmentsToRows } from "@/utils/mappers/assignments";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

const tone: Record<AssignmentStatus, string> = {
  Draft: "bg-gray-50 text-gray-700 border border-gray-200 rounded-md",
  "In Internal Review": "bg-[#3B82F626] text-blue-700 border border-blue-200 rounded-md",
  "Signature Pending": "bg-amber-50 text-amber-700 border border-amber-200 rounded-md",
  Executed: "bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md",
  Rejected: "bg-rose-50 text-rose-700 border border-rose-200 rounded-md",
};

const StatusPill = ({ status }: { status: AssignmentStatus }) => (
  <span className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-medium ${tone[status]}`}>
    {status}
  </span>
);

const FILTER_ALL = "All Status";
const DEFAULT_LIMIT = 10;

const useDebouncedValue = <T,>(value: T, delay = 350) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
};

const assignmentRouteMap: Partial<Record<AssignmentStatus, (id: string) => string>> = {
  Draft: (id) => `/dashboard/pages/assignments/draft/${id}`,
  "In Internal Review": (id) => `/dashboard/pages/assignments/review/${id}`,
  "Signature Pending": (id) => `/dashboard/pages/assignments/signature/${id}`,
  Executed: (id) => `/dashboard/pages/assignments/execute/${id}`,
  Rejected: (id) => `/dashboard/pages/assignments/draft/${id}`,
};

const getRouteForStatus = (id: string, status: AssignmentStatus) => {
  return assignmentRouteMap[status]?.(id) ?? `/dashboard/pages/assignments/startstep/${id}`;
};

const AssignmentsIndexPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { list, pagination, listLoading, deleteLoading } = useAppSelector((state: any) => state.assignment);

  const gate = useFeatureGate(FEATURE_IDS.ASSIGNMENT, {
    title: "Assignment is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  // kept same states (even if UI not present yet)
  const [selectedStatus, setSelectedStatus] = useState<(AssignmentStatus | typeof FILTER_ALL)>(FILTER_ALL);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 350);
  const [range, setRange] = useState<"Last 7 days" | "Last 30 days" | "Last 90 days">("Last 30 days");

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(DEFAULT_LIMIT);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);

  // keep your console pattern
  console.log(setSearchQuery, setSelectedStatus, setRange);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, selectedStatus, range, limit]);

  useEffect(() => {
    dispatch(
      getAssignmentsAsync({
        page,
        limit,
        // keeping your current fetch behavior (no status/q applied here like before)
      }) as any
    );
  }, [dispatch, page, limit, selectedStatus, debouncedQuery, range]);

  const rows = useMemo<AssignmentRow[]>(() => {
    return mapAssignmentsToRows(Array.isArray(list) ? list : []);
  }, [list]);

  const currentPage = pagination?.current_page ?? page;
  const perPage = pagination?.limit ?? limit;
  const totalPages = pagination?.total_pages ?? 1;
  const totalItems = pagination?.total_items ?? 0;

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, totalItems);

  // ✅ row click now routes by status (slug-based)
  const handleRowClick = (row: AssignmentRow) => {
    router.push(getRouteForStatus(row.id, row.status));
  };

  const openDeleteModal = (id: string) => {
    setSelectedAssignmentId(id);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setSelectedAssignmentId(null);
  };

  const refetch = useCallback(
    (nextPage?: number) => {
      dispatch(
        getAssignmentsAsync({
          page: nextPage ?? page,
          limit,
          status: selectedStatus === FILTER_ALL ? undefined : selectedStatus,
          q: debouncedQuery || undefined,
        }) as any
      );
    },
    [dispatch, page, limit, selectedStatus, debouncedQuery]
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedAssignmentId) return;

    const result = await dispatch(deleteAssignmentAsync(selectedAssignmentId) as any);

    if ((result as any)?.type?.includes("fulfilled")) {
      closeDeleteModal();

      const remainingAfterDelete = Math.max(0, totalItems - 1);
      const newTotalPages = Math.max(1, Math.ceil(remainingAfterDelete / limit));
      const safePage = Math.min(page, newTotalPages);

      setPage(safePage);
      refetch(safePage);
    }
  }, [dispatch, selectedAssignmentId, totalItems, limit, page, refetch]);

  return (
    <DashboardLayout>
      <div className="w-full border border-gray-300 bg-white p-5 mx-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-semibold leading-7 text-gray-900">Assignments</h2>
            <p className="mt-1 text-[13px] text-gray-600">
              Track tenant assignments, landlord consents, and executed agreements end-to-end.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!gate.requireAccess()) return;
                router.push(`/dashboard/pages/assignments/startstep`);
              }}
              className="h-10 px-3 rounded-md bg-[#2D8EEF] text-white text-[14px] hover:bg-blue-700"
            >
              <span className="mr-1">+</span> New Assignment
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-white p-4">
          <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
            <table className="min-w-full text-[14px]">
              <thead>
                <tr className="bg-[#E2E8F0] text-[#64748B]">
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Base lease</th>
                  <th className="px-4 py-3 text-left font-medium">Assignee</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Updated</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {listLoading && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      <LoadingOverlay visible />
                    </td>
                  </tr>
                )}

                {!listLoading && rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      No assignments found.
                    </td>
                  </tr>
                )}

                {!listLoading &&
                  rows.map((r) => (
                    <tr
                      key={r.id}
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleRowClick(r)}
                    >
                      <td className="px-4 py-4 align-middle">
                        <div className="text-[#09090B] font-medium text-[12px] leading-[20px]">
                          {r.title}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <div className="text-[#09090B] font-medium text-[12px] leading-[20px]">
                          {r.baseLeaseTitle}
                        </div>
                        <div className="text-[12px] leading-[20px] text-[#09090B]">
                          {r.baseLeaseSub}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <div className="text-[#09090B] font-medium text-[12px] leading-[20px]">
                          {r.assigneeName}
                        </div>
                        <div className="text-[12px] leading-[20px] text-[#09090B]">
                          {r.assigneeEmail}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <StatusPill status={r.status} />
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <div className="text-[#09090B] font-medium text-[12px] leading-[20px]">
                          {formatDate(r.updatedAt)}
                        </div>
                      </td>

                      <td className="px-3 py-4 align-middle" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <ActionsDropdown onDelete={() => openDeleteModal(r.id)} showEdit={false} />
                        </div>
                      </td>
                    </tr>
                  ))}
                {!listLoading &&
                  rows.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleRowClick(r)}
                    >
                      <td className="px-4 py-4">
                        <div className="text-[#09090B]">{r.title}</div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="text-[#09090B]">{r.baseLeaseTitle}</div>
                        <div className="text-[12px] text-[#09090B]">{r.baseLeaseSub}</div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="text-[#09090B] ">{r.assigneeName}</div>
                        <div className="text-[12px] text-[#09090B]">{r.assigneeEmail}</div>
                      </td>

                      <td className="px-4 py-4 inline-flex items-center px-3 py-1 text-[12px] font-medium leading-[20px]">
                        <StatusPill status={r.status} />
                      </td>

                      <td className="px-4 py-4 text-[#09090B]">{formatDate(r.updatedAt)}</td>

                      <td className="px-3 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end">
                          <ActionsDropdown onDelete={() => openDeleteModal(r.id)} showEdit={false} />
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-[13px] text-gray-600">
              Showing <span className="font-medium text-gray-900">{startItem}</span>–
              <span className="font-medium text-gray-900">{endItem}</span> of{" "}
              <span className="font-medium text-gray-900">{totalItems}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canPrev || listLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>

              <div className="text-sm text-gray-700">
                Page <span className="font-medium">{currentPage}</span> /{" "}
                <span className="font-medium">{totalPages}</span>
              </div>

              <button
                type="button"
                disabled={!canNext || listLoading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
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
        </div>

        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={closeDeleteModal}
          itemType="assignment"
          isDeleting={deleteLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsIndexPage;
