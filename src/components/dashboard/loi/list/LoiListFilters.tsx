"use client";

import React from "react";
import { Search, Filter as Funnel, ChevronDown, X } from "lucide-react";

const ChipSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className = "", children, ...rest }) => (
  <div className="relative">
    <select
      {...rest}
      className={`h-10 rounded-xl border border-gray-300 bg-white pl-3 pr-8 text-sm
                  focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none ${className}`}
    >
      {children}
    </select>
    <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
  </div>
);

const FilterLabel: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center text-sm text-gray-600">
    <Funnel className="w-4 h-4 mr-1.5 text-gray-500" />
    {children ?? "Filters:"}
  </span>
);

export const LoiListFilters: React.FC<{
  q: string;
  onChangeQ: (v: string) => void;
  status: string;
  onChangeStatus: (v: string) => void;
  limit: number;
  onChangeLimit: (v: number) => void;
  showReset: boolean;
  onReset: () => void;
}> = ({ q, onChangeQ, status, onChangeStatus, limit, onChangeLimit, showReset, onReset }) => {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-lg">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => onChangeQ(e.target.value)}
              placeholder="Search by title or address..."
              className="h-10 w-full rounded-xl border border-gray-300 bg-white pl-9 pr-9 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {!!q && (
              <button
                type="button"
                onClick={() => onChangeQ("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <FilterLabel>Filters:</FilterLabel>

          <ChipSelect value={status} onChange={(e) => onChangeStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Pending">Pending</option>
            <option value="Active">Active</option>
            <option value="In Review">In Review</option>
            <option value="Terminated">Terminated</option>
          </ChipSelect>

          <div className="flex items-center gap-2 ml-1">
            <span className="text-sm text-gray-600">Rows</span>
            <ChipSelect
              value={String(limit)}
              onChange={(e) => onChangeLimit(Number(e.target.value))}
              className="w-[76px] text-center"
            >
              {[10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </ChipSelect>
          </div>

          {showReset && (
            <button type="button" onClick={onReset} className="text-sm text-blue-600 hover:underline ml-auto">
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
