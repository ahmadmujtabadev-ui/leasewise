/* eslint-disable @typescript-eslint/no-explicit-any */

// src/redux/slices/dashboardSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  fetchRealLoiDataAsync,
  getDashboardStatsAsync,
  getLoggedInUserAsync,
  getloiDataAsync,
  updateLoggedInUserAsync,
} from "@/services/dashboard/asyncThunk";

export type LeaseSummary = {
  id?: string;
  _id?: string;
  lease_id?: string;
  lease_title?: string;
  title?: string;
  property_address?: string;
  propertyAddress?: string;
  status?: string;
  updatedAt?: string;
  endDate?: string;
  startDate?: string;
  last_updated_date?: string;
  documents?: Array<{ url?: string }>;
  url?: string;
  document_url?: string;
};

export type LoggedInUser = {
  id?: string | Record<string, unknown>;
  _id?: string;

  name?: string;
  fullName?: string;

  email?: string;

  role?: "tenant" | "admin" | "manager" | string;
  verified_email?: boolean;
  social?: boolean;
  blocked?: boolean;
  session_token?: string;
  otp?: number;

  created_at?: string;
  updated_at?: string;
};

export type LoiSummary = {
  id?: string;
  _id?: string;
  title?: string;
  propertyAddress?: string;
  property_address?: string;
  status?: string;
  endDate: number;
  startDate: number;
  submit_status?: string;
  updatedAt?: string;
  createdAt?: string;
  user_name?: string;
  partyInfo?: unknown;
  leaseTerms?: unknown;
  additionalDetails?: unknown;
  propertyDetails?: unknown;
};

type DashboardError = string | null;

export type DashboardData = {
  total_lease?: number;
  total_loi?: number;
  my_lease?: LeaseSummary[];
  my_loi?: LoiSummary[];
  lease_page?: number;
  loi_page?: number;
  lease_limit?: number;
  loi_limit?: number;
};

type DashboardState = {
  totalLease: number;
  totalLOI: number;
  myLeases: LeaseSummary[] | null;
  myLOIs: LoiSummary[] | null;

  isUpdatingUser: boolean;
  updateUserError: DashboardError;

  leasePage: number;
  loiPage: number;
  leaseLimit: number;
  loiLimit: number;

  loggedInUser: LoggedInUser | null;
  isLoadingUser: boolean;
  userError: DashboardError;

  isLoading: boolean; // overall
  isLoadingLeases: boolean;
  isLoadingLOIs: boolean;

  error: DashboardError; // overall
  leaseError: DashboardError;
  loiError: DashboardError;

  isSuccess: boolean;

  lastUpdated: string | null;

  isDownloadingLoi: boolean;
  downloadLoiError: string | null;
  lastFetchedLoiData: unknown | null;
};

