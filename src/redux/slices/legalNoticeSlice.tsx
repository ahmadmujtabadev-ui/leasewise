/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice } from "@reduxjs/toolkit";
import Toast from "@/components/Toast";
import {
  createLegalNoticeAsync,
  sendLegalNoticeMailAsync,
  getLegalNoticesAsync,
  getLegalNoticeSingleAsync,
  downloadCertificaTeNLAsync,
  downloadLNTemplateAsync,
} from "@/services/legalNotice/asyncThunk";

export interface LegalNoticeState {
  isCreating: boolean;
  isSending: boolean;
  error: string | null;
  sendError: string | null;
  lastCreatedId?: string;
  list: any[];
  listLoading: boolean;
  listError: string | null;
  selectedLoading: boolean;
  selectedError: string | null;
  selected: any | null;
  total: any[];

  // document download state
  documentLoading: boolean;
  documentError: string | null;
  documentBlob: string | null;
}

const initialState: LegalNoticeState = {
  isCreating: false,
  isSending: false,
  error: null,
  sendError: null,
  lastCreatedId: undefined,
  list: [],
  listLoading: false,
  total: [],
  listError: null,
  selectedLoading: false,
  selected: null,
  selectedError: null,
  documentLoading: false,
  documentError: null,
  documentBlob: null,
};

export const legalNoticeSlice = createSlice({
  name: "legalNotice",
  initialState,
  reducers: {
    resetLegalNotice(state) {
      state.isCreating = false;
      state.isSending = false;
      state.error = null;
      state.sendError = null;
      state.lastCreatedId = undefined;
      state.list = [];
      state.listLoading = false;
      state.listError = null;

      state.selectedLoading = false;
      state.selected = null;
      state.selectedError = null;

      state.documentLoading = false;
      state.documentError = null;
      state.documentBlob = null;
    },
    // ADD THIS NEW REDUCER
    clearSelectedNotice(state) {
      state.selected = null;
      state.selectedError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* -------- GET ALL -------- */
      .addCase(getLegalNoticesAsync.pending, (state) => {
        state.listLoading = true;
        state.listError = null;
      })
      .addCase(getLegalNoticesAsync.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload ?? [];
      })
      .addCase(getLegalNoticesAsync.rejected, (state, action) => {
        state.listLoading = false;
        state.listError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to fetch legal notices";
        Toast.fire({ icon: "error", title: state.listError });
      })

      /* -------- CREATE -------- */
      .addCase(createLegalNoticeAsync.pending, (state) => {
        state.isCreating = true;
        state.error = null;
        // CLEAR OLD DATA WHEN CREATING NEW NOTICE
        state.selected = null;
        state.selectedError = null;
      })
      .addCase(createLegalNoticeAsync.fulfilled, (state, action) => {
        state.isCreating = false;

        const api = action.payload as any;
        const data = api?.data ?? {};

        const id =
          data.Legal_notice_id ||
          data.legal_notice_id ||
          data["legal_id "] ||
          data.legal_id ||
          undefined;

        state.lastCreatedId = id;

        const title = api?.message || "Legal notice created successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(createLegalNoticeAsync.rejected, (state, action) => {
        state.isCreating = false;
        state.error =
          (action.payload as string) ||
          action.error.message ||
          "Failed to create legal notice";
        Toast.fire({ icon: "error", title: state.error });
      })

      /* -------- SEND MAIL -------- */
      .addCase(sendLegalNoticeMailAsync.pending, (state) => {
        state.isSending = true;
        state.sendError = null;
      })
      .addCase(sendLegalNoticeMailAsync.fulfilled, (state, action) => {
        state.isSending = false;
        const api = action.payload as any;
        const title =
          api?.message || "Legal notice email sent successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(sendLegalNoticeMailAsync.rejected, (state, action) => {
        state.isSending = false;
        state.sendError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to send legal notice email";
        Toast.fire({ icon: "error", title: state.sendError });
      })

      /* -------- GET SINGLE -------- */
      .addCase(getLegalNoticeSingleAsync.pending, (state) => {
        state.selectedLoading = true;
        state.selectedError = null;
      })
      .addCase(getLegalNoticeSingleAsync.fulfilled, (state, action) => {
        state.selectedLoading = false;
        const api = action.payload as any;
        const data = api?.data ?? api ?? null;
        state.selected = data;
      })
      .addCase(getLegalNoticeSingleAsync.rejected, (state, action) => {
        state.selectedLoading = false;
        state.selectedError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to fetch legal notice details";
        Toast.fire({ icon: "error", title: state.selectedError });
      })

      /* -------- DOWNLOAD TEMPLATE -------- */
      .addCase(downloadLNTemplateAsync.pending, (state) => {
        state.documentLoading = true;
        state.documentError = null;
      })
      .addCase(downloadLNTemplateAsync.fulfilled, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = action.payload as string;
        state.documentError = null;
      })
      .addCase(downloadLNTemplateAsync.rejected, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = null;
        state.documentError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to download document";
        Toast.fire({ icon: "error", title: state.documentError });
      })

      /* -------- DOWNLOAD CERTIFICATE -------- */
      .addCase(downloadCertificaTeNLAsync.pending, (state) => {
        state.documentLoading = true;
        state.documentError = null;
      })
      .addCase(downloadCertificaTeNLAsync.fulfilled, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = action.payload as string;
        state.documentError = null;
      })
      .addCase(downloadCertificaTeNLAsync.rejected, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = null;
        state.documentError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to download document";
        Toast.fire({ icon: "error", title: state.documentError });
      });
  },
});

export const { resetLegalNotice, clearSelectedNotice } = legalNoticeSlice.actions;

export const selectLegalNotice = (state: { legalNotice: LegalNoticeState }) =>
  state.legalNotice;

export default legalNoticeSlice.reducer;