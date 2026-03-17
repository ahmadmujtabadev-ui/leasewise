/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import Pill from "@/components/ui/Pill";
import Card from "@/components/ui/Card";
import type { UILeaseBrief } from "@/types/loi";
import { dateInRange, FilterSelect, getUpdatedMs } from "./helpers/leaseReviewHelpers";
import { getStatusPill } from "@/utils/globalStatusPill";

import { useAppDispatch } from "@/hooks/hooks";
import { getDashboardStatsAsync } from "@/services/dashboard/asyncThunk";
import { deleteLeaseAsync } from "@/services/lease/asyncThunk";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { DeleteLoiModal } from "@/components/modals/LOIModals.tsx/loiDeleteModel";

import { useRowActionMenu } from "@/hooks/useRowActionMenu";
import { RowActionButton } from "@/components/rowAction/RowActionButton";
import { RowActionMenu } from "@/components/rowAction/RowActionMenu";
import type { MenuAction } from "@/types/row_actions";
import { ViewIcon, DeleteIcon } from "lucide-react";

type Props = {
  leases: UILeaseBrief[];
  onRowClick: (leaseId: string) => void;
  isLoading?: boolean;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onFiltersChange?: (filters: { type?: string; date?: string; tag?: string }) => void;
};

const TypeTone: Record<UILeaseBrief["type"], "gray" | "blue" | "yellow" | "red"> = {
  Lease: "gray",
  LOI: "blue",
  Notice: "yellow",
  Termination: "red",
};

const pageSizeOptions = [10, 20, 50] as const;

function normStr(v: any) {
  return String(v ?? "").trim().toLowerCase();
}

