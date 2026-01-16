"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { MenuAction } from "../shared/RowSection";

export type SortBy = "title" | "propertyAddress" | "status" | "updatedAt";
export type SortDir = "asc" | "desc";

export type LoiRow = {
  _id?: string;
  id?: string;
  title?: string;
  propertyAddress?: string;
  property_address?: string;
  status?: string;
  updatedAt?: string | number;
};

const truncateWords = (text?: string, limit = 6) => {
  if (!text) return "—";
  const words = text.trim().split(/\s+/);
  return words.length > limit ? words.slice(0, limit).join(" ") + "…" : text;
};

const Pill: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full ${className}`}>
    {children}
  </span>
);

const StatusPill: React.FC<{ value?: string }> = ({ value }) => {
  const s = (value || "Active").toLowerCase();
  const map: Record<string, string> = {
    available: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    pending: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    active: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
    "in review": "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200",
    terminated: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
    approved: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    sent: "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-200",
  };
  return <Pill className={map[s] || "bg-gray-50 text-gray-700 ring-1 ring-inset ring-gray-200"}>{value || "Active"}</Pill>;
};

const SortIcon: React.FC<{ active: boolean; dir: SortDir }> = ({ active, dir }) => {
  if (!active) return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
  return dir === "asc" ? <ArrowUp className="w-4 h-4 text-gray-600" /> : <ArrowDown className="w-4 h-4 text-gray-600" />;
};

export const LoiListTable: React.FC<{
  rows: LoiRow[];
  sortBy: SortBy;
  sortDir: SortDir;
  onHeaderSort: (k: SortBy) => void;
  buildActions: (row: LoiRow) => MenuAction[];
  getViewHref?: (row: LoiRow) => string;
}> = ({
  rows,
  sortBy,
  sortDir,
  onHeaderSort,
  getViewHref = (row) => `/dashboard/pages/loi/view/${row._id ?? row.id}`, 
}) => {

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Desktop */}
      <div className="hidden lg:block">
        <div className="max-h-[60vh] overflow-auto rounded-xl">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600">
              <tr className="uppercase text-xs font-semibold">
                <th className="px-5 py-3 text-left cursor-pointer select-none" onClick={() => onHeaderSort("title")}>
                  <div className="inline-flex items-center gap-1">
                    LOI Title <SortIcon active={sortBy === "title"} dir={sortDir} />
                  </div>
                </th>
                <th className="px-5 py-3 text-left cursor-pointer select-none" onClick={() => onHeaderSort("propertyAddress")}>
                  <div className="inline-flex items-center gap-1">
                    Property Address <SortIcon active={sortBy === "propertyAddress"} dir={sortDir} />
                  </div>
                </th>
                <th className="px-5 py-3 text-left cursor-pointer select-none" onClick={() => onHeaderSort("status")}>
                  <div className="inline-flex items-center gap-1">
                    Status <SortIcon active={sortBy === "status"} dir={sortDir} />
                  </div>
                </th>
                <th className="px-5 py-3 text-left">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-gray-500">
                    No records found
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
                  const rowKey = String(row._id ?? row.id ?? idx);
                  const rowId = row._id ?? row.id;

                //   const allActions = (buildActions(row) || []).filter((a) => a.show !== false);
                  // Optional: keep View as a button, and menu for the rest
                //   const menuActions = allActions.filter((a) => a.label.toLowerCase() !== "view");

                  return (
                    <tr key={rowKey} className="hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-900">{truncateWords(row.title, 8)}</td>
                      <td className="px-5 py-4 text-gray-700">{truncateWords(row.propertyAddress ?? row.property_address, 10)}</td>
                      <td className="px-5 py-4">
                        <StatusPill value={row.status} />
                      </td>

                      <td className="px-5 py-4">
                        {!rowId ? (
                          <span className="text-gray-400">—</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Link
                              href={getViewHref(row)}
                              className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                            >
                              View
                            </Link>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile (unchanged) */}
      <div className="lg:hidden p-3 space-y-3">
        {rows.length === 0 ? (
          <div className="text-center text-sm text-gray-500 py-6">No records found</div>
        ) : (
          rows.map((row, idx) => {
            const rowKey = String(row._id ?? row.id ?? idx);
            return (
              <div key={rowKey} className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-gray-900">{truncateWords(row.title, 8)}</div>
                    <div className="text-sm text-gray-700">{truncateWords(row.propertyAddress ?? row.property_address, 10)}</div>
                    <StatusPill value={row.status} />
                  </div>

                  <div>
    
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
