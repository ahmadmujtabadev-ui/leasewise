/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { Plus } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  listSubLeasesThunk,
  deleteSubLeaseThunk,
} from "@/services/subLease/asyncThunk";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity, SubLeaseStatus } from "@/types/subLease";
import { SUBLEASE_STATUSES } from "@/constants/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import SubLeaseTable from "@/components/subLease/subLease_List/SubLeaseTable";
import SubLeaseFilters from "@/components/subLease/subLease_List/SubLeaseFilters";
import {
  dateEndMs,
  dateStartMs,
  getViewRoute,
} from "@/components/subLease/subLease_List/utils";

export default function SubLeaseListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { ids, entities, isLoading } = useAppSelector((s) => s.subLease);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"All Status" | SubLeaseStatus>(
    "All Status"
  );
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(listSubLeasesThunk() as any);
  }, [dispatch]);

  const rows = useMemo(() => {
    const all = ids
      .map((id) => entities[id])
      .filter(Boolean) as SubLeaseEntity[];

    return all.filter((x) => {
      const matchesQ =
        !q ||
        x.title.toLowerCase().includes(q.toLowerCase()) ||
        (x.details?.propertyAddress ?? "")
          .toLowerCase()
          .includes(q.toLowerCase()) ||
        (x.requester?.name ?? "").toLowerCase().includes(q.toLowerCase());

      const matchesStatus =
        status === "All Status" ? true : x.status === status;

      const updatedMs = x.updatedAt ? new Date(x.updatedAt).getTime() : 0;
      const matchesFrom = from ? updatedMs >= dateStartMs(from) : true;
      const matchesTo = to ? updatedMs <= dateEndMs(to) : true;

      return matchesQ && matchesStatus && matchesFrom && matchesTo;
    });
  }, [ids, entities, q, status, from, to]);

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading} />

      <div className="p-3 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[18px] font-semibold text-slate-900">
                Sub-Leases
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Collect scope, economics, and consent requirements. AI can draft
                your first version from the master lease.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium whitespace-nowrap">
                Upload Lease
              </button>

              <button
                onClick={() => router.push(subLeaseRoutes.new())}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
              >
                <Plus size={16} />
                New Sub-Lease
              </button>
            </div>
          </div>

          {/* Filters */}
          <SubLeaseFilters
            q={q}
            setQ={setQ}
            status={status}
            setStatus={setStatus}
            from={from}
            setFrom={setFrom}
            to={to}
            setTo={setTo}
            statuses={SUBLEASE_STATUSES}
          />

          {/* Table */}
          <SubLeaseTable
            rows={rows}
            isLoading={isLoading}
            openId={openId}
            setOpenId={setOpenId}
            onView={(row) => router.push(getViewRoute(row))}
            onEdit={(row) => router.push(subLeaseRoutes.details(row.id))}
            onDelete={async (row) => {
              const ok = window.confirm(
                "Delete this sub-lease? This cannot be undone."
              );
              if (!ok) return;
              await dispatch(deleteSubLeaseThunk({ id: row.id }) as any);
              setOpenId(null);
            }}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
