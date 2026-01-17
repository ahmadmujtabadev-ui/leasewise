"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import ViewIcon from "@/icons/view.svg";
import DeleteIcon from "@/icons/delete.svg";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getDashboardStatsAsync, getErrorMessage, getloiDataAsync } from "@/services/dashboard/asyncThunk";
import { deleteLOIAsync } from "@/services/loi/asyncThunk";
import Toast from "@/components/Toast";

import { LoiListFilters } from "@/components/dashboard/loi/list/LoiListFilters";
import { LoiListTable, LoiRow, SortBy, SortDir } from "@/components/dashboard/loi/list/LoiListTable";
import { MenuAction } from "@/components/dashboard/loi/shared/RowActionMenu";
import { LoiListHeader } from "@/components/dashboard/loi/list/ListListHeader";
import { ConfirmModal } from "@/components/modals/LOIModals.tsx/confirmModel";

const DEFAULT_LIMIT = 10;

export default function LoiListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { myLOIs, isLoading } = useAppSelector((s) => s.dashboard);

  const [page, setPage] = useState<number>(Number(router.query.page ?? 1));
  const [q, setQ] = useState<string>((router.query.q as string) || "");
  const [status, setStatus] = useState<string>((router.query.status as string) || "");
  const [sortBy, setSortBy] = useState<SortBy>(((router.query.sortBy as SortBy) || "updatedAt"));
  const [sortDir, setSortDir] = useState<SortDir>(((router.query.sortDir as SortDir) || "desc"));
  const [limit, setLimit] = useState<number>(Number(router.query.limit ?? DEFAULT_LIMIT));

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    dispatch(getloiDataAsync());
  }, [dispatch]);

  // keep URL in sync (optional)
  useEffect(() => {
    const query: Record<string, string | undefined> = {
      page: String(page),
      q: q || undefined,
      status: status || undefined,
      sortBy,
      sortDir,
      limit: String(limit),
    };
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, q, status, sortBy, sortDir, limit]);

  const onHeaderSort = (key: SortBy) => {
    if (key === sortBy) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortBy(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const clearFilters = () => {
    setQ("");
    setStatus("");
    setSortBy("updatedAt");
    setSortDir("desc");
    setPage(1);
  };

  const openDetail = (id?: string) => {
    if (!id) return;
    router.push(`/dashboard/pages/loi/view/${id}`);
  };

  const { pagedRows, totalPages } = useMemo(() => {
    const rows: LoiRow[] = Array.isArray(myLOIs) ? (myLOIs as LoiRow[]) : [];
    const qLower = q.trim().toLowerCase();

    const filtered = rows.filter((r) => {
      const matchesQ =
        !qLower ||
        (r?.title ?? "").toLowerCase().includes(qLower) ||
        (r?.propertyAddress ?? r?.property_address ?? "").toLowerCase().includes(qLower);

      const matchesStatus = !status || (r?.status ?? "").toLowerCase() === status.toLowerCase();
      return matchesQ && matchesStatus;
    });

    const dir = sortDir === "asc" ? 1 : -1;
    const getSortValue = (r: LoiRow): string | number => {
      switch (sortBy) {
        case "updatedAt":
          return new Date(r?.updatedAt ?? 0).getTime();
        case "title":
          return (r?.title ?? "").toLowerCase();
        case "propertyAddress":
          return (r?.propertyAddress ?? r?.property_address ?? "").toLowerCase();
        case "status":
        default:
          return (r?.status ?? "").toLowerCase();
      }
    };

    filtered.sort((a, b) => {
      const va = getSortValue(a);
      const vb = getSortValue(b);
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });

    const tp = Math.max(1, Math.ceil(filtered.length / (limit || DEFAULT_LIMIT)));
    const safePage = Math.min(Math.max(1, page), tp);
    const start = (safePage - 1) * limit;
    const end = start + limit;

    return { pagedRows: filtered.slice(start, end), totalPages: tp };
  }, [myLOIs, q, status, sortBy, sortDir, page, limit]);

  const buildActions = (row: LoiRow): MenuAction[] => {
    const id = row._id || row.id;
    return [
      { label: "View", icon: ViewIcon, onClick: () => openDetail(id), show: !!id },
      {
        label: "Delete",
        icon: DeleteIcon,
        variant: "danger",
        onClick: () => setDeleteId(id ?? null),
        show: !!id,
      },
    ];
  };

  const showReset = Boolean(q || status || sortBy !== "updatedAt" || sortDir !== "desc" || limit !== DEFAULT_LIMIT);

  return (
    <DashboardLayout>
      {isLoading ? (
        <LoadingOverlay visible />
      ) : (
        <div className="mx-auto w-full p-4 sm:p-6 space-y-4">
          <LoiListHeader  onNew={() => router.push("/dashboard/pages/createform")} />

          <LoiListFilters
            q={q}
            onChangeQ={(v) => { setQ(v); setPage(1); }}
            status={status}
            onChangeStatus={(v) => { setStatus(v); setPage(1); }}
            limit={limit}
            onChangeLimit={(v) => { setLimit(v); setPage(1); }}
            showReset={showReset}
            onReset={clearFilters}
          />

          <LoiListTable
            rows={pagedRows}
            sortBy={sortBy}
            sortDir={sortDir}
            onHeaderSort={onHeaderSort}
            buildActions={buildActions}
          />

          {/* simple pager */}
          <div className="flex items-center justify-between px-1">
            <div className="text-sm text-gray-500">Page {page} of {totalPages}</div>
            <div className="flex gap-2">
              <button
                className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 hover:bg-gray-50"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <button
                className="h-9 px-3 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 hover:bg-gray-50"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>

          <ConfirmModal
            open={!!deleteId}
            title="Delete this LOI?"
            message="This will permanently remove the LOI and cannot be undone."
            confirmText="Delete"
            cancelText="Cancel"
            danger
            loading={deleteLoading}
            onClose={() => setDeleteId(null)}
            onConfirm={async () => {
              if (!deleteId) return;
              setDeleteLoading(true);
              try {
                await dispatch(deleteLOIAsync(deleteId)).unwrap();
                await dispatch(getloiDataAsync()).unwrap().catch(() => {});
                await dispatch(getDashboardStatsAsync()).unwrap().catch(() => {});
                Toast.fire({ icon: "success", title: "LOI deleted" });
              } catch (err) {
                Toast.fire({ icon: "error", title: getErrorMessage(err) });
              } finally {
                setDeleteLoading(false);
                setDeleteId(null);
              }
            }}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
