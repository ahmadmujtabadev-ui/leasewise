/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  Trash2,
  Search,
  X,
  FileText,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { DeleteLoiModal } from "@/components/modals/LOIModals.tsx/loiDeleteModel";
import Toast from "@/components/Toast";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getallUserLeasesAsync, deleteLeaseAsync } from "@/services/lease/asyncThunk";
import { selectLease } from "@/redux/slices/leaseSlice";
import { useRowActionMenu } from "@/hooks/useRowActionMenu";
import type { MenuAction } from "@/types/row_actions";
import { RowActionMenu } from "@/components/rowAction/RowActionMenu";
import { RowActionButton } from "@/components/rowAction/RowActionButton";
import { getStatusPill } from "@/utils/globalStatusPill";

// ─── Types ───────────────────────────────────────────────────────────────────

type SortBy = "lease_title" | "submit_status" | "updatedAt";
type SortDir = "asc" | "desc";
type LeaseRow = any;

const DEFAULT_LIMIT = 10;
const LIMIT_OPTIONS = [10, 20, 50];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getId(row: LeaseRow): string {
  return row?._id ?? row?.lease_id ?? row?.id ?? "";
}

function getSubmitStatus(row: LeaseRow): string {
  return row?.submit_status ?? row?.status ?? "—";
}

function getTitle(row: LeaseRow): string {
  return row?.BASIC_INFORMATION?.lease_title ?? row?.BASIC_INFORMATION?.title ?? "";
}

function truncateWords(text?: string, limit = 8): string {
  if (!text) return "—";
  const words = String(text).trim().split(/\s+/);
  return words.length > limit ? words.slice(0, limit).join(" ") + "…" : String(text);
}

