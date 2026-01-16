
/* eslint-disable @typescript-eslint/no-explicit-any */

// src/pages/dashboard/pages/lease/view/index.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getallUserLeasesAsync } from "@/services/lease/asyncThunk";
import { selectLease } from "@/redux/slices/leaseSlice";

type SortBy =
  | "lease_title"
  | "property_address"
  | "status"
  | "submit_status"
  | "updatedAt";
type SortDir = "asc" | "desc";
const DEFAULT_LIMIT = 20;

type LeaseRow = any;

const SortIcon: React.FC<{ active: boolean; dir: SortDir }> = ({ active, dir }) => {
  if (!active) return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
  return dir === "asc" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
};

const truncateWords = (text?: string, limit = 6) => {
  if (!text) return "—";
  const words = String(text).trim().split(/\s+/);
  return words.length > limit ? words.slice(0, limit).join(" ") + "…" : String(text);
};

function getId(row: any) {
  return row?._id || row?.lease_id || row?.id || "";
}

function safeDate(v: any): string {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

/**
 * Your new JSON shape:
 * row.template_data.clauses.data.clauses.data = {
 *   "SECTION_NAME": { "Clause Name": { status, current_version, clause_details }, ... },
 *   "Lease_type": "Others",
 *   "Lease_use": "...",
 * }
 */
function extractClauseSummary(row: any) {
  const root =
    row?.template_data?.clauses?.data?.clauses?.data ??
    row?.template_data?.clauses?.data ??
    row?.template_data?.clauses ??
    null;

  const container = root && typeof root === "object" ? root : null;

  let sections = 0;
  let clauses = 0;
  let pending = 0;

  if (!container) {
    return { sections: 0, clauses: 0, pending: 0, leaseType: undefined as string | undefined };
  }

  const leaseType =
    typeof container?.Lease_type === "string" ? container.Lease_type : undefined;

  // A "section" is an object value whose keys look like clause titles -> {status,...}
  for (const [sectionKey, sectionVal] of Object.entries(container)) {
    // skip non-section fields
    if (sectionKey === "Lease_type" || sectionKey === "Lease_use") continue;
    if (!sectionVal || typeof sectionVal !== "object") continue;

    sections += 1;

    // sectionVal is { clauseTitle: clauseObj }
    for (const clauseVal of Object.values(sectionVal as Record<string, any>)) {
      if (!clauseVal || typeof clauseVal !== "object") continue;

      // clauseVal should have { status, current_version, clause_details }
      const status = String((clauseVal as any)?.status ?? "").toLowerCase();
      if (!status) continue;

      clauses += 1;
      if (status === "pending") pending += 1;
    }
  }

  return { sections, clauses, pending, leaseType };
}

// function getTitle(row: any) {
//   // Old fields
//   const t = row?.lease_title || row?.title;
//   if (t) return String(t);

//   // New fields: show Lease_type if present
//   const { leaseType } = extractClauseSummary(row);
//   const id = getId(row);
//   const short = id ? String(id).slice(-6) : "";
//   if (leaseType) return `${leaseType} Lease${short ? ` • ${short}` : ""}`;

//   return short ? `Lease • ${short}` : "Lease";
// }

function getSubmitStatus(row: any) {
  return row?.submit_status || row?.status || "—";
}

function getEdited(row: any) {
  const v = row?.Edited_lease ?? row?.edited_lease ?? row?.edited ?? false;
  return Boolean(v);
}

export default function LeaseListPage() {
  const dispatch = useAppDispatch();
  const { leaseList, isLoading } = useAppSelector(selectLease);

  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("updatedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const lastKeyRef = useRef<string>("");

  useEffect(() => {
    const payload = {
      page,
      limit,
      q: debouncedQ || undefined,
      status: status || undefined,
      sortBy,
      sortDir,
    };

    const key = JSON.stringify(payload);
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;

    dispatch(getallUserLeasesAsync(payload));
  }, [dispatch, page, limit, debouncedQ, status, sortBy, sortDir]);

  // Normalize response list
  const rows: LeaseRow[] = useMemo(() => {
    const d: any = leaseList?.data ?? leaseList;

    // common patterns
    if (Array.isArray(d?.leases)) return d.leases;
    if (Array.isArray(d?.rows)) return d.rows;
    if (Array.isArray(d?.data)) return d.data;

    // sometimes: full response { data: { leases: [] } }
    if (Array.isArray(d?.data?.leases)) return d.data.leases;

    return [];
  }, [leaseList]);

  // Normalize pagination/meta
  const meta = useMemo(() => {
    const d: any = leaseList?.data ?? leaseList;

    const pagination =
      d?.pagination ??
      d?.meta ??
      d?.data?.pagination ??
      d?.data?.meta ??
      {};

    const total =
      Number(pagination?.total_items ?? pagination?.total ?? d?.total ?? 0) || 0;

    const apiPage = Number(pagination?.page ?? d?.page ?? page) || page;
    const apiLimit = Number(pagination?.limit ?? d?.limit ?? limit) || limit;

    return { total, apiPage, apiLimit };
  }, [leaseList, page, limit]);

  const totalItems = meta.total || rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const onHeaderSort = (key: SortBy) => {
    if (key === sortBy) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const openDetail = (id: string | number) => {
    if (!id) return;
    window.location.href = `/dashboard/pages/lease/view/${id}`;
  };

  const resetAll = () => {
    setQ("");
    setStatus("");
    setSortBy("updatedAt");
    setSortDir("desc");
    setLimit(DEFAULT_LIMIT);
    setPage(1);
  };

  return (
    <DashboardLayout>
      {isLoading ? (
        <LoadingOverlay visible />
      ) : (
        <div className="p-4 sm:p-6">
          <div className="mb-4">
            <h1 className="text-2xl font-semibold text-gray-900">Leases</h1>
          </div>

          <div className="mb-4 bg-white rounded p-3 sm:p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search..."
                className="md:col-span-3 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
{/* 
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="Submitted">Submitted</option>
                <option value="Draft">Draft</option>
                <option value="Pending">Pending</option>
              </select> */}

              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-200  rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                title="Rows per page"
              >
                {[10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {(q || status || sortBy !== "updatedAt" || sortDir !== "desc" || limit !== DEFAULT_LIMIT) && (
              <div className="mt-2">
                <button onClick={resetAll} className="text-sm text-gray-600 hover:underline">
                  Reset
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded">
            {/* Desktop */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead>
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase">
                    <th className="px-5 py-3 cursor-pointer select-none" onClick={() => onHeaderSort("lease_title")}>
                      <div className="inline-flex items-center gap-1">
                        Lease <SortIcon active={sortBy === "lease_title"} dir={sortDir} />
                      </div>
                    </th>

                    <th className="px-5 py-3 cursor-pointer select-none" onClick={() => onHeaderSort("submit_status")}>
                      <div className="inline-flex items-center gap-1">
                        Submit Status <SortIcon active={sortBy === "submit_status"} dir={sortDir} />
                      </div>
                    </th>

                    <th className="px-5 py-3">Edited</th>
                    <th className="px-5 py-3">LOI</th>

                    <th className="px-5 py-3">Category </th>
                    <th className="px-5 py-3">Clauses</th>
                    <th className="px-5 py-3">Pending</th>

                    {/* <th className="px-5 py-3 cursor-pointer select-none" onClick={() => onHeaderSort("updatedAt")}>
                      <div className="inline-flex items-center gap-1">
                        Last Updated <SortIcon active={sortBy === "updatedAt"} dir={sortDir} />
                      </div>
                    </th> */}

                    <th className="px-5 py-3" />
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {!isLoading && rows.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-5 py-8 text-center text-sm text-gray-500">
                        No records found
                      </td>
                    </tr>
                  )}

                  {!isLoading &&
                    rows.map((row) => {
                      const id = getId(row);
                      const title = row?.BASIC_INFORMATION.lease_title || row?.BASIC_INFORMATION.title;
                      console.log(title)
                      const submitStatus = getSubmitStatus(row);
                      const edited = getEdited(row);
                      const hasLoi = Boolean(row?.LOI_id);
                      // const updated = row?.updatedAt || row?.last_uppdated_date || row?.createdAt;

                      const summary = extractClauseSummary(row);

                      return (
                        <tr key={String(id)} className="hover:bg-gray-50">
                          <td className="px-5 py-4 text-sm font-medium text-gray-900">
                            {truncateWords(title, 8)}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-700">{submitStatus}</td>

                          <td className="px-5 py-4 text-sm text-gray-700">{edited ? "Yes" : "No"}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{hasLoi ? "Yes" : "No"}</td>

                          <td className="px-5 py-4 text-sm text-gray-700">{summary.sections}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{summary.clauses}</td>
                          <td className="px-5 py-4 text-sm text-gray-700">{summary.pending}</td>

                          {/* <td className="px-5 py-4 text-sm text-gray-600">{safeDate(updated)}</td> */}

                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => openDetail(id)}
                              className="px-3 py-1.5 border border-gray-200 rounded-md text-sm hover:bg-gray-50"
                            >
                              See details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="lg:hidden p-3 space-y-3">
              {!isLoading && rows.length === 0 && (
                <div className="text-center text-sm text-gray-500 py-6">No records found</div>
              )}

              {!isLoading &&
                rows.map((row) => {
                  console.log("row",row)
                  const id = getId(row);
                  const title = row?.BASIC_INFORMATION.lease_title || row?.BASIC_INFORMATION.title
                  const submitStatus = getSubmitStatus(row);
                  const edited = getEdited(row);
                  const hasLoi = Boolean(row?.LOI_id);
                  const updated = row?.updatedAt || row?.last_uppdated_date || row?.createdAt;

                  const summary = extractClauseSummary(row);

                  return (
                    <div key={String(id)} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-medium text-gray-900">{truncateWords(title, 10)}</div>
                        <div className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                          {submitStatus}
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-700">
                        <div><span className="text-gray-500">Edited:</span> {edited ? "Yes" : "No"}</div>
                        <div><span className="text-gray-500">LOI:</span> {hasLoi ? "Yes" : "No"}</div>
                        <div><span className="text-gray-500">Sections:</span> {summary.sections}</div>
                        <div><span className="text-gray-500">Clauses:</span> {summary.clauses}</div>
                        <div><span className="text-gray-500">Pending:</span> {summary.pending}</div>
                        <div><span className="text-gray-500">Updated:</span> {safeDate(updated)}</div>
                      </div>

                      <div className="mt-3">
                        <button
                          onClick={() => openDetail(id)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm hover:bg-gray-50"
                        >
                          See details
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Page {page} of {totalPages} • {totalItems} items
              </div>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-gray-200 rounded disabled:opacity-50"
                >
                  Prev
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 border border-gray-200 rounded disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
