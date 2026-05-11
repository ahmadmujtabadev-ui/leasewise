/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  uploadLeaseAsync,
  submitLeaseAsync,
  getallUserLeasesAsync,
  getUserLeasesAsync,
  getClauseDetailsAsync,
  updateClauseCurrentVersionAsync,
  acceptClauseSuggestionAsync,
  getLeaseDetailsById,
  approveLoiClauseApi,
  rejectLoiClauseApi,
  updateLandlordClauseCurrentVersionAsync,
  bulkApproveLowRiskAsync,
  deleteLeaseAsync,
  getDraftLeasesAsync,

  // ✅ ADD THIS
  uploadExhibitsAsync,
} from "@/services/lease/asyncThunk";
import Toast from "@/components/Toast";

type LeaseItem = {
  lease_id: string | number;
  lease_title: string;
  id?: string | number;
};

// type LeaseList = {
//   my_lease: LeaseItem[];
//   meta?: Record<string, any>;
// };

type CurrentLease = Record<string, any>;

// ✅ NEW: Admin misc state
// type AdminMisc = {
//   exhibit_data_id: string; // store id after upload
//   confidentiality_required: boolean;
// };

// type LeaseState = {
//   isLoading: boolean;
//   submitSuccess: boolean;
//   hasFetched: boolean;
//   updateSuccess: boolean;
//   deleteSuccess: boolean;
//   leaseError: string;
//   currentLease: CurrentLease;
//   leaseList: LeaseList | null;
//   metaData: Record<string, any>;
//   filters: Record<string, any>;
//   loadMore: boolean;

//   // ✅ NEW
//   adminMisc: AdminMisc;
// };

const initialState: any = {
  isLoading: false,
  submitSuccess: false,
  hasFetched: false,
  updateSuccess: false,
  bulkApproveLowRiskLoading: false,
  deleteSuccess: false,
  leaseError: "",
  currentLease: null,
  leaseList: {
    my_lease: [],
  },
  metaData: {},
  filters: {},
  loadMore: false,

  // ✅ NEW DEFAULTS
  adminMisc: {
    exhibit_data_id: "",
    confidentiality_required: false,
  },
};

// ✅ helper to safely extract exhibit_data_id from any backend shape
const extractExhibitDataId = (payload: any): string => {
  return (
    payload?.data?.exhibit_data_id ||
    payload?.exhibit_data_id ||
    payload?.data?.exhibitDataId ||
    payload?.exhibitDataId ||
    ""
  );
};

