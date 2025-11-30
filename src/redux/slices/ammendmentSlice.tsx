/* eslint-disable @typescript-eslint/no-explicit-any */

import { deleteAmendmentAsync, getAmendmentDetailsAsync, getAmendmentsAsync, submitAmendmentAsync, updateAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { AmendmentRow } from "@/services/ammendment/endpoint";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// <-- adjust path if needed

export interface AmendmentDetailsResult {
  amendment: Amendment | null;
  message?: string;
}

interface AmendmentState {
  // List view
  rows: AmendmentRow[];
  rowsLoading: boolean;
  rowsError: string | null;

  // Details view
  current: Amendment | null;
  currentLoading: boolean;
  currentError: string | null;

  // Actions
  submitLoading: boolean;
  submitError: string | null;

  updateLoading: boolean;
  updateError: string | null;

  deleteLoading: boolean;
  deleteError: string | null;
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
};

const amendmentSlice = createSlice({
  name: "amendment",
  initialState,
  reducers: {
    // In case you want to manually set the current amendment from UI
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
        // you can optionally push into rows if API returns list-compatible data
        // state.rows.unshift(mapAmendmentToRow(action.payload.amendment));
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
          // try to keep list in sync if ids match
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
  },
});

export const {
  setCurrentAmendment,
  clearAmendmentErrors,
  resetAmendmentState,
} = amendmentSlice.actions;

export default amendmentSlice.reducer;


// export const { setClauseLoading, setClauseError, resetClauseState } = clauseSlice.actions;
// export const selectClause = (state: any) => state.clause;
// export default clauseSlice.reducer;
