/* eslint-disable @typescript-eslint/no-explicit-any */

import Toast from "@/components/Toast";
import {
  deleteAmendmentAsync,
  downloadCertificareExecuteTemplateAsync,
  downloadExecuteTemplateAsync,
  getAmendmentDetailsAsync,
  getAmendmentExecuteAsync,
  getAmendmentsAsync,
  getAmendmentSignatureAsync,
  submitAmendmentAsync,
  updateAmendmentVariablesAsync,
  updateClauseAsync,
  uploadAmendmentFileAsync,
} from "@/services/ammendment/asyncThunk";
import {
  AmendmentRow,
  Amendment,
  AmendmentSignatureData,
  PaginationMeta,
} from "@/services/ammendment/endpoint";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AmendmentDetailsResult {
  amendment: Amendment | null;
  message?: string;
}

interface AmendmentState {
  rows: AmendmentRow[];
  rowsLoading: boolean;
  rowsError: string | null;

  current: Amendment | null;
  currentLoading: boolean;
  currentError: string | null;

  submitLoading: boolean;
  submitError: string | null;

  updateLoading: boolean;
  updateError: string | null;

  deleteLoading: boolean;
  deleteError: string | null;

  clauseUpdateLoading: boolean;
  clauseUpdateError: string | null;

  // upload amendment state
  uploadLoading: boolean;
  uploadError: string | null;
  uploadedAmendment: any | null;
  lastCreatedId: string | null;
  pagination: PaginationMeta;

  // signature
  signatureData: AmendmentSignatureData | null;
  signatureLoading: boolean;
  signatureError: string | null;

  // document download
  documentLoading: boolean;
  documentError: string | null;
  documentBlob: string | null;
  error?: string | null;

}

const initialState: AmendmentState = {
  rows: [],
  rowsLoading: false,
  rowsError: null,
  pagination: { current_page: 1, limit: 10, total_items: 0, total_pages: 1 },

  current: null,
  currentLoading: false,
  currentError: null,

  submitLoading: false,
  submitError: null,

  updateLoading: false,
  updateError: null,

  deleteLoading: false,
  deleteError: null,

  clauseUpdateLoading: false,
  clauseUpdateError: null,

  uploadLoading: false,
  uploadError: null,
  uploadedAmendment: null,
  lastCreatedId: null,

  signatureData: null,
  signatureLoading: false,
  signatureError: null,

  documentLoading: false,
  documentError: null,
  documentBlob: null,

  error: null,

};

