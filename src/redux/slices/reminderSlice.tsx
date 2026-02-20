/* eslint-disable @typescript-eslint/no-explicit-any */

import { createRenewalAsync, getRenewalByIdAsync, getRenewalsAsync, updateRenewalTermsAsync } from "@/services/reminder/asyncthunk";
import { RenewalReminder } from "@/services/reminder/endpoints";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// ─── State types ──────────────────────────────────────────────────────────────

interface LoadingState {
  getAll: boolean;
  getById: boolean;
  create: boolean;
  patch: boolean;
  updateTerms: boolean;
}

interface ErrorState {
  getAll: string | null;
  getById: string | null;
  create: string | null;
  patch: string | null;
  updateTerms: string | null;
}

interface RenewalState {
  renewals: RenewalReminder[];
  currentRenewal: RenewalReminder | null;
  loading: LoadingState;
  error: ErrorState;
}

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: RenewalState = {
  renewals: [],
  currentRenewal: null,

  loading: {
    getAll: false,
    getById: false,
    create: false,
    patch: false,
    updateTerms: false,
  },

  error: {
    getAll: null,
    getById: null,
    create: null,
    patch: null,
    updateTerms: null,
  },
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const renewalSlice = createSlice({
  name: "renewal",
  initialState,
  reducers: {
    clearCurrentRenewal: (state) => {
      state.currentRenewal = null;
    },
    setCurrentRenewal: (state, action: PayloadAction<RenewalReminder | null>) => {
      state.currentRenewal = action.payload;
    },
    clearErrors: (state) => {
      state.error = initialState.error;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── GET ALL ────────────────────────────────────────────────────────────
      .addCase(getRenewalsAsync.pending, (state) => {
        state.loading.getAll = true;
        state.error.getAll = null;
      })
      .addCase(getRenewalsAsync.fulfilled, (state, action) => {
        state.loading.getAll = false;
        state.renewals = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getRenewalsAsync.rejected, (state, action) => {
        state.loading.getAll = false;
        state.error.getAll = action.payload || "Failed to fetch renewals";
      })

      // ── GET SINGLE ─────────────────────────────────────────────────────────
      .addCase(getRenewalByIdAsync.pending, (state) => {
        state.loading.getById = true;
        state.error.getById = null;
      })
      .addCase(getRenewalByIdAsync.fulfilled, (state, action) => {
        state.loading.getById = false;
        state.currentRenewal = action.payload;
      })
      .addCase(getRenewalByIdAsync.rejected, (state, action) => {
        state.loading.getById = false;
        state.error.getById = action.payload || "Failed to fetch renewal";
      })

      // ── CREATE ─────────────────────────────────────────────────────────────
      .addCase(createRenewalAsync.pending, (state) => {
        state.loading.create = true;
        state.error.create = null;
      })
      .addCase(createRenewalAsync.fulfilled, (state, action) => {
        state.loading.create = false;
        state.currentRenewal = action.payload;

        const newId = (action.payload as any)?.id ?? (action.payload as any)?._id;
        if (newId) {
          const exists = state.renewals.some(
            (r: any) => (r?.id ?? r?._id) === newId
          );
          if (!exists) state.renewals.unshift(action.payload);
        }
      })
      .addCase(createRenewalAsync.rejected, (state, action) => {
        state.loading.create = false;
        state.error.create = action.payload || "Failed to create renewal";
      })
      // ── UPDATE TERMS ───────────────────────────────────────────────────────
      .addCase(updateRenewalTermsAsync.pending, (state) => {
        state.loading.updateTerms = true;
        state.error.updateTerms = null;
      })
      .addCase(updateRenewalTermsAsync.fulfilled, (state, action) => {
        state.loading.updateTerms = false;

        if (action.payload) {
          state.currentRenewal = {
            ...state.currentRenewal,
            ...action.payload,
          };

          const updatedId = (action.payload as any)?.id ?? (action.payload as any)?._id;
          if (updatedId) {
            const idx = state.renewals.findIndex(
              (r: any) => (r?.id ?? r?._id) === updatedId
            );
            if (idx !== -1) state.renewals[idx] = { ...state.renewals[idx], ...action.payload };
          }
        }
      })
      .addCase(updateRenewalTermsAsync.rejected, (state, action) => {
        state.loading.updateTerms = false;
        state.error.updateTerms = action.payload || "Failed to update renewal terms";
      });
  },
});

export const { clearCurrentRenewal, setCurrentRenewal, clearErrors } = renewalSlice.actions;
export default renewalSlice.reducer;