function matchesSearch(row: LeaseRow, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const title = getTitle(row).toLowerCase();
  const status = getSubmitStatus(row).toLowerCase();
  return title.includes(q) || status.includes(q);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const SortIcon: React.FC<{ active: boolean; dir: SortDir }> = ({ active, dir }) => {
  if (!active) return <ArrowUpDown className="w-3.5 h-3.5 text-gray-300" />;
  return dir === "asc"
    ? <ArrowUp className="w-3.5 h-3.5 text-blue-500" />
    : <ArrowDown className="w-3.5 h-3.5 text-blue-500" />;
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();

  const styles: Record<string, string> = {
    submitted: "bg-green-50  text-green-700  ring-green-200",
    approved: "bg-blue-50   text-blue-700   ring-blue-200",
    pending: "bg-amber-50  text-amber-700  ring-amber-200",
    rejected: "bg-red-50    text-red-700    ring-red-200",
    draft: "bg-gray-50   text-gray-600   ring-gray-200",
  };

  const matched = Object.keys(styles).find((k) => s.includes(k));
  const cls = matched ? styles[matched] : "bg-gray-50 text-gray-600 ring-gray-200";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${cls}`}>
      {status}
    </span>
  );
};

const EmptyState: React.FC<{ hasFilter: boolean }> = ({ hasFilter }) => (
  <tr>
    <td colSpan={3} className="px-6 py-16 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
          <FileText className="w-6 h-6 text-gray-400" />
        </div>
        <p className="text-sm font-medium text-gray-700">
          {hasFilter ? "No leases match your search" : "No leases found"}
        </p>
        <p className="text-xs text-gray-400">
          {hasFilter ? "Try adjusting your search or filters." : "Leases you create will appear here."}
        </p>
      </div>
    </td>
  </tr>
);

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LeaseListPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { leaseList, isLoading } = useAppSelector(selectLease);
  const { menuState, toggleMenu, closeMenu } = useRowActionMenu();

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  // Server-side fetch state
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortBy>("updatedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  // Client-side search (instant, no debounce needed)
  const [searchQuery, setSearchQuery] = useState("");

  const lastKeyRef = useRef<string>("");

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchList = React.useCallback(() => {
    const payload = { page, limit, sortBy, sortDir };
    const key = JSON.stringify(payload);
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;
    dispatch(getallUserLeasesAsync(payload));
  }, [dispatch, page, limit, sortBy, sortDir]);

  useEffect(() => { fetchList(); }, [fetchList]);

  // ── Derived data ───────────────────────────────────────────────────────────

  const allRows: LeaseRow[] = useMemo(() => {
    const d: any = leaseList?.data ?? leaseList;
    if (Array.isArray(d?.leases)) return d.leases;
    if (Array.isArray(d?.rows)) return d.rows;
    if (Array.isArray(d?.data)) return d.data;
    if (Array.isArray(d?.data?.leases)) return d.data.leases;
    return [];
  }, [leaseList]);

  // Apply client-side search filter
  const rows: LeaseRow[] = useMemo(
    () => allRows.filter((row) => matchesSearch(row, searchQuery)),
    [allRows, searchQuery]
  );

  const meta = useMemo(() => {
    const d: any = leaseList?.data ?? leaseList;
    const pagination = d?.pagination ?? d?.meta ?? d?.data?.pagination ?? d?.data?.meta ?? {};
    const total = Number(pagination?.total_items ?? pagination?.total ?? d?.total ?? 0) || 0;
    return {
      total,
      apiPage: Number(pagination?.page ?? d?.page ?? page) || page,
      apiLimit: Number(pagination?.limit ?? d?.limit ?? limit) || limit,
    };
  }, [leaseList, page, limit]);

  const totalItems = meta.total || allRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // ── Sorting ────────────────────────────────────────────────────────────────

  const handleSort = (key: SortBy) => {
    if (key === sortBy) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(key); setSortDir("asc"); }
    setPage(1);
  };

  // ── Actions ────────────────────────────────────────────────────────────────

  const openDetail = (id: string) => {
    if (!id) return;
    router.push(`/dashboard/pages/lease/view/${encodeURIComponent(id)}`);
  };

  const openDelete = (id: string) => {
    if (!id) return;
    setDeleteModal({ open: true, id });
  };

  const getRowActions = (row: LeaseRow): MenuAction[] => {
    const id = getId(row);
    return [
      { label: "View", icon: Eye, onClick: () => openDetail(String(id)), show: !!id },
      { label: "Delete", icon: Trash2, onClick: () => openDelete(String(id)), variant: "danger", show: !!id },
    ];
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await dispatch(deleteLeaseAsync(deleteModal.id)).unwrap();
      Toast.fire({ icon: "success", title: "Lease deleted successfully" });
      lastKeyRef.current = "";
      fetchList();
    } catch (err: unknown) {
      const msg =
        typeof err === "string" ? err
          : err instanceof Error ? err.message
            : "Failed to delete lease";
      Toast.fire({ icon: "error", title: msg });
    } finally {
      setDeleteModal({ open: false, id: null });
      closeMenu();
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSortBy("updatedAt");
    setSortDir("desc");
    setLimit(DEFAULT_LIMIT);
    setPage(1);
  };

  const hasActiveFilters =
    searchQuery || sortBy !== "updatedAt" || sortDir !== "desc" || limit !== DEFAULT_LIMIT;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <DashboardLayout>
      {isLoading && <LoadingOverlay visible />}

      <div className="p-4 sm:p-6 w-full mx-auto space-y-5">

        {/* ── Page header ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Leases</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {isLoading ? "Loading…" : `${rows.length} lease${rows.length !== 1 ? "s" : ""}${searchQuery ? " found" : " total"}`}
            </p>
          </div>
        </div>

        {/* ── Toolbar ── */}
        <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Search — instant client-side */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title or status…"
                className="w-full pl-9 pr-9 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Rows per page */}
            <div className="flex items-center gap-2 shrink-0">
              <label className="text-xs text-gray-500 whitespace-nowrap hidden sm:block">
                Rows
              </label>
              <select
                value={limit}
                onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                {LIMIT_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n} / page</option>
                ))}
              </select>
            </div>

            {/* Reset */}
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* ── Table ── */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">

            {/* Header — desktop only */}
            <thead className="hidden lg:table-header-group bg-gray-50 border-b border-gray-100">
              <tr>
                <SortableHeader
                  label="Lease Title"
                  sortKey="lease_title"
                  active={sortBy === "lease_title"}
                  dir={sortDir}
                  onSort={handleSort}
                  className="w-1/2"
                />
                <SortableHeader
                  label="Submit Status"
                  sortKey="submit_status"
                  active={sortBy === "submit_status"}
                  dir={sortDir}
                  onSort={handleSort}
                />
                <SortableHeader
                  label="Last Updated"
                  sortKey="updatedAt"
                  active={sortBy === "updatedAt"}
                  dir={sortDir}
                  onSort={handleSort}
                />
                <th className="px-5 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {!isLoading && rows.length === 0 ? (
                <EmptyState hasFilter={!!searchQuery} />
              ) : (
                rows.map((row) => {
                  const id = String(getId(row));
                  const title = getTitle(row);
                  const submitStatus = getSubmitStatus(row);
                  const pill = getStatusPill(submitStatus)
                  const updatedAt = row?.updatedAt
                    ? new Date(row.updatedAt).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", year: "numeric",
                    })
                    : "—";

                  return (
                    <tr
                      key={id}
                      className="group hover:bg-blue-50/40 transition-colors duration-100"
                    >
                      {/* Title */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-blue-500" />
                          </div>
                          <span
                            className="font-medium text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
                            onClick={() => openDetail(id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => e.key === "Enter" && openDetail(id)}
                          >
                            {truncateWords(title, 8)}
                          </span>
                        </div>
                        {/* Mobile-only extra info */}
                        <div className="mt-1.5 flex items-center gap-2 lg:hidden">
                          <div className="mt-1 lg:mt-0">
                            <span className={pill.className}>{pill.label}</span>
                          </div>
                          <span className="text-xs text-gray-400">{updatedAt}</span>
                        </div>
                      </td>

                      {/* Submit Status — desktop */}
                      <td className="px-5 py-3.5 hidden lg:table-cell">
                        <div className="mt-1 lg:mt-0">
                          <span className={pill.className}>{pill.label}</span>
                        </div>                      </td>

                      {/* Updated At — desktop */}
                      <td className="px-5 py-3.5 hidden lg:table-cell text-gray-500 text-xs">
                        {updatedAt}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex justify-end">
                          <RowActionButton
                            rowId={id}
                            isMenuOpen={menuState.id === id}
                            onToggleMenu={(e) => toggleMenu(id, e)}
                          />

                          <RowActionMenu
                            open={menuState.id === id}
                            x={menuState.x}
                            y={menuState.y}
                            anchorRight={menuState.anchorRight} // ✅ add this
                            onClose={closeMenu}
                            actions={getRowActions(row)}
                            id={`row-actions-${id}`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* ── Pagination ── */}
          {!isLoading && rows.length > 0 && (
            <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <p className="text-xs text-gray-500">
                Page <span className="font-medium text-gray-700">{page}</span> of{" "}
                <span className="font-medium text-gray-700">{totalPages}</span>
                {searchQuery
                  ? <> · <span className="font-medium text-gray-700">{rows.length}</span> matching</>
                  : <> · <span className="font-medium text-gray-700">{totalItems}</span> total</>
                }
              </p>

              <div className="flex items-center gap-1">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-white hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-white hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ── Delete Modal ── */}
      <DeleteLoiModal
        isOpen={deleteModal.open}
        onCancel={() => { setDeleteModal({ open: false, id: null }); closeMenu(); }}
        onConfirm={handleDeleteConfirm}
        title="Delete this Lease?"
        message="This will permanently remove the Lease and cannot be undone."
      />
    </DashboardLayout>
  );
}

// ─── SortableHeader sub-component ────────────────────────────────────────────

interface SortableHeaderProps {
  label: string;
  sortKey: SortBy;
  active: boolean;
  dir: SortDir;
  onSort: (key: SortBy) => void;
  className?: string;
}

const SortableHeader: React.FC<SortableHeaderProps> = ({
  label, sortKey, active, dir, onSort, className = "",
}) => (
  <th
    className={`px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider cursor-pointer select-none hover:text-gray-700 transition-colors ${className}`}
    onClick={() => onSort(sortKey)}
  >
    <div className="inline-flex items-center gap-1.5">
      {label}
      <SortIcon active={active} dir={dir} />
    </div>
  </th>
);