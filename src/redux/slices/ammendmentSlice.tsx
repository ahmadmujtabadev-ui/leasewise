/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  deleteAmendmentAsync,
  getAmendmentDetailsAsync,
  getAmendmentsAsync,
  getAmendmentSignatureAsync,
  submitAmendmentAsync,
  updateAmendmentAsync,
  updateAmendmentVariablesAsync,
  updateClauseAsync
} from "@/services/ammendment/asyncThunk";
import { AmendmentRow, Amendment, AmendmentSignatureData } from "@/services/ammendment/endpoint";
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

  // NEW
  signatureData: AmendmentSignatureData | null;
  signatureLoading: boolean;
  signatureError: string | null;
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

  signatureData: null,          // NEW
  signatureLoading: false,
  signatureError: null,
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
    // ============ GET LIST ============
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

    // ============ GET DETAILS ============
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

    // ============ SUBMIT ============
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

    // ============ UPDATE ============
    builder
      .addCase(updateAmendmentAsync.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateAmendmentAsync.fulfilled, (state, action) => {
        state.updateLoading = false;
        const updated = action.payload.amendment;
        state.current = updated || state.current;

        if (updated) {
          const idx = state.rows.findIndex((r) => r.id === updated._id);
          if (idx !== -1) {
            state.rows[idx] = {
              ...state.rows[idx],
              status: updated.status,
              effectiveDate: updated.effective_date,
            };
          }
        }
      })
      .addCase(updateAmendmentAsync.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload || "Failed to update amendment";
      });

    // ============ DELETE ============
    builder
      .addCase(deleteAmendmentAsync.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
      })
      .addCase(deleteAmendmentAsync.fulfilled, (state, action) => {
        state.deleteLoading = false;
        const deletedId = action.payload;
        state.rows = state.rows.filter((r) => r.id !== deletedId);
        if (state.current && state.current._id === deletedId) {
          state.current = null;
        }
      })
      .addCase(deleteAmendmentAsync.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload || "Failed to delete amendment";
      });

    // ============ UPDATE CLAUSE ============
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

    // ============ GET SIGNATURE DATA ============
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

  },
});

export const {
  setCurrentAmendment,
  clearAmendmentErrors,
  resetAmendmentState,
} = amendmentSlice.actions;

export default amendmentSlice.reducer;