export default function LeasesTable({
  leases,
  isLoading = false,
  page,
  limit,
  totalPages,
  total,
  onPageChange,
  onLimitChange,
  onRowClick,
  onFiltersChange,
}: Props) {
  const dispatch = useAppDispatch();

  const { menuState, toggleMenu, closeMenu } = useRowActionMenu();

  // ✅ Search (frontend only)
  const [search, setSearch] = React.useState("");

  const [typeFilter, setTypeFilter] = React.useState("__all");
  const [dateFilter, setDateFilter] = React.useState("__all");
  const [tagFilter, setTagFilter] = React.useState("__all");

  // ✅ Delete modal state
  const [deleteModal, setDeleteModal] = React.useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  const [deleting, setDeleting] = React.useState(false);

  const tagOptions = React.useMemo(() => {
    const s = new Set<string>();
    for (const l of leases) (l.tags ?? []).forEach((t) => s.add(t));
    return Array.from(s).sort();
  }, [leases]);

  const hasSearch = normStr(search).length > 0;

  const hasActiveFilters =
    hasSearch || typeFilter !== "__all" || dateFilter !== "__all" || tagFilter !== "__all";

  const [localPage, setLocalPage] = React.useState(page);
  const [localLimit, setLocalLimit] = React.useState(limit);

  React.useEffect(() => {
    if (!hasActiveFilters) {
      setLocalPage(page);
      setLocalLimit(limit);
    } else {
      setLocalPage(1);
    }
  }, [typeFilter, dateFilter, tagFilter, search, page, limit, hasActiveFilters]);

  const filtered = React.useMemo(() => {
    if (!hasActiveFilters) return leases;

    const q = normStr(search);

    return leases.filter((l) => {
      if (typeFilter !== "__all" && l.type !== typeFilter) return false;

      if (tagFilter !== "__all") {
        const tags = (l.tags ?? []).map((t) => normStr(t));
        if (!tags.includes(normStr(tagFilter))) return false;
      }

      if (dateFilter !== "__all") {
        const ms = getUpdatedMs(l as any);
        if (ms === undefined) return false;
        if (!dateInRange(ms, dateFilter)) return false;
      }

      if (q) {
        const hay = [
          l.documentName,
          l.title,
          l.id,
          l.type,
          l.status,
          ...(l.tags ?? []),
        ]
          .map(normStr)
          .join(" ");

        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [leases, hasActiveFilters, typeFilter, tagFilter, dateFilter, search]);

  const effectiveLimit = hasActiveFilters ? localLimit : limit;
  const effectivePage = hasActiveFilters ? localPage : page;
  const effectiveTotal = hasActiveFilters ? filtered.length : total;

  const effectiveTotalPages = hasActiveFilters
    ? Math.max(1, Math.ceil(effectiveTotal / effectiveLimit))
    : Math.max(1, totalPages);

  const startIdx = (effectivePage - 1) * effectiveLimit;
  const endIdx = Math.min(startIdx + effectiveLimit, effectiveTotal);

  const rows: UILeaseBrief[] = hasActiveFilters
    ? filtered.slice(startIdx, endIdx)
    : leases;

  const goToPage = (p: number) => {
    if (p < 1 || p > effectiveTotalPages) return;
    if (hasActiveFilters) setLocalPage(p);
    else onPageChange(p);
  };

  const changeLimit = (n: number) => {
    if (hasActiveFilters) {
      setLocalLimit(n);
      setLocalPage(1);
    } else {
      onLimitChange(n);
    }
  };

  const emitFiltersIfNeeded = (next: { type?: string; date?: string; tag?: string }) => {
    onFiltersChange?.(next);
  };

  const openDelete = React.useCallback(
    (row: UILeaseBrief) => {
      const id = row?.id;
      if (!id) return;
      closeMenu();
      setDeleteModal({ open: true, id });
    },
    [closeMenu]
  );

  const getRowActions = React.useCallback(
    (row: UILeaseBrief): MenuAction[] => {
      const id = row?.id;
      return [
        {
          label: "View",
          icon: ViewIcon,
          onClick: async () => onRowClick(id),
          show: !!id,
        },
        {
          label: "Delete",
          icon: DeleteIcon,
          variant: "danger",
          show: !!id,
          onClick: async () => openDelete(row), // ✅ open modal (not direct delete)
        },
      ];
    },
    [onRowClick, openDelete]
  );

  const showLoading = Boolean(isLoading);

  return (
    <Card className="p-6 overflow-hidden border border-gray-200 bg-white">
      {(isLoading || deleting) && <LoadingOverlay visible />}

      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900">Leases ({effectiveTotal})</h2>

        <div className="flex flex-wrap items-center gap-2">
          {/* ✅ Frontend search */}
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={isLoading}
              placeholder="Search leases..."
              className="h-9 w-[220px] sm:w-[260px] rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            ) : null}
          </div>

          <FilterSelect
            label="All Types"
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v);
              emitFiltersIfNeeded({ type: v === "__all" ? undefined : v });
            }}
            options={["Lease", "LOI", "Notice", "Termination"]}
            disabled={isLoading}
          />
          <FilterSelect
            label="All Dates"
            value={dateFilter}
            onChange={(v) => {
              setDateFilter(v);
              emitFiltersIfNeeded({ date: v === "__all" ? undefined : v });
            }}
            options={["Last 7 days", "Last 30 days", "This year", "Last year"]}
            disabled={isLoading}
          />
          <FilterSelect
            label="All Tags"
            value={tagFilter}
            onChange={(v) => {
              setTagFilter(v);
              emitFiltersIfNeeded({ tag: v === "__all" ? undefined : v });
            }}
            options={tagOptions}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="overflow-x-auto p-5">
        <table className="w-full text-sm border rounded-xl p-4 border-gray-200">
          <thead>
            <tr className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
              <th className="px-6 py-3">Lease Title</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Lease ID</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {showLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={`sk-${i}`} className="border-b border-gray-100">
                  <td className="px-6 py-4">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 w-14 bg-gray-100 rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-6 w-20 bg-gray-100 rounded-full animate-pulse" />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="h-8 w-9 bg-gray-100 rounded-lg animate-pulse ml-auto" />
                  </td>
                </tr>
              ))}

            {!showLoading && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-500">
                  No records found
                </td>
              </tr>
            )}

            {!showLoading &&
              rows.map((l) => {
                const pill = getStatusPill(l.status);

                return (
                  <tr key={l.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => onRowClick(l.id)}
                        className="text-gray-900 font-medium hover:underline"
                      >
                        {l.documentName || l.title}
                      </button>
                    </td>

                    <td className="px-6 py-4">
                      <Pill tone={TypeTone[l.type]}>{l.type}</Pill>
                    </td>

                    <td className="px-6 py-4 text-gray-700">{l.id ?? "-"}</td>

                    <td className="px-6 py-4">
                      {l.status ? (
                        <span className={pill.className}>{pill.label}</span>
                      ) : (
                        <span className="text-gray-500">—</span>
                      )}
                    </td>

                    {/* ✅ Row actions */}
                    <td className="px-5 py-6 text-right">
                      <div className="flex justify-end">
                        <RowActionButton
                          rowId={l.id}
                          isMenuOpen={menuState.id === l.id}
                          onToggleMenu={(e) => toggleMenu(l.id, e)}
                        />

                        <RowActionMenu
                          open={menuState.id === l.id}
                          x={menuState.x}
                          y={menuState.y}
                          anchorRight={menuState.anchorRight}
                          onClose={closeMenu}
                          actions={getRowActions(l)}
                          id={`row-actions-${l.id}`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3 border-t border-gray-200 bg-white">
        <div className="text-sm text-gray-600">
          Showing <span className="font-medium">{rows.length ? startIdx + 1 : 0}</span> to{" "}
          <span className="font-medium">{rows.length ? endIdx : 0}</span> of{" "}
          <span className="font-medium">{effectiveTotal}</span> results
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600">Rows per page</label>
          <select
            className="h-9 text-sm border border-gray-300 rounded-md px-2 bg-white"
            value={hasActiveFilters ? localLimit : limit}
            onChange={(e) => changeLimit(Number(e.target.value))}
            disabled={isLoading}
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              className="inline-flex items-center gap-1 px-2 py-1 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
              onClick={() => goToPage(effectivePage - 1)}
              disabled={isLoading || effectivePage <= 1}
              aria-label="Previous page"
            >
              ‹ Prev
            </button>
            <span className="px-2 text-sm text-gray-700">
              {effectivePage} / {effectiveTotalPages}
            </span>
            <button
              className="inline-flex items-center gap-1 px-2 py-1 border border-gray-300 rounded-md bg-white hover:bg-gray-50 disabled:opacity-50"
              onClick={() => goToPage(effectivePage + 1)}
              disabled={isLoading || effectivePage >= effectiveTotalPages}
              aria-label="Next page"
            >
              Next ›
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Delete modal + API */}
      <DeleteLoiModal
        isOpen={deleteModal.open}
        onCancel={() => setDeleteModal({ open: false, id: null })}
        onConfirm={async () => {
          if (!deleteModal.id) return;

          setDeleting(true);
          try {
            await dispatch(deleteLeaseAsync(deleteModal.id)).unwrap();
            await dispatch(getDashboardStatsAsync());
            Toast.fire({ icon: "success", title: "Lease deleted successfully" });
          } finally {
            setDeleting(false);
            setDeleteModal({ open: false, id: null });
            closeMenu();
          }
        }}
        title="Delete this Lease?"
        message="This will permanently remove the Lease and cannot be undone."
      />
    </Card>
  );
}