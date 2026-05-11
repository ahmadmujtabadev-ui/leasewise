/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from "@reduxjs/toolkit";
import type { DocStorageData } from "@/types/docStorage";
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

        // reflect request args into state
        const arg = a?.meta?.arg as { page?: number; page_size?: number } | undefined;
        if (arg?.page) s.page = arg.page;
        if (arg?.page_size) s.pageSize = arg.page_size;
      })
      .addCase(docStorageThunks.fetchDocStorageAsync.rejected, (s, a) => setRejected(s, a))
    builder
      .addCase(docStorageThunks.fetchDashboardAsync.pending, (s) => setPending(s))
      .addCase(docStorageThunks.fetchDashboardAsync.fulfilled, (s, a) => {
        s.isLoading = false;
        s.error = undefined;
        s.data = a.payload;

        // reflect request args into state
        const arg = a?.meta?.arg as { page?: number; page_size?: number } | undefined;
        if (arg?.page) s.page = arg.page;
        if (arg?.page_size) s.pageSize = arg.page_size;
      })
      .addCase(docStorageThunks.fetchDashboardAsync.rejected, (s, a) => setRejected(s, a));


  },
});

export const { clearDocStorageError, setDocStoragePage, setDocStoragePageSize } = docStorageSlice.actions;
export default docStorageSlice.reducer;