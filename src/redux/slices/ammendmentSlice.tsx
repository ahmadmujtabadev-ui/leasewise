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
} from "@/services/ammendment/asyncThunk";
import {
  AmendmentRow,
  Amendment,
  AmendmentSignatureData,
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

  // signature
  signatureData: AmendmentSignatureData | null;
  signatureLoading: boolean;
  signatureError: string | null;

  // document download
  documentLoading: boolean;
  documentError: string | null;
  documentBlob: string | null;
}

const initialState: AmendmentState = {
  rows: [],
  rowsLoading: false,
  rowsError: null,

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

  signatureData: null,
  signatureLoading: false,
  signatureError: null,

  documentLoading: false,
  documentError: null,
  documentBlob: "",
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
        state.rowsError = null;
      })
      .addCase(getAmendmentsAsync.fulfilled, (state, action) => {
        state.rowsLoading = false;
        state.rows = action.payload || [];
      })
      .addCase(getAmendmentsAsync.rejected, (state, action) => {
        state.rowsLoading = false;
        state.rowsError = action.payload || "Failed to fetch amendments";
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

    // DELETE
    builder
      .addCase(deleteAmendmentAsync.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = "";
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
        state.documentError = "";
      })
      .addCase(downloadExecuteTemplateAsync.fulfilled, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = action.payload;
        state.documentError = "";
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
        state.documentError = "";
      })
      .addCase(
        downloadCertificareExecuteTemplateAsync.fulfilled,
        (state, action) => {
          state.documentLoading = false;
          state.documentBlob = action.payload;
          state.documentError = "";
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
  resetAmendmentState,
} = amendmentSlice.actions;

export default amendmentSlice.reducer;
