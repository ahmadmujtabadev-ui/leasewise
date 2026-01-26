// src/types/docStorage.ts

export type DocType =
  | "leases"
  | "loi"
  | "legal_notices"
  | "amendments"
  | "assignments"
  | "estoppels"
  | "subleases"
  | "evictions";

// UI filter can be "all"
export type DocTypeFilter = "all" | DocType;

export type DocPagination = {
  current_page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
};

export type DocStorageItem = {
  id: string;
  doc_type: DocType;          // ✅ never null
  created_at: string;
  updated_at: string;
  title: string;
  status: string;
  download_url: string | null;
  meta?: Record<string, unknown>;
};

export type DocStorageSummaryV2 = {
  total_documents: number;
  counts_by_type: Record<DocType, number>;
};

export type DocStorageFiltersV2 = {
  doc_type: DocType | null;   // ✅ API can return null
  q: string;
  date: string | null;
  sort: string;
};

export type DocStorageData = {
  items: DocStorageItem[];
  pagination: DocPagination;
  summary: DocStorageSummaryV2;
  filters: DocStorageFiltersV2;
};

export type DocStorageResponse = {
  status: number;
  message: string;
  success: boolean;
  data: DocStorageData;
};

export type UiDocRow = {
  id: string;
  title: string;
  docType: DocType;
  status: string;
  updatedAt: string;
  createdAt: string;
  downloadUrl?: string | null;
};