const amendmentSlice = createSlice({
  name: "amendment",
  initialState,
  reducers: {
    setCurrentAmendment(state, action: PayloadAction<Amendment | null>) {
      state.current = action.payload;
      state.currentError = null;
    },
    clearAmendmentErrors(state) {
      state.rowsError = null;
      state.currentError = null;
      state.submitError = null;
      state.updateError = null;
      state.deleteError = null;
      state.clauseUpdateError = null;
      state.uploadError = null;
    },
    clearUploadedAmendment(state) {
      state.uploadedAmendment = null;
      state.lastCreatedId = null;
      state.uploadError = null;
    },
    resetAmendmentState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // LIST
    builder
      .addCase(getAmendmentsAsync.pending, (state) => {
        state.rowsLoading = true;
        state.error = null;
      })
      .addCase(getAmendmentsAsync.fulfilled, (state, action) => {
        state.rowsLoading = false;
        state.rows = action.payload.amendments;
        state.pagination = action.payload.pagination;
      })
      .addCase(getAmendmentsAsync.rejected, (state, action) => {
        state.rowsLoading = false;
        state.error = action.payload ?? "Failed to fetch amendments";
      });

    // DETAILS
    builder
      .addCase(getAmendmentDetailsAsync.pending, (state) => {
        state.currentLoading = true;
        state.currentError = null;
      })
      .addCase(getAmendmentDetailsAsync.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload.amendment || null;
      })
      .addCase(getAmendmentDetailsAsync.rejected, (state, action) => {
        state.currentLoading = false;
        state.currentError = action.payload || "Failed to fetch amendment";
      });

    // SUBMIT
    builder
      .addCase(submitAmendmentAsync.pending, (state) => {
        state.submitLoading = true;
        state.submitError = null;
      })
      .addCase(submitAmendmentAsync.fulfilled, (state, action) => {
        state.submitLoading = false;
        state.current = action.payload.amendment || null;
      })
      .addCase(submitAmendmentAsync.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError = action.payload || "Failed to submit amendment";
      });

    // UPLOAD AMENDMENT FILE
    builder
      .addCase(uploadAmendmentFileAsync.pending, (state) => {
        state.uploadLoading = true;
        state.uploadError = null;
        state.uploadedAmendment = null;
      })
      .addCase(uploadAmendmentFileAsync.fulfilled, (state, action) => {
        state.uploadLoading = false;
        state.uploadedAmendment = action.payload.amendment;
        state.lastCreatedId = action.payload.amendmentId;
        const title = action.payload.message || "Amendment file uploaded successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(uploadAmendmentFileAsync.rejected, (state, action) => {
        state.uploadLoading = false;
        state.uploadError =
          action.payload ||
          action.error.message ||
          "Failed to upload amendment file";
        state.uploadedAmendment = null;
        Toast.fire({ icon: "error", title: state.uploadError });
      });

    // DELETE
    builder
      .addCase(deleteAmendmentAsync.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
      })
      .addCase(deleteAmendmentAsync.fulfilled, (state, action) => {
        state.deleteLoading = false;

        const deletedId = action.payload.id;

        // Remove from list (rows) immediately
        state.rows = state.rows.filter(
          (item: any) => item._id !== deletedId && item.id !== deletedId
        );

        Toast.fire({ icon: "success", title: action.payload.message });
      })
      .addCase(deleteAmendmentAsync.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload || "Failed to delete amendment";
        Toast.fire({ icon: "error", title: state.deleteError });
      });

    // CLAUSE UPDATE
    builder
      .addCase(updateClauseAsync.pending, (state) => {
        state.clauseUpdateLoading = true;
        state.clauseUpdateError = null;
      })
      .addCase(updateClauseAsync.fulfilled, (state, action) => {
        state.clauseUpdateLoading = false;
        const updated = action.payload.amendment;
        if (updated) {
          state.current = updated;
        }
      })
      .addCase(updateClauseAsync.rejected, (state, action) => {
        state.clauseUpdateLoading = false;
        state.clauseUpdateError = action.payload || "Failed to update clause";
      });

    // VARIABLES UPDATE
    builder
      .addCase(updateAmendmentVariablesAsync.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateAmendmentVariablesAsync.fulfilled, (state, action) => {
        state.updateLoading = false;
        const updated = action.payload.amendment;
        if (updated) {
          state.current = updated;
        }
      })
      .addCase(updateAmendmentVariablesAsync.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError =
          action.payload || "Failed to update amendment variables";
      });

    // SIGNATURE
    builder
      .addCase(getAmendmentSignatureAsync.pending, (state) => {
        state.signatureLoading = true;
        state.signatureError = null;
      })
      .addCase(getAmendmentSignatureAsync.fulfilled, (state, action) => {
        state.signatureLoading = false;
        state.signatureData = action.payload;
      })
      .addCase(getAmendmentSignatureAsync.rejected, (state, action) => {
        state.signatureLoading = false;
        state.signatureError =
          action.payload || "Failed to fetch signature data";
        state.signatureData = null;
      });

    // EXECUTE SIGNATURE
    builder
      .addCase(getAmendmentExecuteAsync.pending, (state) => {
        state.signatureLoading = true;
        state.signatureError = null;
      })
      .addCase(getAmendmentExecuteAsync.fulfilled, (state, action) => {
        state.signatureLoading = false;
        state.signatureData = action.payload;
      })
      .addCase(getAmendmentExecuteAsync.rejected, (state, action) => {
        state.signatureLoading = false;
        state.signatureError =
          action.payload || "Failed to fetch signature data";
        state.signatureData = null;
      });

    // DOWNLOADS
    builder
      .addCase(downloadExecuteTemplateAsync.pending, (state) => {
        state.documentLoading = true;
        state.documentError = null;
      })
      .addCase(downloadExecuteTemplateAsync.fulfilled, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = action.payload;
        state.documentError = null;
      })
      .addCase(downloadExecuteTemplateAsync.rejected, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = null;
        state.documentError =
          action.payload ||
          action.error.message ||
          "Failed to download document";
        Toast.fire({ icon: "error", title: state.documentError });
      })
      .addCase(downloadCertificareExecuteTemplateAsync.pending, (state) => {
        state.documentLoading = true;
        state.documentError = null;
      })
      .addCase(
        downloadCertificareExecuteTemplateAsync.fulfilled,
        (state, action) => {
          state.documentLoading = false;
          state.documentBlob = action.payload;
          state.documentError = null;
        }
      )
      .addCase(
        downloadCertificareExecuteTemplateAsync.rejected,
        (state, action) => {
          state.documentLoading = false;
          state.documentBlob = null;
          state.documentError =
            action.payload ||
            action.error.message ||
            "Failed to download document";
          Toast.fire({ icon: "error", title: state.documentError });
        }
      );
  },
});

export const {
  setCurrentAmendment,
  clearAmendmentErrors,
  clearUploadedAmendment,
  resetAmendmentState,
} = amendmentSlice.actions;

export default amendmentSlice.reducer;