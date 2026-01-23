/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { Plus, ChevronRight } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAllSubLeasesAsync, downloadSubLeaseAsync, deleteSubLeaseAsync } from "@/services/subLease/asyncThunk";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity } from "@/types/subLease";
import { SUBLEASE_STATUSES } from "@/constants/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import SubLeaseTable from "@/components/subLease/subLease_List/SubLeaseTable";
import SubLeaseFilters from "@/components/subLease/subLease_List/SubLeaseFilters";
import { getViewRoute } from "@/components/subLease/subLease_List/utils";
import type { SubLeaseUIStatus } from "@/components/subLease/subLeaseStatus";

import { FEATURE_IDS } from "@/constants/featureIds";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";

const startBrowserDownload = (url: string) => {
  if (typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
};

export default function SubLeaseListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { ids, entities, isLoading, pagination } = useAppSelector((s) => s.subLease);

  // ✅ gate for Sub-Lease
  const gate = useFeatureGate(FEATURE_IDS.SUB_LEASE, {
    title: "Sub-Lease is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"All Status" | SubLeaseUIStatus>("All Status");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const apiStatus = status === "All Status" ? undefined : status;
    dispatch(
      getAllSubLeasesAsync({
        status: apiStatus,
        start_date: from || undefined,
        end_date: to || undefined,
        page,
        page_size: pageSize,
      }) as any
    );
  }, [dispatch, status, from, to, page, pageSize]);

  const rows = useMemo(() => {
    const all = ids.map((id) => entities[id]).filter(Boolean) as SubLeaseEntity[];

    const qq = q.trim().toLowerCase();
    if (!qq) return all;

    return all.filter((x) => {
      return (
        x.title.toLowerCase().includes(qq) ||
        (x.details?.propertyAddress ?? "").toLowerCase().includes(qq) ||
        (x.requester?.name ?? "").toLowerCase().includes(qq) ||
        (x.requester?.email ?? "").toLowerCase().includes(qq)
      );
    });
  }, [ids, entities, q]);

  const canPrev = !!pagination?.has_previous && page > 1;
  const canNext = !!pagination?.has_next;

  const totalItems = pagination?.total_items ?? 0;
  const currentPage = pagination?.current_page ?? page;
  const totalPages = pagination?.total_pages ?? 1;
  const size = pagination?.page_size ?? pageSize;

  const showingFrom = totalItems ? (currentPage - 1) * size + 1 : 0;
  const showingTo = totalItems ? Math.min(currentPage * size, totalItems) : 0;

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading} />

      <div className="p-3 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[18px] font-semibold text-slate-900">Sub-Leases</h1>
              <p className="mt-1 text-sm text-slate-500">
                Collect scope, economics, and consent requirements. AI can draft your first version from the master lease.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  // ✅ show modal if no access
                  if (!gate.requireAccess()) return;
                  router.push(subLeaseRoutes.new());
                }}
                className={[
                  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#2D8EEF] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap hover:bg-blue-700",
                  !gate.allowed ? "opacity-75" : "",
                ].join(" ")}
                title={!gate.allowed ? "Purchase Sub-Lease to use this feature" : undefined}
              >
                <Plus size={16} />
                New Sub-Lease
              </button>
            </div>
          </div>

          <SubLeaseFilters
            q={q}
            setQ={setQ}
            status={status}
            setStatus={(v) => {
              setStatus(v);
              setPage(1);
            }}
            from={from}
            setFrom={(v) => {
              setFrom(v);
              setPage(1);
            }}
            to={to}
            setTo={(v) => {
              setTo(v);
              setPage(1);
            }}
            statuses={SUBLEASE_STATUSES}
            pageSize={pageSize}
            setPageSize={(v) => {
              setPageSize(v);
              setPage(1);
            }}
          />

          <SubLeaseTable
            rows={rows}
            isLoading={isLoading}
            openId={openId}
            setOpenId={setOpenId}
            onView={(row) => router.push(getViewRoute(row))}
            onDownload={async (row) => {
              const url = await dispatch(
                downloadSubLeaseAsync({ subleaseId: row.id, isCertificate: false }) as any
              ).unwrap();
              startBrowserDownload(url);
              setOpenId(null);
            }}
            onDelete={async (row) => {
              const ok = window.confirm("Delete this sub-lease? This cannot be undone.");
              if (!ok) return;

              try {
                await dispatch(deleteSubLeaseAsync({ id: row.id }) as any).unwrap();
                setOpenId(null);
                if (rows.length === 1 && page > 1) setPage((p) => p - 1);
              } catch (e) {
                console.error("DELETE FAILED:", e);
              }
            }}
          />

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-slate-200 bg-white px-4 py-3">
            <div className="text-sm text-slate-600">
              {totalItems ? (
                <>
                  Showing <span className="font-semibold text-slate-900">{showingFrom}–{showingTo}</span> of{" "}
                  <span className="font-semibold text-slate-900">{totalItems}</span>
                </>
              ) : (
                <span>No results</span>
              )}
            </div>

            <div className="flex items-center gap-2 justify-end">
              <button
                disabled={!canPrev || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Previous page"
              >
                <ChevronRight className="h-4 w-4 rotate-180" />
              </button>

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap">
                Page {currentPage} / {totalPages}
              </div>

              <button
                disabled={!canNext || isLoading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {q.trim() ? (
            <div className="mt-2 text-xs text-slate-500">Search is applied on the current page results.</div>
          ) : null}
        </div>
      </div>
    </DashboardLayout>
  );
}
