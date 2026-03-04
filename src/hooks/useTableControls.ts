/* hooks/useTableControls.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for pagination, search, and sort across every
 * list/table page.  Drop-in replacement for the ad-hoc state scattered across
 * 10+ components.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback, useMemo, useEffect } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SortDirection = "asc" | "desc" | null;

export interface SortState {
  field: string | null;
  direction: SortDirection;
}

export interface PaginationMeta {
  /** Total number of records (from API or local array length) */
  totalItems: number;
  totalPages: number;
  currentPage: number;
  /** First record index shown (1-based) */
  showingFrom: number;
  /** Last record index shown (1-based) */
  showingTo: number;
  canPrev: boolean;
  canNext: boolean;
}

export interface TableControlsOptions {
  /** Initial page (default 1) */
  initialPage?: number;
  /** Rows per page (default 10) */
  initialLimit?: number;
  /** Available page-size choices (default [10, 20, 50]) */
  pageSizeOptions?: number[];
  /** Initial sort field */
  initialSortField?: string | null;
  /** Initial sort direction */
  initialSortDirection?: SortDirection;
  /** Debounce delay for search in ms (default 350) */
  searchDebounce?: number;
}

export interface TableControlsReturn<T> {
  // ── Search ──────────────────────────────────────────────────────────────────
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  /** Debounced value — use this when firing API requests */
  debouncedQuery: string;

  // ── Sort ────────────────────────────────────────────────────────────────────
  sort: SortState;
  /** Toggle sort for a field: none → asc → desc → none */
  toggleSort: (field: string) => void;
  /** Set sort imperatively */
  setSort: (field: string | null, direction: SortDirection) => void;

  // ── Pagination ───────────────────────────────────────────────────────────────
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  pageSizeOptions: number[];
  goToNext: () => void;
  goToPrev: () => void;

  // ── Derived / computed ───────────────────────────────────────────────────────
  /**
   * Call this with (totalItems, totalPages?) from your API response —
   * or pass nothing and provide `localData` to use client-side pagination.
   */
  buildMeta: (totalItems: number, totalPages?: number) => PaginationMeta;

  /**
   * Client-side helper: slices + optionally sorts + optionally filters a local
   * array so you don't need a server at all.
   */
  applyToLocal: <R extends Record<string, unknown>>(
    data: R[],
    options?: {
      /** Key to search across (if omitted, searches JSON.stringify of each row) */
      searchKeys?: (keyof R)[];
      /** Custom sort comparator override */
      comparator?: (a: R, b: R, sort: SortState) => number;
    }
  ) => { rows: R[]; meta: PaginationMeta };

  /** Params object ready to spread into an API request */
  apiParams: {
    page: number;
    limit: number;
    search: string;
    sort_by: string | null;
    sort_dir: SortDirection;
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

const DEFAULT_PAGE_SIZES = [10, 20, 50];

export function useTableControls<T = unknown>(
  options: TableControlsOptions = {}
): TableControlsReturn<T> {
  const {
    initialPage = 1,
    initialLimit = 10,
    pageSizeOptions = DEFAULT_PAGE_SIZES,
    initialSortField = null,
    initialSortDirection = null,
    searchDebounce = 350,
  } = options;

  // ── State ──────────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQueryRaw] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSortRaw] = useState<SortState>({
    field: initialSortField,
    direction: initialSortDirection,
  });
  const [page, setPageRaw] = useState(initialPage);
  const [limit, setLimitRaw] = useState(initialLimit);

  // ── Debounce search ────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), searchDebounce);
    return () => clearTimeout(timer);
  }, [searchQuery, searchDebounce]);

  // Reset to page 1 whenever search or sort changes
  useEffect(() => {
    setPageRaw(1);
  }, [debouncedQuery, sort.field, sort.direction]);

  // Reset to page 1 when limit changes
  useEffect(() => {
    setPageRaw(1);
  }, [limit]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const setSearchQuery = useCallback((q: string) => setSearchQueryRaw(q), []);

  const toggleSort = useCallback((field: string) => {
    setSortRaw((prev) => {
      if (prev.field !== field) return { field, direction: "asc" };
      if (prev.direction === "asc") return { field, direction: "desc" };
      if (prev.direction === "desc") return { field: null, direction: null };
      return { field, direction: "asc" };
    });
  }, []);

  const setSort = useCallback((field: string | null, direction: SortDirection) => {
    setSortRaw({ field, direction });
  }, []);

  const setPage = useCallback((p: number) => setPageRaw(p), []);

  const setLimit = useCallback((l: number) => setLimitRaw(l), []);

  const goToNext = useCallback(
    () => setPageRaw((p) => p + 1),
    []
  );

  const goToPrev = useCallback(
    () => setPageRaw((p) => Math.max(1, p - 1)),
    []
  );

  // ── buildMeta ──────────────────────────────────────────────────────────────
  const buildMeta = useCallback(
    (totalItems: number, totalPages?: number): PaginationMeta => {
      const tp = totalPages ?? Math.max(1, Math.ceil(totalItems / limit));
      const safePage = Math.min(page, tp);
      return {
        totalItems,
        totalPages: tp,
        currentPage: safePage,
        showingFrom: totalItems === 0 ? 0 : (safePage - 1) * limit + 1,
        showingTo: Math.min(safePage * limit, totalItems),
        canPrev: safePage > 1,
        canNext: safePage < tp,
      };
    },
    [page, limit]
  );

  // ── applyToLocal ───────────────────────────────────────────────────────────
  const applyToLocal = useCallback(
    <R extends Record<string, unknown>>(
      data: R[],
      opts: {
        searchKeys?: (keyof R)[];
        comparator?: (a: R, b: R, sort: SortState) => number;
      } = {}
    ): { rows: R[]; meta: PaginationMeta } => {
      // 1. Filter
      let filtered = data;
      if (debouncedQuery) {
        const q = debouncedQuery.toLowerCase();
        filtered = data.filter((row) => {
          if (opts.searchKeys?.length) {
            return opts.searchKeys.some((key) =>
              String(row[key] ?? "").toLowerCase().includes(q)
            );
          }
          return JSON.stringify(row).toLowerCase().includes(q);
        });
      }

      // 2. Sort
      if (sort.field && sort.direction) {
        const field = sort.field;
        const dir = sort.direction === "asc" ? 1 : -1;
        filtered = [...filtered].sort((a, b) => {
          if (opts.comparator) return opts.comparator(a, b, sort) * dir;
          const av = String(a[field] ?? "").toLowerCase();
          const bv = String(b[field] ?? "").toLowerCase();
          return av < bv ? -dir : av > bv ? dir : 0;
        });
      }

      // 3. Paginate
      const meta = buildMeta(filtered.length);
      const start = (meta.currentPage - 1) * limit;
      const rows = filtered.slice(start, start + limit);

      return { rows, meta };
    },
    [debouncedQuery, sort, buildMeta, limit]
  );

  // ── apiParams ──────────────────────────────────────────────────────────────
  const apiParams = useMemo(
    () => ({
      page,
      limit,
      search: debouncedQuery,
      sort_by: sort.field,
      sort_dir: sort.direction,
    }),
    [page, limit, debouncedQuery, sort]
  );

  return {
    searchQuery,
    setSearchQuery,
    debouncedQuery,
    sort,
    toggleSort,
    setSort,
    page,
    limit,
    setPage,
    setLimit,
    pageSizeOptions,
    goToNext,
    goToPrev,
    buildMeta,
    applyToLocal,
    apiParams,
  };
}