/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { FileText, TrendingUp, CheckCircle, Search } from "lucide-react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { AmendmentRow, AmendmentStatusFilter, toApiStatus } from "@/services/ammendment/endpoint";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAmendmentsAsync, deleteAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { CreateAmendmentModal } from "../../../../components/modals/ammendmentModal.tsx/createAmendment";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";
import { AmendmentTableSkeleton } from "@/components/loaders/sekeletonTable";


type AmendmentStatus = AmendmentRow["status"];
type AmendmentFormValues = Record<string, unknown>;

const STATUS_OPTIONS: AmendmentStatusFilter[] = ["All", "Draft", "Review", "Signature", "Executed"];

const statusColorMap: Partial<Record<AmendmentStatus, string>> = {
  Draft: "bg-gray-100 text-gray-800",
  "In Review": "bg-blue-100 text-blue-800",
  Signature: "bg-purple-100 text-purple-800",
  Executed: "bg-green-100 text-green-800",
};

const statusRouteMap: Partial<Record<AmendmentStatus, (id: string) => string>> = {
  Draft: (id) => `/dashboard/pages/ammendments/${id}`,
  "In Review": (id) => `/dashboard/pages/ammendments/${id}`,
  Signature: (id) => `/dashboard/pages/ammendments/review/${id}`,
  Executed: (id) => `/dashboard/pages/ammendments/execute/${id}`,
};

const getStatusColor = (status: AmendmentStatus) => statusColorMap[status] ?? "bg-gray-100 text-gray-800";
const getRouteForStatus = (id: string, status: AmendmentStatus) =>
  statusRouteMap[status]?.(id) ?? `/dashboard/pages/ammendments/${id}`;

