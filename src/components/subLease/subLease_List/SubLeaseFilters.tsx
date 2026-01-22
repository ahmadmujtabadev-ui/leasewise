/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Search, Calendar } from "lucide-react";
import type { SubLeaseUIStatus } from "@/components/subLease/subLeaseStatus";

export default function SubLeaseFilters({
  q,
  setQ,
  status,
  setStatus,
  from,
  setFrom,
  to,
  setTo,
  statuses,

  pageSize,
  setPageSize,
}: {
  q: string;
  setQ: (v: string) => void;

  status: "All Status" | SubLeaseUIStatus;
  setStatus: (v: "All Status" | SubLeaseUIStatus) => void;

  from: string;
  setFrom: (v: string) => void;

  to: string;
  setTo: (v: string) => void;

  statuses: SubLeaseUIStatus[];

  pageSize: number;
  setPageSize: (v: number) => void;
}) {
  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, property, or requester..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-6 md:grid-cols-4">
          <div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="All Status">All Status</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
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

          <div>
            <div className="relative">
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            </div>
          </div>

          {/* ✅ optional page size */}
          <div>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} / page
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end md:col-span-12">
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStatus("All Status");
              setFrom("");
              setTo("");
              setPageSize(10);
            }}
            className="text-sm font-medium text-slate-600 hover:underline"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
