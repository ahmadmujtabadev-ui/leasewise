/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice } from "@reduxjs/toolkit";
import {
  AssignmentApi,
  AssignmentDetailsResult,
  AssignmentState,
} from "@/types/assignments";
import {
  ASSIGNMENT_INITIAL_VALUES,
  mapAssignmentApiToFormValues,
} from "@/constants/assignmentFormData";
import Toast from "@/components/Toast";
import {
  deleteAssignmentAsync,
  downloadAssignmentTemplateAsync,
  downloadCertificareAssignmentTemplateAsync,
  getAssignmentDetailsAsync,
  getAssignmentsAsync,
  saveAssignmentAsync,
  submitAssignmentAsync,
  updateClauseStatusAsync,
  updateClauseTextAsync,
  updateUsersDetailsAsync,
  uploadAssignmentFileAsync,
} from "@/services/assignment/asyncThunk";

const initialState: any = {
  isLoading: false,
  error: "",
  current: ASSIGNMENT_INITIAL_VALUES,
  lastCreatedId: undefined,

  // list
  list: [],
  listLoading: false,
  listError: "",

  // details
  details: null,
  detailsLoading: false,
  detailsError: "",

  // delete
  deleteLoading: false,
  deleteError: "",

  // downloads
  documentBlob: "",
  documentLoading: false,
  documentError: "",

  // upload
  uploadLoading: false,
  uploadError: "",
};

const getAssignmentFromResult = (
  payload: AssignmentDetailsResult
): AssignmentApi | null => payload.assignment ?? null;

