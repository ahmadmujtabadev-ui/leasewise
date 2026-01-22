/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from "@reduxjs/toolkit";
import type { DocStorageData, DocType, UiDocRow, RawDoc, DocPagination } from "@/types/docStorage";
import * as docStorageThunks from "@/services/docStorage/asyncThunk";

type State = {
  isLoading: boolean;
  error?: string;

  data: DocStorageData | null;

  // last request (helps UI)
  page: number;
  pageSize: number;
};

const initialState: State = {
  isLoading: false,
  error: undefined,
  data: null,
  page: 1,
  pageSize: 10,
};

const safeStr = (v: any) => (v === null || v === undefined ? "" : String(v));

const pickDownloadUrl = (d: RawDoc) =>
  d?.file_url || d?.template_url || d?.pdf_url || (d as any)?.document_url || undefined;

const pickStatus = (d: RawDoc) => safeStr(d?.status || d?.submit_status || "—");

const pickTitle = (d: RawDoc) =>
  safeStr(d?.title || (d as any)?.name || (d as any)?.lease_title || (d as any)?.subject || "Untitled");

const pickCreatedAt = (d: RawDoc) => safeStr(d?.created_at || (d as any)?.createdAt || "");
const pickUpdatedAt = (d: RawDoc) => safeStr(d?.updated_at || (d as any)?.updatedAt || pickCreatedAt(d) || "");

export const selectBucketDocs = (data: DocStorageData | null, docType: Exclude<DocType, "all">): UiDocRow[] => {
  const bucket = data?.documents?.[docType];
  const docs = bucket?.documents || [];
  return docs.map((d) => ({
    id: d._id,
    title: pickTitle(d),
    docType,
    status: pickStatus(d),
    createdAt: pickCreatedAt(d),
    updatedAt: pickUpdatedAt(d),
    downloadUrl: pickDownloadUrl(d),
  }));
};

export const selectBucketPagination = (
  data: DocStorageData | null,
  docType: Exclude<DocType, "all">,
): DocPagination | null => {
  return data?.documents?.[docType]?.pagination || null;
};

export const docStorageSlice = createSlice({
  name: "docStorage",
  initialState,
  reducers: {
    clearDocStorageError(state) {
      state.error = undefined;
    },
    setDocStoragePage(state, action: { payload: { page: number } }) {
      state.page = action.payload.page;
    },
    setDocStoragePageSize(state, action: { payload: { pageSize: number } }) {
      state.pageSize = action.payload.pageSize;
    },
  },
  extraReducers: (builder) => {
    const setPending = (s: State) => {
      s.isLoading = true;
      s.error = undefined;
    };
    const setRejected = (s: State, a: any) => {
      s.isLoading = false;
      s.error = (a?.payload as string) || a?.error?.message || "Failed";
    };

    builder
      .addCase(docStorageThunks.fetchDocStorageAsync.pending, (s) => setPending(s))
      .addCase(docStorageThunks.fetchDocStorageAsync.fulfilled, (s, a) => {
        s.isLoading = false;
        s.error = undefined;
        s.data = a.payload;

        // reflect request args into state (optional)
        const arg = a?.meta?.arg as { page?: number; page_size?: number } | undefined;
        if (arg?.page) s.page = arg.page;
        if (arg?.page_size) s.pageSize = arg.page_size;
      })
      .addCase(docStorageThunks.fetchDocStorageAsync.rejected, (s, a) => setRejected(s, a));
  },
});

export const { clearDocStorageError, setDocStoragePage, setDocStoragePageSize } = docStorageSlice.actions;
export default docStorageSlice.reducer;