const asNum = (v: any, fallback: number) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const LeaseAmendmentsApp: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const gate = useFeatureGate(FEATURE_IDS.ASSIGNMENT, {
    title: "Amendments is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedAmendmentId, setSelectedAmendmentId] = useState<string | null>(null);

  // ✅ Pagination + Status filter state (synced from query on first ready)
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState<AmendmentStatusFilter>("All");

  const { rows, pagination, deleteLoading, rowsLoading } = useAppSelector((state) => state.ammendment);
  const amendments = rows ?? [];

  // Init from URL query (once router is ready)
  useEffect(() => {
    if (!router.isReady) return;

    const qPage = asNum(router.query.page, 1);
    const qLimit = asNum(router.query.limit, 10);
    const qStatusRaw = (Array.isArray(router.query.status) ? router.query.status[0] : router.query.status) as
      | AmendmentStatusFilter
      | undefined;

    const qStatus: AmendmentStatusFilter =
      qStatusRaw && STATUS_OPTIONS.includes(qStatusRaw) ? qStatusRaw : "All";

    setPage(qPage);
    setLimit(qLimit);
    setStatus(qStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  const pushQuery = useCallback(
    (next: { page: number; limit: number; status: AmendmentStatusFilter }) => {
      const query: Record<string, any> = {
        ...router.query,
        page: next.page,
        limit: next.limit,
      };

      if (next.status && next.status !== "All") query.status = next.status;
      else delete query.status;

      router.push({ pathname: router.pathname, query }, undefined, { shallow: true });
    },
    [router]
  );

  // Fetch when paging/filter changes and gate allows
  useEffect(() => {
    if (!router.isReady || !gate.ready || !gate.allowed) return;

    const apiStatus = toApiStatus(status);
    dispatch(
      getAmendmentsAsync({
        page,
        limit,
        status: apiStatus,
      })
    );
  }, [dispatch, router.isReady, gate.ready, gate.allowed, page, limit, status]);

  const handleSubmit = (values: AmendmentFormValues) => {
    console.log("Amendment submitted:", values);
  };

  const handleRowClick = useCallback(
    (amendment: any) => {
      const route = getRouteForStatus(amendment._id, amendment.status);
      router.push(route);
    },
    [router]
  );

  const handleDeleteClick = useCallback((amendmentId: string) => {
    setSelectedAmendmentId(amendmentId);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedAmendmentId) return;
    await dispatch(deleteAmendmentAsync(selectedAmendmentId) as any);

    // after delete: refetch current page
    dispatch(
      getAmendmentsAsync({
        page,
        limit,
        status: toApiStatus(status),
      })
    );

    setDeleteModalOpen(false);
    setSelectedAmendmentId(null);
  }, [selectedAmendmentId, dispatch, page, limit, status]);

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setSelectedAmendmentId(null);
  };

  // NOTE: search is client-side on current page results
  const filteredAmendments = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return amendments;

    return amendments.filter((amendment: any) => {
      const idMatch = amendment?._id?.toString().toLowerCase().includes(term);
      const titleMatch = amendment?.title?.toString().toLowerCase().includes(term);
      const propertyMatch = amendment?.property?.toString().toLowerCase().includes(term);
      return idMatch || titleMatch || propertyMatch;
    });
  }, [amendments, searchTerm]);

  const totalAmendments = pagination?.total_items ?? 0;
  const executedCount = 0; 
  const inProgressCount = 0;

  const handleAmendmentSuccess = () => {
    if (!gate.requireAccess()) return;
    dispatch(getAmendmentsAsync({ page, limit, status: toApiStatus(status) }));
  };

  const openCreateModal = () => {
    if (!gate.requireAccess()) return;
    setIsModalOpen(true);
  };

  const totalPages = pagination?.total_pages ?? 1;
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const showingFrom = totalAmendments === 0 ? 0 : (page - 1) * limit + 1;
  const showingTo = Math.min(page * limit, totalAmendments);

  const onChangeStatus = (v: AmendmentStatusFilter) => {
    setStatus(v);
    setPage(1);
    pushQuery({ page: 1, limit, status: v });
  };

  const onChangeLimit = (v: number) => {
    setLimit(v);
    setPage(1);
    pushQuery({ page: 1, limit: v, status });
  };

  const goToPage = (p: number) => {
    const next = Math.max(1, Math.min(totalPages, p));
    setPage(next);
    pushQuery({ page: next, limit, status });
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="w-full mx-auto">
          {/* header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Lease Amendments</h1>
            <p className="text-gray-600">Manage and track all lease amendments across your properties</p>
            {!gate.allowed ? (
              <p className="mt-2 text-xs text-amber-700">
                This module is a paid feature. Upgrade to access amendments.
              </p>
            ) : null}
          </div>

          {/* stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Total Amendments</span>
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold">{totalAmendments}</p>
            </div>

            {/* <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">In Progress</span>
                <TrendingUp className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold">{inProgressCount}</p>
            </div> */}

            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Executed</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{executedCount}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-gray-200">
              <div className="flex items-center justify-between mb-4 gap-2">
                {/* search */}
                <div className="flex-1 mr-0 md:mr-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by id, title, property..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* ✅ status filter */}
                <select
                  value={status}
                  onChange={(e) => onChangeStatus(e.target.value as AmendmentStatusFilter)}
                  className="border border-gray-300 rounded-lg px-4 py-2"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                {/* ✅ limit */}
                <select
                  value={limit}
                  onChange={(e) => onChangeLimit(Number(e.target.value))}
                  className="border border-gray-300 rounded-lg px-4 py-2"
                >
                  {[10, 20, 50].map((n) => (
                    <option key={n} value={n}>
                      {n} / page
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Recent Amendments</h2>
                  <p className="text-sm text-gray-600">
                    Showing {showingFrom}-{showingTo} of {totalAmendments}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={openCreateModal}
                    className="px-4 py-2 bg-[#2D8EEF] text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    type="button"
                  >
                    <span className="text-lg">+</span>
                    New Amendment
                  </button>
                </div>
              </div>
            </div>

            {/* table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Amendment ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Effective Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {rowsLoading ? (
                    <AmendmentTableSkeleton />
                  ) : filteredAmendments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                        No amendments found.
                      </td>
                    </tr>
                  ) : (
                    filteredAmendments.map((amendment: any) => (
                      <tr
                        key={amendment._id}
                        onClick={() => handleRowClick(amendment)}
                        className="hover:bg-gray-50 cursor-pointer"
                      >
                        <td className="px-6 py-4 text-sm">{amendment._id}</td>
                        <td className="px-6 py-4 text-sm">{amendment.title}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              amendment.status
                            )}`}
                          >
                            {amendment.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {amendment.amendment_details?.effective_date
                            ? new Date(amendment.amendment_details.effective_date).toLocaleDateString()
                            : "-"}
                        </td>
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <ActionsDropdown onDelete={() => handleDeleteClick(amendment._id)} showEdit={false} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* ✅ Pagination Controls */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => goToPage(page - 1)}
                className={`px-3 py-2 rounded-lg border ${canPrev ? "bg-white hover:bg-gray-50" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
              >
                Prev
              </button>

              <div className="text-sm text-gray-600">
                Page <span className="font-semibold">{page}</span> of{" "}
                <span className="font-semibold">{totalPages}</span>
              </div>

              <button
                type="button"
                disabled={!canNext}
                onClick={() => goToPage(page + 1)}
                className={`px-3 py-2 rounded-lg border ${canNext ? "bg-white hover:bg-gray-50" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <CreateAmendmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          onSuccess={handleAmendmentSuccess}
        />

        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          itemType="amendment"
          isDeleting={deleteLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default LeaseAmendmentsApp;
