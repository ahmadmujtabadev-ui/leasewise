/* components/ui/TableControls.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Drop-in search bar + pagination bar that consumes the useTableControls hook.
 * Designed to match the existing blue/gray dashboard aesthetic.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React from "react";
import { SortState, PaginationMeta } from "@/hooks/useTableControls";

// ─── Icons (inline SVG — no extra deps) ──────────────────────────────────────

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const ChevronFirstIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m11 17-5-5 5-5" /><path d="M18 17l-5-5 5-5" />
  </svg>
);

const ChevronLastIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m13 17 5-5-5-5" /><path d="M6 17l5-5-5-5" />
  </svg>
);

export const SortIcon = ({ field, sort }: { field: string; sort: SortState }) => {
  const isActive = sort.field === field;
  const isAsc = isActive && sort.direction === "asc";
  const isDesc = isActive && sort.direction === "desc";

  return (
    <span className="inline-flex flex-col ml-1.5 gap-px" aria-hidden>
      <svg width="8" height="5" viewBox="0 0 8 5" fill="none">
        <path d="M4 0L7.46 4.5H0.54L4 0Z" fill={isAsc ? "#2563eb" : "#d1d5db"} />
      </svg>
      <svg width="8" height="5" viewBox="0 0 8 5" fill="none">
        <path d="M4 5L0.54.5H7.46L4 5Z" fill={isDesc ? "#2563eb" : "#d1d5db"} />
      </svg>
    </span>
  );
};

// ─── SearchBar ────────────────────────────────────────────────────────────────

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Search…",
  className = "",
}) => (
  <div className={`relative flex items-center ${className}`}>
    <span className="absolute left-3 text-gray-400 pointer-events-none">
      <SearchIcon />
    </span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="
        w-full pl-9 pr-8 py-2 text-sm
        border border-gray-200 rounded-lg
        bg-white text-gray-800 placeholder-gray-400
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
        transition-shadow duration-150
      "
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange("")}
        className="absolute right-2.5 text-gray-400 hover:text-gray-600 transition-colors"
        aria-label="Clear search"
      >
        <XIcon />
      </button>
    )}
  </div>
);

// ─── Pagination ───────────────────────────────────────────────────────────────

interface PaginationProps {
  meta: PaginationMeta;
  limit: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  meta,
  limit,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onLimitChange,
  className = "",
}) => {
  const { totalItems, totalPages, currentPage, showingFrom, showingTo, canPrev, canNext } = meta;

  // ── Page number buttons (window of max 5) ──────────────────────────────────
  const pageNumbers = React.useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

    const pages: (number | "…")[] = [];
    const delta = 2;
    const left = currentPage - delta;
    const right = currentPage + delta;

    // Always show first
    pages.push(1);
    if (left > 2) pages.push("…");

    for (let p = Math.max(2, left); p <= Math.min(totalPages - 1, right); p++) {
      pages.push(p);
    }

    if (right < totalPages - 1) pages.push("…");
    // Always show last
    pages.push(totalPages);
    return pages;
  }, [totalPages, currentPage]);

  const NavBtn = ({
    onClick,
    disabled,
    children,
    label,
  }: {
    onClick: () => void;
    disabled: boolean;
    children: React.ReactNode;
    label: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="
        flex items-center justify-center w-8 h-8 rounded-md
        border border-gray-200 bg-white text-gray-500
        hover:bg-gray-50 hover:text-gray-700 hover:border-gray-300
        disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-500 disabled:hover:border-gray-200
        transition-all duration-150 text-sm font-medium
      "
    >
      {children}
    </button>
  );

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4 ${className}`}>
      {/* ── Left: count summary ── */}
      <p className="text-sm text-gray-500 text-center sm:text-left shrink-0">
        {totalItems === 0 ? (
          "No results"
        ) : (
          <>
            Showing{" "}
            <span className="font-semibold text-gray-700">{showingFrom}–{showingTo}</span>
            {" "}of{" "}
            <span className="font-semibold text-gray-700">{totalItems}</span>
          </>
        )}
      </p>

      {/* ── Right: controls ── */}
      <div className="flex items-center justify-center sm:justify-end gap-2 flex-wrap">
        {/* First */}
        <NavBtn
          onClick={() => onPageChange(1)}
          disabled={!canPrev}
          label="First page"
        >
          <ChevronFirstIcon />
        </NavBtn>

        {/* Prev */}
        <NavBtn
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!canPrev}
          label="Previous page"
        >
          <ChevronLeftIcon />
        </NavBtn>

        {/* Page number pills */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((p, i) =>
            p === "…" ? (
              <span
                key={`ellipsis-${i}`}
                className="w-8 h-8 flex items-center justify-center text-sm text-gray-400 select-none"
              >
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p as number)}
                aria-current={p === currentPage ? "page" : undefined}
                className={`
                  w-8 h-8 rounded-md text-sm font-medium transition-all duration-150
                  ${p === currentPage
                    ? "bg-[#2D8EEF] text-white border border-[#2D8EEF] shadow-sm shadow-blue-200"
                    : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-800 hover:border-gray-300"
                  }
                `}
              >
                {p}
              </button>
            )
          )}
        </div>

        {/* Next */}
        <NavBtn
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!canNext}
          label="Next page"
        >
          <ChevronRightIcon />
        </NavBtn>

        {/* Last */}
        <NavBtn
          onClick={() => onPageChange(totalPages)}
          disabled={!canNext}
          label="Last page"
        >
          <ChevronLastIcon />
        </NavBtn>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block" />

        {/* Page size select */}
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="
            h-8 px-2 pr-7 text-sm border border-gray-200 rounded-md
            bg-white text-gray-600
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            transition-shadow duration-150 cursor-pointer appearance-none
            bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%236b7280%22%20stroke-width%3D%222%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')]
            bg-no-repeat bg-[right_0.4rem_center]
          "
          aria-label="Rows per page"
        >
          {pageSizeOptions.map((n) => (
            <option key={n} value={n}>
              {n} / page
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

// ─── Combined toolbar (search + optional slot + pagination) ──────────────────

interface TableToolbarProps {
  /** SearchBar props */
  searchValue: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  /** Optional right-side content (e.g. filter dropdowns, export button) */
  actions?: React.ReactNode;
  /** Pagination */
  meta: PaginationMeta;
  limit: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  actions,
  meta,
  limit,
  pageSizeOptions,
  onPageChange,
  onLimitChange,
}) => (
  <>
    {/* Top bar: search + actions */}
    <div className="flex flex-col sm:flex-row gap-3 mb-4">
      <SearchBar
        value={searchValue}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        className="flex-1"
      />
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>

    {/* Bottom bar: pagination */}
    <Pagination
      meta={meta}
      limit={limit}
      pageSizeOptions={pageSizeOptions}
      onPageChange={onPageChange}
      onLimitChange={onLimitChange}
    />
  </>
);