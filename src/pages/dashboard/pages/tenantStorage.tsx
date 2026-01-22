"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Search, ChevronDown, FileText, Download, ChevronRight, X } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

import type { DocType, UiDocRow } from "@/types/docStorage";
import { fetchDocStorageAsync } from "@/services/docStorage/asyncThunk";
import { selectBucketDocs, selectBucketPagination } from "@/redux/slices/docStorageSlice";

const PRIMARY = "#2D8EEF";

type FolderItem = {
  key: DocType;
  label: string;
  icon: string;
  count: number;
};

function fmtDateTime(iso: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function statusBadgeClass(status: string) {
  const s = (status || "").toLowerCase();
  if (s.includes("submit") || s.includes("signed") || s.includes("complete"))
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s.includes("draft")) return "bg-amber-50 text-amber-700 border-amber-200";
  if (s.includes("expire")) return "bg-rose-50 text-rose-700 border-rose-200";
  if (s.includes("receive")) return "bg-sky-50 text-sky-700 border-sky-200";
  return "bg-slate-50 text-slate-700 border-slate-200";
}

function typePillClass() {
  return "bg-[rgba(45,142,239,0.10)] text-[rgba(45,142,239,1)] border-[rgba(45,142,239,0.25)]";
}

/* ----------------------- small ui helpers ----------------------- */

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
}

function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="p-10 text-center">
      <FileText className="mx-auto mb-4 h-12 w-12 text-gray-300" />
      <div className="text-sm font-semibold text-gray-900">{title}</div>
      {description ? <div className="mt-1 text-sm text-gray-500">{description}</div> : null}
    </div>
  );
}

