/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from '@reduxjs/toolkit';
import { ASSIGNMENT_INITIAL_VALUES } from '@/constants/assignmentFormData';
import { AssignmentFormValues } from '@/types/assignments';
import { saveAssignmentAsync, submitAssignmentAsync } from '@/services/assignment/asyncThunk';
import Toast from '@/components/Toast';

type AssignmentState = {
  isLoading: boolean;
  error: string;
  current: AssignmentFormValues;
  lastCreatedId?: string;
};

const initialState: AssignmentState = {
  isLoading: false,
  error: '',
  current: ASSIGNMENT_INITIAL_VALUES,
  lastCreatedId: undefined,
};

export const assignmentSlice = createSlice({
  name: 'assignment',
  initialState,
  reducers: {
    resetAssignment(state) {
      state.current = ASSIGNMENT_INITIAL_VALUES;
      state.error = '';
      state.lastCreatedId = undefined;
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
        state.error = action.payload || action.error?.message || 'Failed to submit assignment';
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
        state.error = action.payload || action.error?.message || 'Failed to save draft';
        Toast.fire({ icon: 'error', title: state.error });
      });
  },
});

export const { resetAssignment } = assignmentSlice.actions;

export const selectAssignment = (state: any) => state.assignment as AssignmentState;

export default assignmentSlice.reducer;