export const leaseSlice = createSlice({
  name: "lease",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.leaseError = action.payload;
    },

    // ✅ NEW reducers for admin misc
    setExhibitDataId: (state, action: PayloadAction<string>) => {
      state.adminMisc.exhibit_data_id = action.payload || "";
    },
    setConfidentialityRequired: (state, action: PayloadAction<boolean>) => {
      state.adminMisc.confidentiality_required = !!action.payload;
    },
    clearAdminMisc: (state) => {
      state.adminMisc.exhibit_data_id = "";
      state.adminMisc.confidentiality_required = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Submit Lease (JSON)
      .addCase(submitLeaseAsync.pending, (state) => {
        state.isLoading = true;
        state.submitSuccess = false;
        state.leaseError = "";
      })
      .addCase(submitLeaseAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.submitSuccess = true;
        state.currentLease = (action.payload as any) ?? state.currentLease;
        Toast.fire({ icon: "success", title: "Lease submitted successfully!" });
      })
      .addCase(submitLeaseAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.submitSuccess = false;
        state.leaseError = (action.payload as string) ?? "Lease submission failed";
        Toast.fire({ icon: "error", title: state.leaseError });
      })

      // .addCase(deleteLeaseAsync.pending, (state) => {
      //   state.isLoading = true;
      //   state.leaseError = "";
      // })
      // .addCase(deleteLeaseAsync.fulfilled, (state, action) => {
      //   state.isLoading = false;
      //   state.deleteSuccess = true;

      //   const id = action.payload?.id;
      //   // console.log("id", id);
      //   if (id && state.leaseList) {
      //     state.leaseList.my_lease = state.leaseList.my_lease.filter((r: any) => r.id !== id);
      //   }
      // })
      // .addCase(deleteLeaseAsync.rejected, (state, action) => {
      //   state.isLoading = false;

      //   const message =
      //     action.payload || action.error.message || "Delete failed";

      //   state.leaseError = message;

      //   Toast.fire({ icon: "error", title: message });
      // })

      .addCase(deleteLeaseAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
        state.deleteSuccess = false;
      })
      .addCase(deleteLeaseAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.deleteSuccess = true;

        const argId = (action.meta as any)?.arg as string | undefined;

        const payloadId =
          (action.payload as any)?.id ||
          (action.payload as any)?._id ||
          (action.payload as any)?.data?.id ||
          (action.payload as any)?.data?._id;

        const id = argId || payloadId;
        if (!id) return;

        const current = state.leaseList?.my_lease;

        if (state.leaseList) {
          state.leaseList.my_lease = Array.isArray(current)
            ? current.filter((r: any) => (r?._id || r?.id) !== id)
            : [];
        }
      })
      .addCase(deleteLeaseAsync.rejected, (state, action) => {
        state.isLoading = false;

        const message = (action.payload as any) || action.error.message || "Delete failed";
        state.leaseError = message;

        Toast.fire({ icon: "error", title: message });
      })

      // Upload Lease (multipart)
      .addCase(uploadLeaseAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
      })
      .addCase(uploadLeaseAsync.fulfilled, (state) => {
        state.isLoading = false;
        state.submitSuccess = true;
        Toast.fire({ icon: "success", title: "Lease uploaded successfully!" });
      })
      .addCase(uploadLeaseAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.leaseError = (action?.payload as string) ?? "Upload failed";
        Toast.fire({ icon: "error", title: state.leaseError });
      })

      .addCase(getUserLeasesAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
      })
      .addCase(getUserLeasesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload = action.payload as any;
        const my_lease: LeaseItem[] = Array.isArray(payload)
          ? payload
          : payload?.leases ?? payload?.my_lease ?? payload?.data ?? [];
        const meta = payload?.meta ?? {};
        state.leaseList = { my_lease, meta };
        state.metaData = meta;
      })
      .addCase(getUserLeasesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.leaseError = (action.payload as string) ?? "Failed to fetch leases";
      })

      .addCase(getallUserLeasesAsync.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getallUserLeasesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaseList = action.payload; // <-- { leases, pagination }
      })
      .addCase(getallUserLeasesAsync.rejected, (state, action: any) => {
        state.isLoading = false;
        state.leaseError = action.payload ?? "Failed to fetch leases";
      })

      .addCase(getClauseDetailsAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
      })
      .addCase(getClauseDetailsAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLease = action.payload as CurrentLease;
      })
      .addCase(getClauseDetailsAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.leaseError = (action.payload as string) ?? "Failed to fetch clause details";
      })
      .addCase(getLeaseDetailsById.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";

        // clear old lease immediately so previous clauses do not flash
        state.currentLease = initialState.currentLease;
      })
      .addCase(getLeaseDetailsById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaseError = "";
        state.currentLease = action.payload as CurrentLease;
      })
      .addCase(getLeaseDetailsById.rejected, (state, action) => {
        state.isLoading = false;
        state.currentLease = initialState.currentLease;
        state.leaseError = (action.payload as string) ?? "Failed to fetch lease";
      })

      .addCase(bulkApproveLowRiskAsync.pending, (state) => {
        state.bulkApproveLowRiskLoading = true;
        state.leaseError = "";
      })
      .addCase(bulkApproveLowRiskAsync.fulfilled, (state, action) => {
        state.bulkApproveLowRiskLoading = false;

        const message =
          (action.payload as any)?.response?.data?.message ||
          (action.payload as any)?.response?.message ||
          "Low risk clauses approved successfully";
        Toast.fire({ icon: "success", title: message });
      })
      .addCase(bulkApproveLowRiskAsync.rejected, (state, action) => {
        state.bulkApproveLowRiskLoading = false;
        state.leaseError = (action.payload as string) ?? "Failed to approve low risk clauses";
        Toast.fire({ icon: "error", title: state.leaseError });
      })

      .addCase(updateClauseCurrentVersionAsync.fulfilled, (state, action) => {
        const { clause_key, details } = action.payload as { clause_key: string; details: string };
        const history = state.currentLease?.data?.history;
        if (history?.[clause_key]) {
          history[clause_key] = {
            ...history[clause_key],
            current_version: details,
            status: "pending",
          };
        }
      })
      .addCase(updateClauseCurrentVersionAsync.rejected, (state, action) => {
        Toast.fire({ icon: "error", title: (action.payload as string) ?? "Failed to save clause" });
      })

      .addCase(updateLandlordClauseCurrentVersionAsync.fulfilled, (state, action) => {
        const { clause_key, details } = action.payload as { clause_key: string; details: string };
        const history = state.currentLease?.data?.history;
        if (history?.[clause_key]) {
          history[clause_key] = {
            ...history[clause_key],
            current_version: details,
            status: "pending",
          };
        }
      })
      .addCase(updateLandlordClauseCurrentVersionAsync.rejected, (state, action) => {
        Toast.fire({ icon: "error", title: (action.payload as string) ?? "Failed to save clause" });
      })

      .addCase(acceptClauseSuggestionAsync.fulfilled, (state, action) => {
        const { clause_key, details } = action.payload as any;
        const history = (state.currentLease as any)?.data?.history;
        if (history && history[clause_key]) {
          history[clause_key] = {
            ...history[clause_key],
            current_version: details,
            status: "approved",
          };
        }
        Toast.fire({ icon: "success", title: "AI suggestion accepted successfully!" });
      })
      .addCase(acceptClauseSuggestionAsync.rejected, (state, action) => {
        Toast.fire({ icon: "error", title: (action.payload as string) ?? "Failed to accept suggestion" });
      })

      .addCase(approveLoiClauseApi.fulfilled, (state, action) => {
        const { clause_key, details } = action.payload as any;
        const history = (state.currentLease as any)?.data?.history;
        if (history && history[clause_key]) {
          history[clause_key] = {
            ...history[clause_key],
            current_version: details,
            status: "approved",
          };
        }
        Toast.fire({ icon: "success", title: "Clause approved" });
      })
      .addCase(approveLoiClauseApi.rejected, (state, action) => {
        Toast.fire({ icon: "error", title: (action.payload as string) ?? "Failed to approve clause" });
      })

      .addCase(rejectLoiClauseApi.fulfilled, (state, action) => {
        const { clause_key, details } = action.payload as any;
        const history = (state.currentLease as any)?.data?.history;
        if (history && history[clause_key]) {
          history[clause_key] = {
            ...history[clause_key],
            current_version: details,
            status: "rejected",
          };
        }
        Toast.fire({ icon: "success", title: "Clause rejected" });
      })
      .addCase(rejectLoiClauseApi.rejected, (state, action) => {
        Toast.fire({ icon: "error", title: (action.payload as string) ?? "Failed to reject clause" });
      })

      // Draft leases
      .addCase(getDraftLeasesAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
      })
      .addCase(getDraftLeasesAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        const payload = action.payload as any;
        const my_lease: any[] = Array.isArray(payload) ? payload : payload?.my_lease ?? payload?.data ?? [];
        state.leaseList = { my_lease };
      })
      .addCase(getDraftLeasesAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.leaseError = action.payload as string;
      })

      // ✅ NEW: Upload Exhibits (store exhibit_data_id in slice)
      .addCase(uploadExhibitsAsync.pending, (state) => {
        state.isLoading = true;
        state.leaseError = "";
      })
      .addCase(uploadExhibitsAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaseError = "";

        const exhibitId = extractExhibitDataId(action.payload);
        if (exhibitId) {
          state.adminMisc.exhibit_data_id = exhibitId;
        }
        // Note: confidentiality_required remains controlled by UI/checkbox reducer
      })
      .addCase(uploadExhibitsAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.leaseError = (action.payload as string) ?? "Failed to upload exhibits";
      });
  },
});

export const {
  setLoading,
  setError,

  // ✅ export new actions
  setExhibitDataId,
  setConfidentialityRequired,
  clearAdminMisc,
} = leaseSlice.actions;

export const selectLease = (state: any) => state.lease;
export default leaseSlice.reducer;
