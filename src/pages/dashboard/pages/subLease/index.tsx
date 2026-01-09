/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Search, Calendar, Plus, MoreVertical, Eye, Pencil, Trash2 } from "lucide-react";
import { createPortal } from "react-dom";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { listSubLeasesThunk, deleteSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity, SubLeaseStatus } from "@/types/subLease";
import { SUBLEASE_STATUSES } from "@/constants/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

function StatusBadge({ status }: { status: SubLeaseStatus }) {
  const cls =
    status === "Executed"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Declined / Voided"
        ? "bg-red-50 text-red-700"
        : status === "Sent for signature"
          ? "bg-violet-50 text-violet-700"
          : status === "Ready for signature"
            ? "bg-blue-50 text-blue-700"
            : "bg-slate-100 text-slate-700";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}

const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${min}:${ss}`;
};

// YYYY-MM-DD → ms
const dateStartMs = (ymd: string) => new Date(`${ymd}T00:00:00`).getTime();
const dateEndMs = (ymd: string) => new Date(`${ymd}T23:59:59.999`).getTime();

function getViewRoute(x: SubLeaseEntity) {
  if (x.status === "Executed") return subLeaseRoutes.executed(x.id);
  if (x.step === "signature") return subLeaseRoutes.signature(x.id);
  return subLeaseRoutes.draft(x.id);
}

function RowActions({
  row,
  onView,
  onEdit,
  onDelete,
  isOpen,
  setOpenId,
}: {
  row: SubLeaseEntity;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isOpen: boolean;
  setOpenId: (id: string | null) => void;
}) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const computePos = () => {
    const btn = btnRef.current;
    if (!btn) return;

    const r = btn.getBoundingClientRect();
    const gap = 8;
    const menuW = 160; // w-40 = 10rem = 160px

    // Align menu to button right edge, clamp to viewport
    const left = Math.min(window.innerWidth - 8, Math.max(8 + menuW, r.right)) ;
    const top = Math.min(window.innerHeight - 8, r.bottom + gap);

    setPos({ top, left });
  };

  // When opening, compute position and keep it synced on scroll/resize (including nested scroll containers)
  useEffect(() => {
    if (!isOpen) return;

    computePos();

    const onScrollOrResize = () => computePos();

    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true); // capture = catches table scroll containers too
    return () => {
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handler = (e: MouseEvent) => {
      const t = e.target as Node;
      const btn = btnRef.current;
      const menu = menuRef.current;

      if (btn?.contains(t)) return; // clicking button handled by toggle
      if (menu?.contains(t)) return;

      setOpenId(null);
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, setOpenId]);

  return (
    <div className="relative inline-flex justify-end">
      <button
        ref={btnRef}
        type="button"
        className="rounded-lg p-2 hover:bg-slate-50"
        onClick={() => setOpenId(isOpen ? null : row.id)}
        title="Actions"
      >
        <MoreVertical size={18} className="text-slate-500" />
      </button>

      {isOpen && pos && typeof document !== "undefined"
        ? createPortal(
            <>
              {/* optional: invisible backdrop to ensure click-outside works everywhere */}
              <div className="fixed inset-0 z-[9998]" onClick={() => setOpenId(null)} />

              <div
                ref={menuRef}
                className="fixed z-[9999] w-40 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
                style={{
                  top: pos.top,
                  left: pos.left,
                  transform: "translateX(-100%)", // anchor by right edge
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onView();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={16} /> View
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onEdit();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Pencil size={16} /> Edit
                </button>

                <div className="h-px bg-slate-200" />

                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </>,
            document.body
          )
        : null}
    </div>
  );
}


export default function SubLeaseListPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { ids, entities, isLoading } = useAppSelector((s) => s.subLease);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"All Status" | SubLeaseStatus>("All Status");

  // ✅ real calendar inputs (YYYY-MM-DD)
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(listSubLeasesThunk() as any);
  }, [dispatch]);

  const rows = useMemo(() => {
    const all = ids.map((id) => entities[id]).filter(Boolean);

    return all.filter((x) => {
      const matchesQ =
        !q ||
        x.title.toLowerCase().includes(q.toLowerCase()) ||
        (x.details?.propertyAddress ?? "").toLowerCase().includes(q.toLowerCase()) ||
        (x.requester?.name ?? "").toLowerCase().includes(q.toLowerCase());

      const matchesStatus = status === "All Status" ? true : x.status === status;

      const updatedMs = x.updatedAt ? new Date(x.updatedAt).getTime() : 0;
      const matchesFrom = from ? updatedMs >= dateStartMs(from) : true;
      const matchesTo = to ? updatedMs <= dateEndMs(to) : true;

      return matchesQ && matchesStatus && matchesFrom && matchesTo;
    });
  }, [ids, entities, q, status, from, to]);

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading} />

      <div className="p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-[18px] font-semibold text-slate-900">Sub-Leases</h1>
              <p className="mt-1 text-sm text-slate-500">
                Collect scope, economics, and consent requirements. AI can draft your first version from the master lease.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium">
                Upload Lease
              </button>

              <button
                onClick={() => router.push(subLeaseRoutes.new())}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                New Sub-Lease
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
              {/* Search */}
              <div className="md:col-span-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search title, property, or sub..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="md:col-span-2">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="All Status">All Status</option>
                  {SUBLEASE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* From */}
              <div className="md:col-span-2">
                <div className="relative">
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                </div>
              </div>

              {/* To */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-2">
                  <span className="hidden text-sm text-slate-500 md:inline">to</span>
                  <div className="relative w-full">
                    <input
                      type="date"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  </div>
                </div>
              </div>

              {/* Optional Reset */}
              <div className="md:col-span-12 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setStatus("All Status");
                    setFrom("");
                    setTo("");
                  }}
                  className="text-sm font-medium text-slate-600 hover:underline"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Base lease</th>
                  <th className="px-4 py-3 text-left font-medium">Requester</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Updated</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((x) => (
                  <tr key={x.id} className="border-t border-slate-200">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => router.push(getViewRoute(x))}
                        className="text-left font-medium text-slate-900 hover:underline"
                      >
                        {x.title}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-slate-700">{x.details?.propertyAddress || "—"}</div>
                      <div className="mt-1 inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600">
                        {x.details?.baseLeaseId ? `Lease #${x.details.baseLeaseId}` : "Lease —"}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {x.requester?.name || x.details?.subLeaseLegalEntity || "—"}
                      </div>
                      <div className="text-xs text-slate-500">{x.requester?.email || x.details?.contactEmail || "—"}</div>
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge status={x.status} />
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {x.updatedAt ? formatDateTime(x.updatedAt) : "—"}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <RowActions
                        row={x}
                        isOpen={openId === x.id}
                        setOpenId={setOpenId}
                        onView={() => router.push(getViewRoute(x))}
                        onEdit={() => router.push(subLeaseRoutes.details(x.id))}
                        onDelete={async () => {
                          const ok = window.confirm("Delete this sub-lease? This cannot be undone.");
                          if (!ok) return;
                          await dispatch(deleteSubLeaseThunk({ id: x.id }) as any);
                          setOpenId(null);
                        }}
                      />
                    </td>
                  </tr>
                ))}

                {!isLoading && rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No sub-leases found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* optional footer text */}
        </div>
      </div>
    </DashboardLayout>
  );
}
