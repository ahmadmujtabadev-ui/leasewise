export type DocType =
  | "all"
  | "leases"
  | "loi"
  | "legal_notices"
  | "amendments"
  | "assignments"
  | "estoppels"
  | "subleases"
  | "evictions";

export type DocPagination = {
  current_page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
};

export type RawDoc = Record<string, string | number | boolean | null | undefined> & {
  _id: string;
  title?: string;
  status?: string;
  submit_status?: string;
  created_at?: string;
  updated_at?: string;
  file_url?: string;
  template_url?: string;
  pdf_url?: string;
};

export type DocBucket = {
  documents: RawDoc[];
  pagination: DocPagination;
};

export type DocStorageSummary = {
  total_documents: number;
  amendments_count: number;
  assignments_count: number;
  estoppels_count: number;
  evictions_count: number;
  leases_count: number;
  legal_notices_count: number;
  loi_count: number;
  subleases_count: number;
};

export type DocStorageDocuments = Partial<Record<Exclude<DocType, "all">, DocBucket>>;

export type DocStorageData = {
  documents: DocStorageDocuments;
  summary: DocStorageSummary;
};

export type DocStorageResponse = {
  status: number;
  message: string;
  success: boolean;
  data: DocStorageData;
};

/** UI-normalized row */
export type UiDocRow = {
  id: string;
  title: string;
  docType: Exclude<DocType, "all">;
  status: string;
  updatedAt: string;
  createdAt: string;
  downloadUrl?: string;
};