export default function DocumentStorage() {
  const dispatch = useAppDispatch();
  const { isLoading, error, data, pageSize } = useAppSelector((s) => s.docStorage);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeDocType, setActiveDocType] = useState<DocType>("all");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // ✅ single date filter - API expects YYYY-MM-DD
  const [selectedDate, setSelectedDate] = useState<string>("");

  const [page, setPage] = useState(1);

  // fetch
  useEffect(() => {
    dispatch(
      fetchDocStorageAsync({
        page,
        page_size: pageSize,
        // ✅ only include if selected (avoid sending empty string)
        ...(selectedDate ? { date: selectedDate } : {}),
      }),
    );
  }, [dispatch, page, pageSize, selectedDate]);

  // folders from API summary counts
  const folders: FolderItem[] = useMemo(() => {
    const summary = data?.summary;
    return [
      { key: "all", label: "All Documents", count: summary?.total_documents ?? 0, icon: "/folder.png" },
      { key: "loi", label: "LOIs", count: summary?.loi_count ?? 0, icon: "/document.png" },
      { key: "leases", label: "Leases", count: summary?.leases_count ?? 0, icon: "/lease.png" },
      { key: "amendments", label: "Amendments", count: summary?.amendments_count ?? 0, icon: "/document.png" },
      { key: "assignments", label: "Assignments", count: summary?.assignments_count ?? 0, icon: "/document.png" },
      { key: "legal_notices", label: "Notices", count: summary?.legal_notices_count ?? 0, icon: "/notice.png" },
      { key: "estoppels", label: "Estoppels", count: summary?.estoppels_count ?? 0, icon: "/document.png" },
      { key: "subleases", label: "Subleases", count: summary?.subleases_count ?? 0, icon: "/folder.png" },
      { key: "evictions", label: "Evictions", count: summary?.evictions_count ?? 0, icon: "/folder.png" },
    ];
  }, [data?.summary]);

  // "all" is best-effort (API returns buckets)
  const resolvedType: Exclude<DocType, "all"> = useMemo(() => {
    if (activeDocType !== "all") return activeDocType;

    const candidates: Exclude<DocType, "all">[] = [
      "leases",
      "loi",
      "legal_notices",
      "amendments",
      "estoppels",
      "subleases",
      "assignments",
      "evictions",
    ];
    for (const t of candidates) {
      const bucket = data?.documents?.[t];
      if (bucket?.documents?.length) return t;
    }
    return "leases";
  }, [activeDocType, data?.documents]);

  const rows: UiDocRow[] = useMemo(() => selectBucketDocs(data, resolvedType), [data, resolvedType]);
  const pagination = useMemo(() => selectBucketPagination(data, resolvedType), [data, resolvedType]);

  // client-side search
  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((d) => d.title.toLowerCase().includes(q) || d.status.toLowerCase().includes(q) || d.docType.toLowerCase().includes(q));
  }, [rows, searchTerm]);

  const docTypeOptions = useMemo(
    () =>
      folders.map((f) => ({
        value: f.key,
        label: `${f.label}${typeof f.count === "number" ? ` (${f.count})` : ""}`,
      })),
    [folders],
  );

  const onSelectFolder = (key: DocType) => {
    setActiveDocType(key);
    setPage(1);
  };

  const canPrev = !!pagination?.has_previous && page > 1;
  const canNext = !!pagination?.has_next;

  const totalDocs = data?.summary?.total_documents ?? 0;
  const bucketCount = pagination?.total_items ?? rows.length;

  const isFirstLoad = !data && isLoading;

  // states
  const showNoData = !isLoading && !error && totalDocs === 0;

  const showBucketEmpty = !isLoading && !error && totalDocs > 0 && bucketCount === 0;

  const showNotFound = !isLoading && !error && totalDocs > 0 && bucketCount > 0 && filteredRows.length === 0;

  return (
    <DashboardLayout>
      <div className="min-h-screen overflow-x-hidden">
        {/* Header */}
        <div className="border-b border-gray-200 bg-white px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
          <div className="w-full max-w-none">
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Document Storage</h1>
            <p className="mt-1 text-sm text-gray-600 sm:text-base">Centralized repository for all your legal documents</p>
          </div>
        </div>

        <div className="w-full px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
          <div className="flex w-full max-w-none flex-col gap-4 lg:flex-row lg:gap-6">
            {/* Sidebar */}
            <div className="lg:w-64 lg:flex-shrink-0">
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-3 sm:p-4">
                  <h2 className="text-sm font-semibold text-gray-900 sm:text-base">Folders</h2>
                </div>

                <div className="p-2">
                  {isFirstLoad ? (
                    <div className="space-y-2 p-1">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between rounded-md px-2 py-2">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-4 rounded" />
                            <Skeleton className="h-4 w-28" />
                          </div>
                          <Skeleton className="h-5 w-10 rounded-full" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    folders.map((folder) => {
                      const isSelected = activeDocType === folder.key;
                      return (
                        <div key={folder.key} className="mb-1">
                          <button
                            onClick={() => onSelectFolder(folder.key)}
                            className={[
                              "w-full rounded-md px-2 py-2 text-left transition-colors sm:px-3",
                              "flex items-center justify-between",
                              isSelected ? "bg-[rgba(45,142,239,0.10)]" : "hover:bg-gray-50",
                            ].join(" ")}
                          >
                            <div className="flex min-w-0 flex-1 items-center space-x-2">
                              <Image src={folder.icon} alt="" width={16} height={16} className="h-4 w-4 flex-shrink-0" />
                              <span className={["truncate text-xs font-medium sm:text-sm", isSelected ? "text-[rgba(45,142,239,1)]" : "text-gray-900"].join(" ")}>
                                {folder.label}
                              </span>
                            </div>

                            <span
                              className={[
                                "ml-2 flex-shrink-0 rounded-full px-2 py-1 text-xs",
                                isSelected ? "bg-[rgba(45,142,239,0.15)] text-[rgba(45,142,239,1)]" : "bg-gray-100 text-gray-500",
                              ].join(" ")}
                            >
                              {folder.count}
                            </span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {error ? <div className="border-t border-gray-200 p-3 text-xs text-rose-600">{error}</div> : null}
              </div>
            </div>

            {/* Main */}
            <div className="min-w-0 flex-1">
              {/* Search + Filters */}
              <div className="mb-4 rounded-lg border border-gray-200 bg-white shadow-sm sm:mb-6">
                <div className="p-2 sm:p-4">
                  <div className="space-y-4">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search documents..."
                        className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-[rgba(45,142,239,1)] focus:ring-2 focus:ring-[rgba(45,142,239,0.25)]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        disabled={isFirstLoad}
                      />
                    </div>

                    {/* Mobile toggle */}
                    <div className="sm:hidden">
                      <button
                        onClick={() => setShowMobileFilters((v) => !v)}
                        className="flex w-full items-center justify-between rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                        disabled={isFirstLoad}
                      >
                        <span>Filters</span>
                        <ChevronDown className={`h-4 w-4 transition-transform ${showMobileFilters ? "rotate-180" : ""}`} />
                      </button>
                    </div>

                    {/* Filters */}
                    <div className={`${showMobileFilters ? "block" : "hidden sm:block"}`}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        {/* Doc type */}
                        <div className="w-full sm:w-[260px]">
                          <label className="mb-1 block text-xs font-semibold text-gray-600">Document type</label>

                          {isFirstLoad ? (
                            <Skeleton className="h-10 w-full" />
                          ) : (
                            <select
                              className="w-full rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-[rgba(45,142,239,1)] focus:ring-2 focus:ring-[rgba(45,142,239,0.25)]"
                              value={activeDocType}
                              onChange={(e) => {
                                setActiveDocType(e.target.value as DocType);
                                setPage(1);
                              }}
                            >
                              {docTypeOptions.map((o) => (
                                <option key={o.value} value={o.value}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        {/* ✅ Single Date filter */}
                        <div className="w-full sm:w-[240px]">
                          <label className="mb-1 block text-xs font-semibold text-gray-600">Date</label>

                          {isFirstLoad ? (
                            <Skeleton className="h-10 w-full" />
                          ) : (
                            <div className="relative">
                              <input
                                type="date"
                                className="w-full rounded-md border border-gray-300 px-2 py-2 pr-9 text-sm focus:border-[rgba(45,142,239,1)] focus:ring-2 focus:ring-[rgba(45,142,239,0.25)]"
                                value={selectedDate}
                                onChange={(e) => {
                                  setSelectedDate(e.target.value);
                                  setPage(1);
                                }}
                              />
                              {selectedDate ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedDate("");
                                    setPage(1);
                                  }}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:bg-gray-100"
                                  aria-label="Clear date filter"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              ) : null}
                            </div>
                          )}
                        </div>

                        <div className="flex-1" />

                        {/* Refresh */}
                        {isFirstLoad ? (
                          <Skeleton className="h-10 w-28" />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(
                                fetchDocStorageAsync({
                                  page: 1,
                                  page_size: pageSize,
                                  ...(selectedDate ? { date: selectedDate } : {}),
                                }),
                              )
                            }
                            className="inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                            style={{ backgroundColor: PRIMARY }}
                            disabled={isLoading}
                          >
                            {isLoading ? "Refreshing..." : "Refresh"}
                          </button>
                        )}
                      </div>

                      {!isFirstLoad ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                          <span>
                            Showing bucket: <span className="font-semibold text-gray-800">{resolvedType}</span>
                          </span>
                          {activeDocType === "all" ? <span>(“All” uses best available bucket)</span> : null}
                          {selectedDate ? (
                            <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-700">
                              Date: <span className="font-semibold">{selectedDate}</span>
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <div className="mt-3">
                          <Skeleton className="h-3 w-64" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-3 py-3 sm:px-7 sm:py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-900 sm:text-base">
                      Documents {isFirstLoad ? "" : `(${filteredRows.length})`}
                    </h2>

                    <div className="text-xs text-gray-500 sm:text-sm">
                      {isFirstLoad ? (
                        <Skeleton className="h-4 w-28" />
                      ) : pagination ? (
                        <>
                          Page <span className="font-medium text-gray-800">{pagination.current_page}</span> of{" "}
                          <span className="font-medium text-gray-800">{pagination.total_pages || 1}</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </div>
                  </div>
                </div>

                {/* Desktop/tablet */}
                <div className="hidden md:block">
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-white">
                        <tr className="border-b border-gray-200">
                          <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Document
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Type
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Updated
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-200 bg-white">
                        {isFirstLoad || isLoading ? (
                          Array.from({ length: 8 }).map((_, i) => (
                            <tr key={i}>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <Skeleton className="h-9 w-9 rounded-lg" />
                                  <div className="min-w-0 flex-1">
                                    <Skeleton className="h-4 w-56" />
                                    <Skeleton className="mt-2 h-3 w-32" />
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4">
                                <Skeleton className="h-5 w-16 rounded-full" />
                              </td>
                              <td className="px-4 py-4">
                                <Skeleton className="h-5 w-20 rounded-full" />
                              </td>
                              <td className="px-4 py-4">
                                <Skeleton className="h-4 w-28" />
                              </td>
                              <td className="px-4 py-4 text-right">
                                <Skeleton className="ml-auto h-9 w-24 rounded-md" />
                              </td>
                            </tr>
                          ))
                        ) : showNoData ? (
                          <tr>
                            <td colSpan={5}>
                              <EmptyState title="No documents yet" description="Once documents are created, they’ll appear here." />
                            </td>
                          </tr>
                        ) : showBucketEmpty ? (
                          <tr>
                            <td colSpan={5}>
                              <EmptyState
                                title="No documents in this folder"
                                description="Try switching to another document type from the sidebar or dropdown."
                              />
                            </td>
                          </tr>
                        ) : showNotFound ? (
                          <tr>
                            <td colSpan={5}>
                              <EmptyState title="No results found" description="Try a different keyword, or clear the search." />
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map((doc) => (
                            <tr key={doc.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4">
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-2">
                                    <FileText className="h-4 w-4 text-gray-500" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold text-gray-900">{doc.title}</div>
                                    <div className="mt-0.5 text-xs text-gray-500">ID: {doc.id}</div>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-4">
                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${typePillClass()}`}>
                                  {doc.docType}
                                </span>
                              </td>

                              <td className="px-4 py-4">
                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(doc.status)}`}>
                                  {doc.status || "—"}
                                </span>
                              </td>

                              <td className="px-4 py-4 text-sm text-gray-700">{fmtDateTime(doc.updatedAt)}</td>

                              <td className="px-4 py-4 text-right">
                                {doc.downloadUrl ? (
                                  <a
                                    href={doc.downloadUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50"
                                  >
                                    <Download className="h-4 w-4" />
                                    Download
                                  </a>
                                ) : (
                                  <span className="text-xs text-gray-400">No file</span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile */}
                <div className="divide-y divide-gray-200 md:hidden">
                  {isFirstLoad || isLoading ? (
                    <div className="space-y-3 p-3 sm:p-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="rounded-lg border border-gray-200 p-3">
                          <div className="flex items-start gap-3">
                            <Skeleton className="h-10 w-10 rounded-lg" />
                            <div className="flex-1">
                              <Skeleton className="h-4 w-56" />
                              <div className="mt-2 flex gap-2">
                                <Skeleton className="h-5 w-16 rounded-full" />
                                <Skeleton className="h-5 w-20 rounded-full" />
                              </div>
                              <Skeleton className="mt-2 h-3 w-40" />
                              <Skeleton className="mt-3 h-9 w-28 rounded-md" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : showNoData ? (
                    <EmptyState title="No documents yet" description="Once documents are created, they’ll appear here." />
                  ) : showBucketEmpty ? (
                    <EmptyState title="No documents in this folder" description="Switch to another type from the sidebar or dropdown." />
                  ) : showNotFound ? (
                    <EmptyState title="No results found" description="Try a different keyword, or clear the search." />
                  ) : (
                    filteredRows.map((doc) => (
                      <div key={doc.id} className="p-3 sm:p-4">
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg border border-gray-200 bg-gray-50 p-2">
                            <FileText className="h-5 w-5 text-gray-500" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="break-words text-sm font-semibold text-gray-900">{doc.title}</div>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${typePillClass()}`}>
                                {doc.docType}
                              </span>
                              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(doc.status)}`}>
                                {doc.status || "—"}
                              </span>
                            </div>
                            <div className="mt-2 text-xs text-gray-600">Updated: {fmtDateTime(doc.updatedAt)}</div>

                            <div className="mt-3">
                              {doc.downloadUrl ? (
                                <a
                                  href={doc.downloadUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-white"
                                  style={{ backgroundColor: PRIMARY }}
                                >
                                  <Download className="h-4 w-4" />
                                  Download
                                </a>
                              ) : (
                                <span className="text-xs text-gray-400">No file</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pagination */}
              {!isFirstLoad && pagination ? (
                <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm text-gray-600">
                      Showing{" "}
                      <span className="font-medium text-gray-900">
                        {(pagination.current_page - 1) * pagination.page_size + 1}–
                        {Math.min(pagination.current_page * pagination.page_size, pagination.total_items)}
                      </span>{" "}
                      of <span className="font-medium text-gray-900">{pagination.total_items}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={!canPrev || isLoading}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Previous page"
                      >
                        <ChevronRight className="h-4 w-4 rotate-180" />
                      </button>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700">
                        Page {pagination.current_page} / {pagination.total_pages || 1}
                      </div>

                      <button
                        disabled={!canNext || isLoading}
                        onClick={() => setPage((p) => p + 1)}
                        className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Next page"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              {isLoading && !isFirstLoad ? <div className="mt-3 text-xs text-gray-500">Loading…</div> : null}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
