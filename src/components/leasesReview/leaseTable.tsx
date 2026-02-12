/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import Pill from "@/components/ui/Pill";
import Card from "@/components/ui/Card";
import type { UILeaseBrief } from "@/types/loi";
import { dateInRange, FilterSelect, getUpdatedMs } from "./helpers/leaseReviewHelpers";
import { KebabMenu } from "./modules/kebabMenu";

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

const StatusTone: Record<
  "Signed" | "Draft" | "Received" | "Expiring" | "Pending",
  "green" | "yellow" | "blue" | "red" | "purple" | "gray"
> = {
  Signed: "green",
  Draft: "yellow",
  Received: "blue",
  Expiring: "red",
  Pending: "purple",
};

const pageSizeOptions = [10, 20, 50] as const;


export default function LeasesTable({
  leases,
  isLoading = false,
  page,
  limit,
  totalPages, // ✅ add this
  total,
  onPageChange,
  onLimitChange,
  onRowClick,
  onFiltersChange,
}: Props) {
  // console.log("total pages", totalPages)
  const [typeFilter, setTypeFilter] = React.useState("__all");
  const [dateFilter, setDateFilter] = React.useState("__all");
  const [tagFilter, setTagFilter] = React.useState("__all");

  const tagOptions = React.useMemo(() => {
    const s = new Set<string>();
    for (const l of leases) (l.tags ?? []).forEach((t) => s.add(t));
    return Array.from(s).sort();
  }, [leases]);
  // console.log("148", leases)

  const hasActiveFilters =
    typeFilter !== "__all" || dateFilter !== "__all" || tagFilter !== "__all";

  const [localPage, setLocalPage] = React.useState(page);
  const [localLimit, setLocalLimit] = React.useState(limit);

  React.useEffect(() => {
    if (!hasActiveFilters) {
      setLocalPage(page);
      setLocalLimit(limit);
    } else {
      setLocalPage(1);
    }
  }, [typeFilter, dateFilter, tagFilter, page, limit, hasActiveFilters]);

  const filtered = React.useMemo(() => {
    if (!hasActiveFilters) return leases;
    return leases.filter((l) => {
      if (typeFilter !== "__all" && l.type !== typeFilter) return false;

      if (tagFilter !== "__all") {
        const tags = (l.tags ?? []).map((t) => t.toLowerCase());
        if (!tags.includes(tagFilter.toLowerCase())) return false;
      }

      if (dateFilter !== "__all") {
        const ms = getUpdatedMs(l as any);
        if (ms === undefined) return false;
        if (!dateInRange(ms, dateFilter)) return false;
      }

      return true;
    });
  }, [leases, hasActiveFilters, typeFilter, tagFilter, dateFilter]);

  const effectiveLimit = hasActiveFilters ? localLimit : limit;
  const effectivePage = hasActiveFilters ? localPage : page;

  // use filtered length only for client-side filtering
  const effectiveTotal = hasActiveFilters ? filtered.length : total;

  // ✅ IMPORTANT: when no filters, trust the server/parent totalPages
  const effectiveTotalPages = hasActiveFilters
    ? Math.max(1, Math.ceil(effectiveTotal / effectiveLimit))
    : Math.max(1, totalPages);
//  console.log("effectiveTotal", effectiveTotalPages)
  const startIdx = (effectivePage - 1) * effectiveLimit;
  const endIdx = Math.min(startIdx + effectiveLimit, effectiveTotal);
  const rows: UILeaseBrief[] = hasActiveFilters ? filtered.slice(startIdx, endIdx) : leases;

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

  const showLoading = Boolean(isLoading);

  return (
    <Card className="p-6 overflow-hidden border border-gray-200 bg-white">
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-gray-200">
        <h2 className="text-sm font-semibold text-gray-900">Leases ({effectiveTotal})</h2>

        <div className="flex items-center gap-2">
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

          <tr className="text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
            <th className="px-6 py-3">Lease Title</th>
            <th className="px-6 py-3">Type</th>
            <th className="px-6 py-3">lease ID</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3 text-right">Actions</th>
          </tr>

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
                  <td className="px-6 py-4">
                    <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="h-4 w-8 bg-gray-100 rounded animate-pulse ml-auto" />
                  </td>
                </tr>
              ))}

            {rows.map((l) => (
              console.log("1", l),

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
                    <Pill tone={StatusTone[l.status as keyof typeof StatusTone] ?? "gray"}>
                      {l.status}
                    </Pill>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                </td>

                <td className="px-5 py-6 text-right">
                  <KebabMenu
                    onView={() => onRowClick(l.id)}
                    disabled={isLoading}
                  />
                </td>
              </tr>
            ))}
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
    </Card>
  );
}