export const assignmentSlice = createSlice({
  name: "assignment",
  initialState,
  reducers: {
    resetAssignment(state) {
      state.current = ASSIGNMENT_INITIAL_VALUES;
      state.error = "";
      state.lastCreatedId = undefined;
      state.details = null;
      state.detailsError = "";
      state.pagination = initialState.pagination;

    },
    resetAssignmentList(state) {
      state.list = [];
      state.listError = "";
    },
    resetAssignmentDetails(state) {
      state.details = null;
      state.detailsError = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // UPLOAD ASSIGNMENT FILE
      .addCase(uploadAssignmentFileAsync.pending, (state) => {
        state.uploadLoading = true;
        state.uploadError = "";
      })
      .addCase(uploadAssignmentFileAsync.fulfilled, (state, action) => {
        state.uploadLoading = false;
        state.current = action.payload.form;
        state.lastCreatedId = action.payload.assignmentId;
        const title = action.payload.message || "Assignment file uploaded successfully";
        Toast.fire({ icon: "success", title });
      })
      .addCase(uploadAssignmentFileAsync.rejected, (state, action) => {
        state.uploadLoading = false;
        state.uploadError =
          action.payload ||
          action.error.message ||
          "Failed to upload assignment file";
        Toast.fire({ icon: "error", title: state.uploadError });
      })
      .addCase(submitAssignmentAsync.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(submitAssignmentAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.current = action?.payload?.form;
        state.lastCreatedId = action?.payload?.assignmentId;
        const title = action?.payload?.message || "Assignment submitted";
        Toast.fire({ icon: "success", title });
      })
      .addCase(submitAssignmentAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload ||
          action.error.message ||
          "Failed to submit assignment";
        Toast.fire({ icon: "error", title: state.error });
      })
      .addCase(saveAssignmentAsync.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(saveAssignmentAsync.fulfilled, (state, action) => {
        state.isLoading = false;
        state.current = action.payload.form;
        state.lastCreatedId = action.payload.assignmentId;
        const title = action.payload.message || "Draft saved";
        Toast.fire({ icon: "success", title });
      })
      .addCase(saveAssignmentAsync.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload || action.error.message || "Failed to save draft";
        Toast.fire({ icon: "error", title: state.error });
      })

      // .addCase(getEvictionsAsync.pending, (state) => {
      //       state.loading.getEvictions = true;
      //       state.error.getEvictions = null;
      //     })
      //     .addCase(getEvictionsAsync.fulfilled, (state, action) => {
      //       state.loading.getEvictions = false;
      //       state.evictions = action.payload.evictions ?? [];
      //       state.pagination = action.payload.pagination ?? state.pagination;
      //     })
      //     .addCase(getEvictionsAsync.rejected, (state, action) => {
      //       state.loading.getEvictions = false;
      //       state.error.getEvictions = action.payload || "Failed to fetch evictions";
      //     })
      // ============================================
      // GET ASSIGNMENTS
      // ============================================
      .addCase(getAssignmentsAsync.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
        // ✅ Don't clear list here to prevent flickering
        // console.log("⏳ Loading assignments...");
      })
      .addCase(getAssignmentsAsync.fulfilled, (state, action) => {
        // console.log("✅ getAssignmentsAsync.fulfilled - payload:", action.payload);

        state.listLoading = false;

        state.list = action.payload.assignment ?? [];
        state.pagination = action.payload.pagination ?? state.pagination;
      })
      .addCase(getAssignmentsAsync.rejected, (state, action) => {

        state.listLoading = false;
        state.listError = action.payload || action.error.message || "Failed to fetch assignments";

        if (Toast?.fire) {
          Toast.fire({
            icon: "error",
            title: state.listError,
          });
        }
      })
      .addCase(getAssignmentDetailsAsync.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = "";
      })
      .addCase(getAssignmentDetailsAsync.fulfilled, (state, action) => {
        state.detailsLoading = false;
        const payload = action.payload as AssignmentDetailsResult;
        const assignment = getAssignmentFromResult(payload);
        state.details = assignment;
        if (assignment) {
          state.current = mapAssignmentApiToFormValues(assignment);
        }
      })
      .addCase(getAssignmentDetailsAsync.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload ||
          action.error.message ||
          "Failed to fetch assignment";
        Toast.fire({ icon: "error", title: state.detailsError });
      })
      .addCase(updateClauseStatusAsync.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = "";
      })
      .addCase(updateClauseStatusAsync.fulfilled, (state, action) => {
        state.detailsLoading = false;
        const payload = action.payload as AssignmentDetailsResult;
        const assignment = getAssignmentFromResult(payload);
        console.log("assignment 185", assignment)
        state.details = assignment;
        if (assignment) {
          state.current = mapAssignmentApiToFormValues(assignment);
        }
        const title = payload.message || "Clause status updated";
        Toast.fire({ icon: "success", title });
      })
      .addCase(updateClauseStatusAsync.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload ||
          action.error.message ||
          "Failed to update clause status";
        Toast.fire({ icon: "error", title: state.detailsError });
      })
      .addCase(updateUsersDetailsAsync.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = "";
      })
      .addCase(updateUsersDetailsAsync.fulfilled, (state, action) => {
        state.detailsLoading = false;
        const payload = action.payload as AssignmentDetailsResult;
        const assignment = getAssignmentFromResult(payload);
        state.details = assignment;
        if (assignment) {
          state.current = mapAssignmentApiToFormValues(assignment);
        }
        const title = payload.message || "Signer details updated";
        Toast.fire({ icon: "success", title });
      })
      .addCase(updateUsersDetailsAsync.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload ||
          action.error.message ||
          "Failed to update signer details";
        Toast.fire({ icon: "error", title: state.detailsError });
      })
      .addCase(updateClauseTextAsync.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = "";
      })
      .addCase(updateClauseTextAsync.fulfilled, (state, action) => {
        state.detailsLoading = false;
        const payload = action.payload as AssignmentDetailsResult;
        const assignment = getAssignmentFromResult(payload);
        state.details = assignment;
        state.current = mapAssignmentApiToFormValues(assignment);
        const title = payload.message || "Clause text updated";
        Toast.fire({ icon: "success", title });
      })
      .addCase(updateClauseTextAsync.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload ||
          action.error.message ||
          "Failed to update clause text";
        Toast.fire({ icon: "error", title: state.detailsError });
      })
      .addCase(downloadAssignmentTemplateAsync.pending, (state) => {
        state.documentLoading = true;
        state.documentError = "";
      })
      .addCase(downloadAssignmentTemplateAsync.fulfilled, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = action.payload;
        state.documentError = "";
      })
      .addCase(downloadAssignmentTemplateAsync.rejected, (state, action) => {
        state.documentLoading = false;
        state.documentBlob = null;
        state.documentError =
          action.payload ||
          action.error.message ||
          "Failed to download document";
        Toast.fire({ icon: "error", title: state.documentError });
      })
      .addCase(
        downloadCertificareAssignmentTemplateAsync.pending,
        (state) => {
          state.documentLoading = true;
          state.documentError = "";
        }
      )
      .addCase(
        downloadCertificareAssignmentTemplateAsync.fulfilled,
        (state, action) => {
          state.documentLoading = false;
          state.documentBlob = action.payload;
          state.documentError = "";
        }
      )
      .addCase(
        downloadCertificareAssignmentTemplateAsync.rejected,
        (state, action) => {
          state.documentLoading = false;
          state.documentBlob = null;
          state.documentError =
            action.payload ||
            action.error.message ||
            "Failed to download document";
          Toast.fire({ icon: "error", title: state.documentError });
        }
      )
      .addCase(deleteAssignmentAsync.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = "";
      })
      .addCase(deleteAssignmentAsync.fulfilled, (state, action) => {
        state.deleteLoading = false;

        const deletedId = action.payload.id;

        if (Array.isArray(state.list)) {
          state.list = state.list.filter(
            (item: any) =>
              (item._id ?? item.id ?? item.assignmentId) !== deletedId
          );
        } else if (state.list?.assignments) {
          state.list.assignments = state.list.assignments.filter(
            (item: any) =>
              (item._id ?? item.id ?? item.assignmentId) !== deletedId
          );
        }

        Toast.fire({ icon: "success", title: action.payload.message });
      })
      .addCase(deleteAssignmentAsync.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload || "Failed to delete assignment";
        Toast.fire({ icon: "error", title: state.deleteError });
      });
  },
});

export const {
  resetAssignment,
  resetAssignmentList,
  resetAssignmentDetails,
} = assignmentSlice.actions;

export const selectAssignment = (state: { assignment: AssignmentState }) =>
  state.assignment;

export default assignmentSlice.reducer; 