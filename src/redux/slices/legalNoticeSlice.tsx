/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice } from "@reduxjs/toolkit";
import Toast from "@/components/Toast";
import {
  createLegalNoticeAsync,
  sendLegalNoticeMailAsync,
  resendLegalNoticeMailAsync,
  getLegalNoticesAsync,
  getLegalNoticeSingleAsync,
  downloadCertificaTeNLAsync,
  downloadLNTemplateAsync,
  deleteLegalNoticeAsync,
  uploadLegalNoticeFileAsync,
} from "@/services/legalNotice/asyncThunk";

export interface LegalNoticeState {
  isCreating: boolean;
  isSending: boolean;
  isResending: boolean;
  error: string | null;
  sendError: string | null;
  resendError: string | null;
  lastCreatedId?: string;
  list: any;
  listLoading: boolean;
  listError: string | null;
  selectedLoading: boolean;
  selectedError: string | null;
  selected: any | null;
  total: any;

  // document download state
  documentLoading: boolean;
  documentError: string | null;
  documentBlob: string | null;

  // delete state
  deleteLoading: boolean;
  deleteError: string;

  uploadLoading: boolean;
  uploadError: string;
  uploadedFile: any | null;

}

const initialState: any = {
  uploadLoading: false,
  uploadError: "",
  uploadedFile: null,

  isCreating: false,
  isSending: false,
  isResending: false,
  error: null,
  sendError: null,
  resendError: null,
  lastCreatedId: undefined,
  list: null,
  listLoading: false,
  total: 0,
  listError: null,
  selectedLoading: false,
  selected: null,
  selectedError: null,

  documentLoading: false,
  documentError: null,
  documentBlob: null,

  deleteLoading: false,
  deleteError: "",
};

export const legalNoticeSlice = createSlice({
  name: "legalNotice",
  initialState,
  reducers: {
    resetLegalNotice(state) {
      state.isCreating = false;
      state.isSending = false;
      state.isResending = false;
      state.error = null;
      state.sendError = null;
      state.resendError = null;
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

      state.deleteLoading = false;
      state.deleteError = "";
    },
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
        state.list = action.payload ?? null;

        // optional: keep total mirrored if you still reference state.total somewhere
        state.total = action.payload?.total ?? 0;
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

        // Clear selected when creating a new one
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

      /* -------- RESEND MAIL -------- */
      .addCase(resendLegalNoticeMailAsync.pending, (state) => {
        state.isResending = true;
        state.resendError = null;
      })
      .addCase(resendLegalNoticeMailAsync.fulfilled, (state, action) => {
        state.isResending = false;
        const api = action.payload as any;
        const title =
          api?.message || "Legal notice email resent successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(resendLegalNoticeMailAsync.rejected, (state, action) => {
        state.isResending = false;
        state.resendError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to resend legal notice email";
        Toast.fire({ icon: "error", title: state.resendError });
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
      })

      /* -------- DELETE LEGAL NOTICE -------- */
      .addCase(deleteLegalNoticeAsync.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = "";
      })
      .addCase(deleteLegalNoticeAsync.fulfilled, (state, action) => {
        state.deleteLoading = false;

        const deletedId = action.payload.id;

        // list is always an array in this state
        if (Array.isArray(state.list)) {
          state.list = state.list.filter((item: any) => {
            // Some APIs wrap the notice as { legal: {...} }, others return the object directly
            const legal = item.legal || item;
            const id =
              legal._id ||
              legal.id ||
              legal.legal_notice_id ||
              legal.notice_id;
            return id !== deletedId;
          });
        }

        Toast.fire({ icon: "success", title: action.payload.message });
      })
      .addCase(deleteLegalNoticeAsync.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError =
          (action.payload as string) || "Failed to delete legal notice";
        Toast.fire({ icon: "error", title: state.deleteError });
      })

      /* -------- UPLOAD LEGAL NOTICE FILE -------- */
      .addCase(uploadLegalNoticeFileAsync.pending, (state) => {
        state.uploadLoading = true;
        state.uploadError = "";
      })
      .addCase(uploadLegalNoticeFileAsync.fulfilled, (state, action) => {
        state.uploadLoading = false;

        const api = action.payload as any;
        state.uploadedFile = api?.data ?? api ?? null;

        const title = api?.message || "Legal notice file uploaded successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(uploadLegalNoticeFileAsync.rejected, (state, action) => {
        state.uploadLoading = false;
        state.uploadError =
          (action.payload as string) ||
          action.error.message ||
          "Failed to upload legal notice file";

        Toast.fire({ icon: "error", title: state.uploadError });
      });

  },
});

export const { resetLegalNotice, clearSelectedNotice } =
  legalNoticeSlice.actions;

export const selectLegalNotice = (state: { legalNotice: LegalNoticeState }) =>
  state.legalNotice;

export default legalNoticeSlice.reducer;