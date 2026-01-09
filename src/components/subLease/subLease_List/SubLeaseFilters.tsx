"use client";

import React from "react";
import { Search, Calendar } from "lucide-react";
import type { SubLeaseStatus } from "@/types/subLease";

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
}: {
  q: string;
  setQ: (v: string) => void;
  status: "All Status" | SubLeaseStatus;
  setStatus: (v: "All Status" | SubLeaseStatus) => void;
  from: string;
  setFrom: (v: string) => void;
  to: string;
  setTo: (v: string) => void;
  statuses: SubLeaseStatus[];
}) {
  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
      {/* Mobile: stack + 2-col grid for small controls | md+: 12-col grid */}
      <div className="flex flex-col gap-3 md:grid md:grid-cols-12 md:items-center">
        {/* Search */}
        <div className="md:col-span-6">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={16}
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, property, or sub..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Mobile group: Status/From/To in 2 columns */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-6 md:grid-cols-3">
          {/* Status */}
          <div className="md:col-span-1">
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

          {/* From */}
          <div className="md:col-span-1">
            <div className="relative">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <Calendar
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
            </div>
          </div>

          {/* To */}
          <div className="md:col-span-1">
            <div className="relative">
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 pr-9 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <Calendar
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
            </div>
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
