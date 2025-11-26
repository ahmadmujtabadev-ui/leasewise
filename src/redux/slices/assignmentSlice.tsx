/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from '@reduxjs/toolkit';
import { ASSIGNMENT_INITIAL_VALUES, mapAssignmentApiToFormValues } from '@/constants/assignmentFormData';
import { AssignmentState } from '@/types/assignments';
import Toast from '@/components/Toast';
import {
  getAssignmentDetailsAsync,
  getAssignmentsAsync,
  saveAssignmentAsync,
  submitAssignmentAsync,
} from '@/services/assignment/asyncThunk';


const initialState: AssignmentState = {
  isLoading: false,
  error: '',
  current: ASSIGNMENT_INITIAL_VALUES,
  lastCreatedId: undefined,
  list: [],
  listLoading: false,
  listError: '',
  details: null,
  detailsLoading: false,
  detailsError: '',
};

export const assignmentSlice = createSlice({
  name: 'assignment',
  initialState,
  reducers: {
    resetAssignment(state) {
      state.current = ASSIGNMENT_INITIAL_VALUES;
      state.error = '';
      state.lastCreatedId = undefined;
      state.details = null;
      state.detailsError = '';
    },
    resetAssignmentList(state) {
      state.list = [];
      state.listError = '';
    },
    resetAssignmentDetails(state) {
      state.details = null;
      state.detailsError = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitAssignmentAsync.pending, (state) => {
        state.isLoading = true;
        state.error = '';
      })
      .addCase(submitAssignmentAsync.fulfilled, (state, action: any) => {
        state.isLoading = false;
        state.current = action.payload.form;
        state.lastCreatedId = action.payload.assignmentId;
        if (action.payload.message) {
          Toast.fire({ icon: 'success', title: action.payload.message });
        } else {
          Toast.fire({ icon: 'success', title: 'Assignment submitted' });
        }
      })
      .addCase(submitAssignmentAsync.rejected, (state, action: any) => {
        state.isLoading = false;
        state.error =
          action.payload || action.error?.message || 'Failed to submit assignment';
        Toast.fire({ icon: 'error', title: state.error });
      })
      .addCase(saveAssignmentAsync.pending, (state) => {
        state.isLoading = true;
        state.error = '';
      })
      .addCase(saveAssignmentAsync.fulfilled, (state, action: any) => {
        state.isLoading = false;
        state.current = action.payload.form;
        state.lastCreatedId = action.payload.assignmentId;
        if (action.payload.message) {
          Toast.fire({ icon: 'success', title: action.payload.message });
        } else {
          Toast.fire({ icon: 'success', title: 'Draft saved' });
        }
      })
      .addCase(saveAssignmentAsync.rejected, (state, action: any) => {
        state.isLoading = false;
        state.error =
          action.payload || action.error?.message || 'Failed to save draft';
        Toast.fire({ icon: 'error', title: state.error });
      })
      .addCase(getAssignmentsAsync.pending, (state) => {
        state.listLoading = true;
        state.listError = '';
      })
      .addCase(getAssignmentsAsync.fulfilled, (state, action: any) => {
        state.listLoading = false;
        state.list = action.payload ?? [];
      })
      .addCase(getAssignmentsAsync.rejected, (state, action: any) => {
        state.listLoading = false;
        state.listError =
          action.payload || action.error?.message || 'Failed to fetch assignments';
        Toast.fire({ icon: 'error', title: state.listError });
      })
      .addCase(getAssignmentDetailsAsync.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = '';
      })
      .addCase(getAssignmentDetailsAsync.fulfilled, (state, action: any) => {
        state.detailsLoading = false;
        const payload = action.payload;
        const assignment =
          payload?.assignment ||
          payload?.data?.assignment ||
          payload ||
          null;
        state.details = assignment;
        if (assignment) {
          state.current = mapAssignmentApiToFormValues(assignment);
        }
      })
      .addCase(getAssignmentDetailsAsync.rejected, (state, action: any) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload || action.error?.message || 'Failed to fetch assignment';
        Toast.fire({ icon: 'error', title: state.detailsError });
      });
  },
});

export const {
  resetAssignment,
  resetAssignmentList,
  resetAssignmentDetails,
} = assignmentSlice.actions;

export const selectAssignment = (state: any) => state.assignment as AssignmentState;

export default assignmentSlice.reducer;
