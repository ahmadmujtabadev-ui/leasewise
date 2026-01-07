/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  getEstoppelsAsync,
  getEstoppelByIdAsync,
  deleteEstoppelAsync,
  submitEstoppelAsync,
  uploadEstoppelAsync,
  downloadEstoppelAsync,
} from "@/services/estoppel/asyncthunk";
import { Estoppel } from "@/services/estoppel/endpoint";

interface LoadingState {
  getEstoppels: boolean;
  getEstoppelById: boolean;
  deleteEstoppel: boolean;
  submitEstoppel: boolean;
  uploadEstoppel: boolean;
  downloadEstoppel: boolean;
}

interface ErrorState {
  getEstoppels: string | null;
  getEstoppelById: string | null;
  deleteEstoppel: string | null;
  submitEstoppel: string | null;
  uploadEstoppel: string | null;
  downloadEstoppel: string | null;
}

interface EstoppelState {
  estoppels: Estoppel[];
  currentEstoppel: Estoppel | null;

  loading: LoadingState;
  error: ErrorState;

  download: {
    estoppel_id?: string | null;
    download_url?: string | null;
  };
}

const initialState: EstoppelState = {
  estoppels: [],
  currentEstoppel: null,

  loading: {
    getEstoppels: false,
    getEstoppelById: false,
    deleteEstoppel: false,
    submitEstoppel: false,
    uploadEstoppel: false,
    downloadEstoppel: false,
  },

  error: {
    getEstoppels: null,
    getEstoppelById: null,
    deleteEstoppel: null,
    submitEstoppel: null,
    uploadEstoppel: null,
    downloadEstoppel: null,
  },

  download: {
    estoppel_id: null,
    download_url: null,
  },
};

const estoppelSlice = createSlice({
  name: "estoppel",
  initialState,
  reducers: {
    clearCurrentEstoppel: (state) => {
      state.currentEstoppel = null;
    },
    clearErrors: (state) => {
      state.error = initialState.error;
    },
    clearDownload: (state) => {
      state.download = initialState.download;
    },
    setCurrentEstoppel: (state, action: PayloadAction<Estoppel | null>) => {
      state.currentEstoppel = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // --------------------
      // GET LIST
      // --------------------
      .addCase(getEstoppelsAsync.pending, (state) => {
        state.loading.getEstoppels = true;
        state.error.getEstoppels = null;
      })
      .addCase(getEstoppelsAsync.fulfilled, (state, action) => {
        state.loading.getEstoppels = false;
        state.estoppels = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getEstoppelsAsync.rejected, (state, action) => {
        state.loading.getEstoppels = false;
        state.error.getEstoppels = action.payload || "Failed to fetch estoppels";
      })

      // --------------------
      // GET SINGLE
      // --------------------
      .addCase(getEstoppelByIdAsync.pending, (state) => {
        state.loading.getEstoppelById = true;
        state.error.getEstoppelById = null;
      })
      .addCase(getEstoppelByIdAsync.fulfilled, (state, action) => {
        state.loading.getEstoppelById = false;
        state.currentEstoppel = action.payload;
      })
      .addCase(getEstoppelByIdAsync.rejected, (state, action) => {
        state.loading.getEstoppelById = false;
        state.error.getEstoppelById = action.payload || "Failed to fetch estoppel";
      })

      // --------------------
      // DELETE
      // --------------------
      .addCase(deleteEstoppelAsync.pending, (state) => {
        state.loading.deleteEstoppel = true;
        state.error.deleteEstoppel = null;
      })
      .addCase(deleteEstoppelAsync.fulfilled, (state, action) => {
        state.loading.deleteEstoppel = false;

        const id = action.payload.id;
        state.estoppels = state.estoppels.filter((e: any) => (e?.id ?? e?._id) !== id);

        if ((state.currentEstoppel as any)?.id === id || (state.currentEstoppel as any)?._id === id) {
          state.currentEstoppel = null;
        }
      })
      .addCase(deleteEstoppelAsync.rejected, (state, action) => {
        state.loading.deleteEstoppel = false;
        state.error.deleteEstoppel = action.payload || "Failed to delete estoppel";
      })

      // --------------------
      // SUBMIT
      // --------------------
      .addCase(submitEstoppelAsync.pending, (state) => {
        state.loading.submitEstoppel = true;
        state.error.submitEstoppel = null;
      })
      .addCase(submitEstoppelAsync.fulfilled, (state, action) => {
        state.loading.submitEstoppel = false;
        state.currentEstoppel = action.payload;

        // optionally push into list if you want immediate appearance
        const createdId = (action.payload as any)?.id ?? (action.payload as any)?._id;
        if (createdId) {
          const exists = state.estoppels.some((e: any) => (e?.id ?? e?._id) === createdId);
          if (!exists) state.estoppels.unshift(action.payload);
        }
      })
      .addCase(submitEstoppelAsync.rejected, (state, action) => {
        state.loading.submitEstoppel = false;
        state.error.submitEstoppel = action.payload || "Failed to submit estoppel";
      })

      // --------------------
      // UPLOAD
      // --------------------
      .addCase(uploadEstoppelAsync.pending, (state) => {
        state.loading.uploadEstoppel = true;
        state.error.uploadEstoppel = null;
      })
      .addCase(uploadEstoppelAsync.fulfilled, (state, action) => {
        state.loading.uploadEstoppel = false;
        state.currentEstoppel = action.payload;
      })
      .addCase(uploadEstoppelAsync.rejected, (state, action) => {
        state.loading.uploadEstoppel = false;
        state.error.uploadEstoppel = action.payload || "Failed to upload estoppel";
      })

      // --------------------
      // DOWNLOAD
      // --------------------
      .addCase(downloadEstoppelAsync.pending, (state) => {
        state.loading.downloadEstoppel = true;
        state.error.downloadEstoppel = null;
      })
      .addCase(downloadEstoppelAsync.fulfilled, (state, action) => {
        state.loading.downloadEstoppel = false;
        state.download.estoppel_id = action.payload.estoppel_id;
        state.download.download_url = action.payload.download_url;
      })
      .addCase(downloadEstoppelAsync.rejected, (state, action) => {
        state.loading.downloadEstoppel = false;
        state.error.downloadEstoppel = action.payload || "Failed to download estoppel";
      });
  },
});

export const { clearCurrentEstoppel, clearErrors, clearDownload, setCurrentEstoppel } =
  estoppelSlice.actions;

export default estoppelSlice.reducer;
