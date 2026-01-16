/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    deleteEstoppelAsync,
    downloadEstoppelAsync,
    getEstoppelByIdAsync,
    getEstoppelsAsync,
    submitEstoppelAsync,
    uploadEstoppelAsync,
    uploadExistingEstoppelAsync,
    updateVariablesAsync,
    addCommentAsync,
    addSignAsync,
    addMailAsync,
    updateDraftAsync
} from "@/services/estoppel/asyncthunk";
import { Estoppel } from "@/services/estoppel/endpoint";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface LoadingState {
    getEstoppels: boolean;
    getEstoppelById: boolean;
    deleteEstoppel: boolean;
    submitEstoppel: boolean;
    uploadEstoppel: boolean;
    uploadExistingEstoppel: boolean;
    downloadEstoppel: boolean;
    updateVariables: boolean;
    addComment: boolean;
    addSign: boolean;
    addMail: boolean; // NEW
    updateDraft: boolean;
}

interface ErrorState {
    getEstoppels: string | null;
    getEstoppelById: string | null;
    deleteEstoppel: string | null;
    submitEstoppel: string | null;
    uploadEstoppel: string | null;
    uploadExistingEstoppel: string | null;
    downloadEstoppel: string | null;
    updateVariables: string | null;
    addComment: string | null;
    addSign: string | null;
    addMail: string | null; // NEW
    updateDraft: string | null;
}

interface EstoppelState {
    estoppels: Estoppel[];
    currentEstoppel: Estoppel | null;
    uploadedEstoppelData: Estoppel | null;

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
    uploadedEstoppelData: null,

    loading: {
        getEstoppels: false,
        getEstoppelById: false,
        deleteEstoppel: false,
        submitEstoppel: false,
        uploadEstoppel: false,
        uploadExistingEstoppel: false,
        downloadEstoppel: false,
        updateVariables: false,
        addComment: false,
        addSign: false,
        addMail: false, // NEW
        updateDraft: false,
    },

    error: {
        getEstoppels: null,
        getEstoppelById: null,
        deleteEstoppel: null,
        submitEstoppel: null,
        uploadEstoppel: null,
        uploadExistingEstoppel: null,
        downloadEstoppel: null,
        updateVariables: null,
        addComment: null,
        addSign: null,
        addMail: null, // NEW
        updateDraft: null,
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
        clearUploadedEstoppelData: (state) => {
            state.uploadedEstoppelData = null;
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
            // UPLOAD EXISTING ESTOPPEL
            // --------------------
            .addCase(uploadExistingEstoppelAsync.pending, (state) => {
                state.loading.uploadExistingEstoppel = true;
                state.error.uploadExistingEstoppel = null;
            })
            .addCase(uploadExistingEstoppelAsync.fulfilled, (state, action) => {
                state.loading.uploadExistingEstoppel = false;
                state.uploadedEstoppelData = action.payload;
            })
            .addCase(uploadExistingEstoppelAsync.rejected, (state, action) => {
                state.loading.uploadExistingEstoppel = false;
                state.error.uploadExistingEstoppel = action.payload || "Failed to upload existing estoppel";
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
            })

            // --------------------
            // UPDATE VARIABLES
            // --------------------
            .addCase(updateVariablesAsync.pending, (state) => {
                state.loading.updateVariables = true;
                state.error.updateVariables = null;
            })
            .addCase(updateVariablesAsync.fulfilled, (state, action) => {
                state.loading.updateVariables = false;
                state.currentEstoppel = action.payload;

                const updatedId = (action.payload as any)?.id ?? (action.payload as any)?._id;
                if (updatedId) {
                    const index = state.estoppels.findIndex((e: any) => (e?.id ?? e?._id) === updatedId);
                    if (index !== -1) {
                        state.estoppels[index] = action.payload;
                    }
                }
            })
            .addCase(updateVariablesAsync.rejected, (state, action) => {
                state.loading.updateVariables = false;
                state.error.updateVariables = action.payload || "Failed to update variables";
            })

            // --------------------
            // ADD COMMENT
            // --------------------
            .addCase(addCommentAsync.pending, (state) => {
                state.loading.addComment = true;
                state.error.addComment = null;
            })
            .addCase(addCommentAsync.fulfilled, (state) => {
                state.loading.addComment = false;
            })
            .addCase(addCommentAsync.rejected, (state, action) => {
                state.loading.addComment = false;
                state.error.addComment = action.payload || "Failed to add comment";
            })

            // --------------------
            // ADD SIGN
            // --------------------
            .addCase(addSignAsync.pending, (state) => {
                state.loading.addSign = true;
                state.error.addSign = null;
            })
            .addCase(addSignAsync.fulfilled, (state, action) => {
                state.loading.addSign = false;
                if (state.currentEstoppel && action.payload) {
                    state.currentEstoppel = {
                        ...state.currentEstoppel,
                        ...action.payload,
                    };
                }
            })
            .addCase(addSignAsync.rejected, (state, action) => {
                state.loading.addSign = false;
                state.error.addSign = action.payload || "Failed to add signature";
            })

            // --------------------
            // ADD MAIL (NEW)
            // --------------------
            .addCase(addMailAsync.pending, (state) => {
                state.loading.addMail = true;
                state.error.addMail = null;
            })
            .addCase(addMailAsync.fulfilled, (state) => {
                state.loading.addMail = false;

            })
            .addCase(addMailAsync.rejected, (state, action) => {
                state.loading.addMail = false;
                state.error.addMail = action.payload || "Failed to send email";
            })
            // --------------------
            // UPDATE DRAFT (REGENERATE CERTIFICATE)
            // --------------------
            .addCase(updateDraftAsync.pending, (state) => {
                state.loading.updateDraft = true;
                state.error.updateDraft = null;
            })
            .addCase(updateDraftAsync.fulfilled, (state, action) => {
                state.loading.updateDraft = false;

                // update current estoppel so DraftPage useEffect rebuilds certificateBody
                state.currentEstoppel = action.payload;

                const updatedId = (action.payload as any)?.id ?? (action.payload as any)?._id;
                if (updatedId) {
                    const index = state.estoppels.findIndex((e: any) => (e?.id ?? e?._id) === updatedId);
                    if (index !== -1) state.estoppels[index] = action.payload;
                }
            })
            .addCase(updateDraftAsync.rejected, (state, action) => {
                state.loading.updateDraft = false;
                state.error.updateDraft = action.payload || "Failed to regenerate certificate";
            })

    },
});

export const {
    clearCurrentEstoppel,
    clearErrors,
    clearDownload,
    setCurrentEstoppel,
    clearUploadedEstoppelData
} = estoppelSlice.actions;

export default estoppelSlice.reducer;