// store/eviction/evictionSlice.ts

import { deleteEvictionAsync, getEvictionByIdAsync, getEvictionsAsync, submitEvictionStep1Async, submitEvictionStep2Async, submitEvictionStep3Async } from '@/services/evicton/asyncthunk';
import { Eviction } from '@/services/evicton/endpoints';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LoadingState {
  getEvictions: boolean;
  getEvictionById: boolean;
  deleteEviction: boolean;
  submitStep1: boolean;
  submitStep2: boolean;
  submitStep3: boolean;
}

interface ErrorState {
  getEvictions: string | null;
  getEvictionById: string | null;
  deleteEviction: string | null;
  submitStep1: string | null;
  submitStep2: string | null;
  submitStep3: string | null;
}

interface EvictionState {
  evictions: Eviction[];
  currentEviction: Eviction | null;
  loading: LoadingState;
  error: ErrorState;
  currentStep: number;
  step3Data: {
    countdown_days?: number;
    days_status?: string;
  } | null;
}

const initialState: EvictionState = {
  evictions: [],
  currentEviction: null,
  loading: {
    getEvictions: false,
    getEvictionById: false,
    deleteEviction: false,
    submitStep1: false,
    submitStep2: false,
    submitStep3: false,
  },
  error: {
    getEvictions: null,
    getEvictionById: null,
    deleteEviction: null,
    submitStep1: null,
    submitStep2: null,
    submitStep3: null,
  },
  currentStep: 1,
  step3Data: null,
};

const evictionSlice = createSlice({
  name: 'eviction',
  initialState,
  reducers: {
    setCurrentStep: (state, action: PayloadAction<number>) => {
      state.currentStep = action.payload;
    },
    clearCurrentEviction: (state) => {
      state.currentEviction = null;
    },
    clearErrors: (state) => {
      state.error = initialState.error;
    },
    resetEvictionFlow: (state) => {
      state.currentEviction = null;
      state.currentStep = 1;
      state.step3Data = null;
      state.error = initialState.error;
    },
    markEvictionCured: (state) => {
      if (state.currentEviction) {
        state.currentEviction.step_3_data = {
          ...state.currentEviction.step_3_data,
          is_cured: true,
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getEvictionsAsync.pending, (state) => {
        state.loading.getEvictions = true;
        state.error.getEvictions = null;
      })
      .addCase(getEvictionsAsync.fulfilled, (state, action) => {
        state.loading.getEvictions = false;
        state.evictions = action.payload;
      })
      .addCase(getEvictionsAsync.rejected, (state, action) => {
        state.loading.getEvictions = false;
        state.error.getEvictions = action.payload || 'Failed to fetch evictions';
      })

      .addCase(getEvictionByIdAsync.pending, (state) => {
        state.loading.getEvictionById = true;
        state.error.getEvictionById = null;
      })
      .addCase(getEvictionByIdAsync.fulfilled, (state, action) => {
        state.loading.getEvictionById = false;
        state.currentEviction = action.payload;
      })
      .addCase(getEvictionByIdAsync.rejected, (state, action) => {
        state.loading.getEvictionById = false;
        state.error.getEvictionById = action.payload || 'Failed to fetch eviction';
      })

      .addCase(deleteEvictionAsync.pending, (state) => {
        state.loading.deleteEviction = true;
        state.error.deleteEviction = null;
      })
      .addCase(deleteEvictionAsync.fulfilled, (state, action) => {
        state.loading.deleteEviction = false;
        state.evictions = state.evictions.filter(e => e.id !== action.payload);
        if (state.currentEviction?.id === action.payload) {
          state.currentEviction = null;
        }
      })
      .addCase(deleteEvictionAsync.rejected, (state, action) => {
        state.loading.deleteEviction = false;
        state.error.deleteEviction = action.payload || 'Failed to delete eviction';
      })

      .addCase(submitEvictionStep1Async.pending, (state) => {
        state.loading.submitStep1 = true;
        state.error.submitStep1 = null;
      })
      .addCase(submitEvictionStep1Async.fulfilled, (state, action) => {
        state.loading.submitStep1 = false;
        state.currentEviction = action.payload;
        state.currentStep = 2;
      })
      .addCase(submitEvictionStep1Async.rejected, (state, action) => {
        state.loading.submitStep1 = false;
        state.error.submitStep1 = action.payload || 'Failed to submit step 1';
      })

      .addCase(submitEvictionStep2Async.pending, (state) => {
        state.loading.submitStep2 = true;
        state.error.submitStep2 = null;
      })
      .addCase(submitEvictionStep2Async.fulfilled, (state, action) => {
        state.loading.submitStep2 = false;
        state.currentEviction = action.payload;
        state.currentStep = 3;
      })
      .addCase(submitEvictionStep2Async.rejected, (state, action) => {
        state.loading.submitStep2 = false;
        state.error.submitStep2 = action.payload || 'Failed to submit step 2';
      })

      .addCase(submitEvictionStep3Async.pending, (state) => {
        state.loading.submitStep3 = true;
        state.error.submitStep3 = null;
      })
      .addCase(submitEvictionStep3Async.fulfilled, (state, action) => {
        state.loading.submitStep3 = false;
        state.step3Data = {
          countdown_days: action.payload.day,
          days_status: action.payload.days_status,
        };
        state.currentStep = 4;
      })
      .addCase(submitEvictionStep3Async.rejected, (state, action) => {
        state.loading.submitStep3 = false;
        state.error.submitStep3 = action.payload || 'Failed to submit step 3';
      });
  },
});

export const {
  setCurrentStep,
  clearCurrentEviction,
  clearErrors,
  resetEvictionFlow,
  markEvictionCured,
} = evictionSlice.actions;

export default evictionSlice.reducer;