const initialState: DashboardState = {
  totalLease: 0,
  totalLOI: 0,
  myLeases: null,
  myLOIs: null,

  isUpdatingUser: false,
  updateUserError: null,

  leasePage: 1,
  loiPage: 1,
  leaseLimit: 5,
  loiLimit: 5,

  loggedInUser: null,
  isLoadingUser: false,
  userError: null,

  isLoading: false,
  isLoadingLeases: false,
  isLoadingLOIs: false,

  error: null,
  leaseError: null,
  loiError: null,

  isSuccess: false,

  lastUpdated: null,

  isDownloadingLoi: false,
  downloadLoiError: null,
  lastFetchedLoiData: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    clearErrors(state) {
      state.error = null;
      state.leaseError = null;
      state.loiError = null;
      state.downloadLoiError = null;
    },
    clearSuccess(state) {
      state.isSuccess = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // =========================
      // ✅ DASHBOARD STATS (paged)
      // =========================
      .addCase(getDashboardStatsAsync.pending, (state, action: any) => {
        state.isLoading = true;
        state.isSuccess = false;
        state.error = null;

        // ✅ determine scope: lease / loi / all
        const scope = action?.meta?.arg?.scope ?? "all";

        if (scope === "lease") {
          state.isLoadingLeases = true;
          state.leaseError = null;
        } else if (scope === "loi") {
          state.isLoadingLOIs = true;
          state.loiError = null;
        } else {
          state.isLoadingLeases = true;
          state.isLoadingLOIs = true;
          state.leaseError = null;
          state.loiError = null;
        }
      })
      .addCase(getDashboardStatsAsync.fulfilled, (state, action: PayloadAction<DashboardData>) => {
        state.isLoading = false;
        state.isLoadingLeases = false;
        state.isLoadingLOIs = false;

        state.isSuccess = true;
        state.error = null;
        state.lastUpdated = new Date().toISOString();

        const data = action.payload;

        state.totalLease = data?.total_lease ?? 0;
        state.totalLOI = data?.total_loi ?? 0;

        state.myLeases = data?.my_lease ?? [];
        state.myLOIs = data?.my_loi ?? [];

        state.leasePage = data?.lease_page ?? 1;
        state.loiPage = data?.loi_page ?? 1;

        state.leaseLimit = data?.lease_limit ?? 5;
        state.loiLimit = data?.loi_limit ?? 5;
      })
      .addCase(getDashboardStatsAsync.rejected, (state, action: any) => {
        state.isLoading = false;
        state.isLoadingLeases = false;
        state.isLoadingLOIs = false;
        state.isSuccess = false;

        const msg = action.payload ?? "Failed to fetch dashboard data";

        // ✅ put error into correct bucket
        const scope = action?.meta?.arg?.scope ?? "all";
        if (scope === "lease") {
          state.leaseError = msg;
        } else if (scope === "loi") {
          state.loiError = msg;
        } else {
          state.error = msg;
          state.leaseError = msg;
          state.loiError = msg;
        }
      })

      // =========================
      // LOI LIST (old flow)
      // =========================
      .addCase(getloiDataAsync.pending, (state) => {
        state.isLoading = true;
        state.loiError = null;
      })
      .addCase(
        getloiDataAsync.fulfilled,
        (state, action: PayloadAction<{ my_loi?: LoiSummary[] } | LoiSummary[]>) => {
          state.isLoading = false;
          state.loiError = null;

          const payload = action.payload;
          state.myLOIs = Array.isArray(payload) ? payload : payload?.my_loi ?? [];
        }
      )
      .addCase(getloiDataAsync.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.isLoading = false;
        state.loiError = action.payload ?? "Failed to fetch LOI data";
      })

      // =========================
      // LOGGED IN USER
      // =========================
      .addCase(getLoggedInUserAsync.pending, (state) => {
        state.isLoadingUser = true;
        state.userError = null;
      })
      .addCase(getLoggedInUserAsync.fulfilled, (state, action: PayloadAction<LoggedInUser>) => {
        state.isLoadingUser = false;
        state.loggedInUser = action.payload;
      })
      .addCase(getLoggedInUserAsync.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.isLoadingUser = false;
        state.userError = action.payload ?? "Failed to fetch logged-in user";
      })

      // =========================
      // UPDATE USER
      // =========================
      .addCase(updateLoggedInUserAsync.pending, (state) => {
        state.isUpdatingUser = true;
        state.updateUserError = null;
      })
      .addCase(updateLoggedInUserAsync.fulfilled, (state, action: PayloadAction<LoggedInUser>) => {
        state.isUpdatingUser = false;
        state.loggedInUser = {
          ...state.loggedInUser,
          ...action.payload,
        };
      })
      .addCase(updateLoggedInUserAsync.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.isUpdatingUser = false;
        state.updateUserError = action.payload ?? "Failed to update profile";
      })

      // =========================
      // DOWNLOAD LOI
      // =========================
      .addCase(fetchRealLoiDataAsync.pending, (state) => {
        state.isDownloadingLoi = true;
        state.downloadLoiError = null;
      })
      .addCase(fetchRealLoiDataAsync.fulfilled, (state, action: PayloadAction<unknown>) => {
        state.isDownloadingLoi = false;
        state.lastFetchedLoiData = action.payload;
      })
      .addCase(fetchRealLoiDataAsync.rejected, (state, action: PayloadAction<string | undefined>) => {
        state.isDownloadingLoi = false;
        state.downloadLoiError = action.payload ?? "Failed to prepare LOI for download";
      });
  },
});

export const { clearErrors, clearSuccess } = dashboardSlice.actions;
export default dashboardSlice.reducer;
