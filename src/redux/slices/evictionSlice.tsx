/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Eviction, EvictionApiPagination } from '@/services/evicton/endpoints';
import {
  getEvictionsAsync,
  getEvictionByIdAsync,
  deleteEvictionAsync,
  submitEvictionStep1Async,
  submitEvictionStep2Async,
  submitEvictionStep3Async,
  submitEvictionStep4Async,
  submitEvictionStep5Async,
  updatePetitionTextAsync,
  downloadPetitionAsync,
  uploadReceiptAsync,
  rescheduleConstableAsync,
  appealAsync,
  submitEvictionStep6Async,
  uploadPossessionAsync,
  submitEvictionStep7Async,
  cureAsync,
  createEvictionCheckoutSessionAsync,
  filingFeeByCourtVenueAsync,
  submitEvictionStep6NewAsync,
  uploadSupportingDocumentsAsync,
  generateDossierAsync,
  verifyProofOfServiceAsync,
  solveFeedbackAsync,
} from '@/services/evicton/asyncthunk';

type LoadingState = {
  getEvictions: boolean;
  getEvictionById: boolean;
  deleteEviction: boolean;
  submitStep1: boolean;
  submitStep2: boolean;
  submitStep3: boolean;
  submitStep4: boolean;
  submitStep5: boolean;
  submitStep6: boolean;
  appeal: boolean;
  rescheduleConstable: boolean;
  updatePetitionText: boolean;
  downloadPetition: boolean;
  uploadReceipt: boolean;
  downloadWrit: boolean;
  cureload: boolean;
  createCheckoutSession: boolean;
  filingFeeByCourtVenue: boolean;
  submitStep6New: boolean;
  uploadSupportingDocuments: boolean;
  generateDossier: boolean;
  verifyProofOfService: boolean;
  solve: boolean;
};

type ErrorState = {
  getEvictions: string | null;
  getEvictionById: string | null;
  deleteEviction: string | null;
  submitStep1: string | null;
  submitStep2: string | null;
  submitStep3: string | null;
  submitStep4: string | null;
  submitStep5: string | null;
  submitStep6New: string | null;
  submitStep6: string | null;
  appeal: string | null;
  rescheduleConstable: string | null;
  updatePetitionText: string | null;
  generateDossier: string | null;
  downloadPetition: string | null;
  uploadReceipt: string | null;
  downloadWrit: string;
  cure: string | null;
  createCheckoutSession: string | null;
  filingFeeByCourtVenue: string | null;
  uploadSupportingDocuments: string | null;
  verifyProofOfService: string | null;
  solve: string | null;
};

interface PetitionState {
  petition_text: string | null;
  petition_html: string | null;
  petition_url: string | null;
  appeal_petition_text?: string | null;
  appeal_petition_html?: string | null;
  appeal_petition_url?: string | null;
}

interface ReceiptState {
  hearing_date: string | null;
  hearing_time: string | null;
  case_number: string | null;
}

interface EvictionState {
  currentFeedback: any | null;
  feedbacks: any[];
  evictions: Eviction[];
  currentEviction: Eviction | null;
  loading: LoadingState;
  error: ErrorState;
  currentStep: number;
  petition: PetitionState;
  pagination: EvictionApiPagination;
  checkout: {
    url: string | null;
    session_id?: string | null;
  };
  receipt: ReceiptState;
  step3Data: {
    countdown_days?: number;
    days_status?: string;
  } | null;
}

const initialState: EvictionState = {
  evictions: [],
  currentEviction: null,
  pagination: { current_page: 1, limit: 10, total_items: 0, total_pages: 1 },
  currentFeedback: null,
  feedbacks: [],
  loading: {
    getEvictions: false,
    getEvictionById: false,
    deleteEviction: false,
    submitStep1: false,
    submitStep2: false,
    submitStep3: false,
    submitStep4: false,
    submitStep5: false,
    solve: false,
    submitStep6New: false,
    downloadWrit: false,
    submitStep6: false,
    appeal: false,
    verifyProofOfService: false,
    rescheduleConstable: false,
    cureload: false,
    updatePetitionText: false,
    downloadPetition: false,
    uploadReceipt: false,
    createCheckoutSession: false,
    filingFeeByCourtVenue: false,
    uploadSupportingDocuments: false,
    generateDossier: false,
  },
  error: {
    getEvictions: null,
    getEvictionById: null,
    solve: null,
    deleteEviction: null,
    submitStep1: null,
    submitStep2: null,
    submitStep3: null,
    submitStep4: null,
    submitStep5: null,
    submitStep6New: null,
    downloadWrit: "",
    submitStep6: null,
    appeal: null,
    rescheduleConstable: null,
    cure: null,
    updatePetitionText: null,
    downloadPetition: null,
    uploadReceipt: null,
    createCheckoutSession: null,
    filingFeeByCourtVenue: null,
    uploadSupportingDocuments: null,
    generateDossier: null,
    verifyProofOfService: null,
  },
  currentStep: 1,
  petition: {
    petition_text: null,
    petition_html: null,
    petition_url: null,

    appeal_petition_text: null,
    appeal_petition_html: null,
    appeal_petition_url: null,
  },
  checkout: { url: null, session_id: null },

  receipt: {
    hearing_date: null,
    hearing_time: null,
    case_number: null,
  },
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
      state.petition = initialState.petition;
      state.receipt = initialState.receipt;
      state.error = initialState.error;
    },
    clearReceipt(state) {
      state.receipt = initialState.receipt; // or {} depending on your initial structure
    },
    markEvictionCured: (state) => {
      if (state.currentEviction?.step_3_data) {
        state.currentEviction.step_3_data = {
          ...state.currentEviction.step_3_data,
          is_cured: true,
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Evictions
      .addCase(getEvictionsAsync.pending, (state) => {
        state.loading.getEvictions = true;
        state.error.getEvictions = null;
      })
      .addCase(getEvictionsAsync.fulfilled, (state, action) => {
        state.loading.getEvictions = false;
        state.evictions = action.payload.evictions ?? [];
        state.pagination = action.payload.pagination ?? state.pagination;
      })
      .addCase(getEvictionsAsync.rejected, (state, action) => {
        state.loading.getEvictions = false;
        state.error.getEvictions = action.payload || "Failed to fetch evictions";
      })

      .addCase(createEvictionCheckoutSessionAsync.pending, (state) => {
        state.loading.createCheckoutSession = true;
        state.error.createCheckoutSession = null;
      })
      .addCase(createEvictionCheckoutSessionAsync.fulfilled, (state, action) => {
        state.loading.createCheckoutSession = false;
        state.checkout.url = action.payload.url;
        state.checkout.session_id = action.payload.session_id ?? null;
      })
      .addCase(createEvictionCheckoutSessionAsync.rejected, (state, action) => {
        state.loading.createCheckoutSession = false;
        state.error.createCheckoutSession =
          action.payload || "Failed to create checkout session";
      })


      // Get Eviction By ID
      .addCase(getEvictionByIdAsync.pending, (state) => {
        state.loading.getEvictionById = true;
        state.error.getEvictionById = null;
        state.receipt = initialState.receipt;
      })
      .addCase(getEvictionByIdAsync.fulfilled, (state, action) => {
        state.loading.getEvictionById = false;
        state.currentEviction = action.payload;

        if (action.payload.petition_text) {
          state.petition.petition_text = action.payload.petition_text;
        }
        if (action.payload.petition_html) {
          state.petition.petition_html = action.payload.petition_html;
        }
        if (action.payload.petition_url) {
          state.petition.petition_url = action.payload.petition_url;
        }
        if (action.payload.hearing_date) {
          state.receipt.hearing_date = action.payload.hearing_date;
        }
        if (action.payload.hearing_time) {
          state.receipt.hearing_time = action.payload.hearing_time;
        }
        if (action.payload.case_number) {
          state.receipt.case_number = action.payload.case_number;
        }
      })
      .addCase(getEvictionByIdAsync.rejected, (state, action) => {
        state.loading.getEvictionById = false;
        state.error.getEvictionById = action.payload || 'Failed to fetch eviction';
      })

      // Delete Eviction
      .addCase(deleteEvictionAsync.pending, (state) => {
        state.loading.deleteEviction = true;
        state.error.deleteEviction = null;
      })
      .addCase(deleteEvictionAsync.fulfilled, (state, action) => {
        state.loading.deleteEviction = false;
        state.evictions = state.evictions.filter(e => e.id !== action.payload.id);
        if (state.currentEviction?.id === action.payload.id) {
          state.currentEviction = null;
        }
      })
      .addCase(deleteEvictionAsync.rejected, (state, action) => {
        state.loading.deleteEviction = false;
        state.error.deleteEviction = action.payload || 'Failed to delete eviction';
      })

      // Submit Step 1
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

      // Submit Step 2
      .addCase(submitEvictionStep2Async.pending, (state) => {
        state.loading.submitStep2 = true;
        state.error.submitStep2 = null;
      })
      .addCase(submitEvictionStep2Async.fulfilled, (state, action) => {
        state.loading.submitStep2 = false;
        state.currentEviction = action.payload;

        // Move to step 3 only if __stayOnStep2 is false
        state.currentStep = action.meta.arg?.__stayOnStep2 ? 2 : 3;

        console.log("Current step after submit:", state.currentStep);
      })
      .addCase(submitEvictionStep2Async.rejected, (state, action) => {
        state.loading.submitStep2 = false;
        state.error.submitStep2 = action.payload || 'Failed to submit step 2';
      })

      .addCase(verifyProofOfServiceAsync.pending, (state) => {
        state.loading.verifyProofOfService = true;
        state.error.verifyProofOfService = null;
      })
      .addCase(verifyProofOfServiceAsync.fulfilled, (state, action) => {
        state.loading.verifyProofOfService = false;

        if (!state.currentEviction) {
          state.currentEviction = {} as Eviction;
        }

        state.currentEviction.proof_of_service_url =
          action.payload.proof_of_service_url;

        state.currentEviction.proof_of_service_verification =
          action.payload.verification;
      })
      .addCase(verifyProofOfServiceAsync.rejected, (state, action) => {
        state.loading.verifyProofOfService = false;
        state.error.verifyProofOfService =
          action.payload || "Failed to verify proof of service";
      })

      // Submit Step 3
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
        if (action.payload.eviction) {
          state.currentEviction = action.payload.eviction;
        }
        state.currentStep = 4;
      })
      .addCase(submitEvictionStep3Async.rejected, (state, action) => {
        state.loading.submitStep3 = false;
        state.error.submitStep3 = action.payload || 'Failed to submit step 3';
      })

      // Submit Step 4
      .addCase(submitEvictionStep4Async.pending, (state) => {
        state.loading.submitStep4 = true;
        state.error.submitStep4 = null;
      })
      .addCase(submitEvictionStep4Async.fulfilled, (state, action) => {
        state.loading.submitStep4 = false;
        state.currentEviction = action.payload.eviction;
        state.receipt = initialState.receipt;

        if (action.payload.eviction.petition_text) {
          state.petition.petition_text = action.payload.eviction.petition_text;
        }
        if (action.payload.eviction.petition_html) {
          state.petition.petition_html = action.payload.eviction.petition_html;
        }
        if (action.payload.eviction.petition_url) {
          state.petition.petition_url = action.payload.eviction.petition_url;
        }

      })
      .addCase(submitEvictionStep4Async.rejected, (state, action) => {
        state.loading.submitStep4 = false;
        state.error.submitStep4 = action.payload || 'Failed to submit step 4';
      })

      // Submit Step 5
      .addCase(submitEvictionStep5Async.pending, (state) => {
        state.loading.submitStep5 = true;
        state.error.submitStep5 = null;
      })
      .addCase(submitEvictionStep5Async.fulfilled, (state, action) => {
        state.loading.submitStep5 = false;
        state.currentEviction = action.payload.eviction;

        if (action.payload.eviction.hearing_date) {
          state.receipt.hearing_date = action.payload.eviction.hearing_date;
        }
        if (action.payload.eviction.hearing_time) {
          state.receipt.hearing_time = action.payload.eviction.hearing_time;
        }
        if (action.payload.eviction.case_number) {
          state.receipt.case_number = action.payload.eviction.case_number;
        }

        state.currentStep = 6;
        state.receipt = initialState.receipt;
      })
      .addCase(submitEvictionStep5Async.rejected, (state, action) => {
        state.loading.submitStep5 = false;
        state.error.submitStep5 = action.payload || 'Failed to submit step 5';
      })

      .addCase(submitEvictionStep6NewAsync.pending, (state) => {
        state.loading.submitStep6New = true;
        state.error.submitStep6New = null;
      })
      .addCase(submitEvictionStep6NewAsync.fulfilled, (state, action) => {
        state.loading.submitStep6New = false;
        state.currentEviction = action.payload.eviction;
        state.currentStep = 7;
      })
      .addCase(submitEvictionStep6NewAsync.rejected, (state, action) => {
        state.loading.submitStep6New = false;
        state.error.submitStep6New = action.payload || "Failed to submit step 6 new";
      })

      // Update Petition Text
      .addCase(updatePetitionTextAsync.pending, (state) => {
        state.loading.updatePetitionText = true;
        state.error.updatePetitionText = null;
      })
      .addCase(updatePetitionTextAsync.fulfilled, (state, action) => {
        state.loading.updatePetitionText = false;
        state.currentEviction = action.payload.eviction;

        if (action.payload.eviction.petition_text) {
          state.petition.petition_text = action.payload.eviction.petition_text;
        }
      })
      .addCase(updatePetitionTextAsync.rejected, (state, action) => {
        state.loading.updatePetitionText = false;
        state.error.updatePetitionText = action.payload || 'Failed to update petition text';
      })

      .addCase(generateDossierAsync.pending, (state) => {
        state.loading.generateDossier = true;
        state.error.generateDossier = null;
      })
      .addCase(generateDossierAsync.fulfilled, (state, action) => {
        state.loading.generateDossier = false;

        if (action.payload?.eviction) {
          state.currentEviction = action.payload.eviction;
        }

        const dossierUrl =
          action.payload?.dosier_doc ||
          action.payload?.link?.pdf_url ||
          null;

        if (dossierUrl && state.currentEviction) {
          (state.currentEviction as any).dosier_doc = dossierUrl;
        }
      })
      .addCase(generateDossierAsync.rejected, (state, action) => {
        state.loading.generateDossier = false;
        state.error.generateDossier = action.payload || "Failed to generate dossier";
      })

      // Download Petition
      .addCase(downloadPetitionAsync.pending, (state) => {
        state.loading.downloadPetition = true;
        state.error.downloadPetition = null;
      })
      .addCase(downloadPetitionAsync.fulfilled, (state, action) => {
        state.loading.downloadPetition = false;
        state.petition.petition_url = action.payload.petition_url;
        state.currentEviction = action.payload.eviction;

        if (action.payload.eviction.petition_url) {
          state.petition.petition_url = action.payload.eviction.petition_url;
        }
      })
      .addCase(downloadPetitionAsync.rejected, (state, action) => {
        state.loading.downloadPetition = false;
        state.error.downloadPetition = action.payload || 'Failed to download petition';
      })

      // Upload Receipt
      .addCase(uploadReceiptAsync.pending, (state) => {
        state.loading.uploadReceipt = true;
        state.error.uploadReceipt = null;
      })
      .addCase(uploadReceiptAsync.fulfilled, (state, action) => {
        state.loading.uploadReceipt = false;
        state.currentEviction = action.payload.eviction;

        if (action.payload.eviction.hearing_date) {
          state.receipt.hearing_date = action.payload.eviction.hearing_date;
        }
        if (action.payload.eviction.hearing_time) {
          state.receipt.hearing_time = action.payload.eviction.hearing_time;
        }
        if (action.payload.eviction.case_number) {
          state.receipt.case_number = action.payload.eviction.case_number;
        }
      })
      .addCase(uploadReceiptAsync.rejected, (state, action) => {
        state.loading.uploadReceipt = false;
        state.error.uploadReceipt = action.payload || 'Failed to upload receipt';
      })
      .addCase(submitEvictionStep6Async.pending, (state) => {
        state.loading.submitStep6 = true;
        state.error.submitStep6 = null;
      })
      .addCase(submitEvictionStep6Async.fulfilled, (state, action) => {
        state.loading.submitStep6 = false;
        state.currentEviction = action.payload.eviction;
        state.currentStep = 7;
      })
      .addCase(submitEvictionStep7Async.pending, (state) => {
        state.loading.submitStep6 = true;
        state.error.submitStep6 = null;
      })
      .addCase(submitEvictionStep7Async.fulfilled, (state, action) => {
        state.loading.submitStep6 = false;
        state.currentEviction = action.payload.eviction;
        state.currentStep = 7;
      })
      .addCase(filingFeeByCourtVenueAsync.pending, (state) => {
        state.loading.filingFeeByCourtVenue = true;
        state.error.filingFeeByCourtVenue = null;
      })
      .addCase(filingFeeByCourtVenueAsync.fulfilled, (state, action) => {
        state.loading.filingFeeByCourtVenue = false;

        // Prefer updated eviction from API
        if (action.payload?.eviction) {
          state.currentEviction = action.payload.eviction;
        }
      })
      .addCase(filingFeeByCourtVenueAsync.rejected, (state, action) => {
        state.loading.filingFeeByCourtVenue = false;
        state.error.filingFeeByCourtVenue =
          action.payload || "Failed to submit court venue";
      })

      .addCase(uploadPossessionAsync.rejected, (state, action) => {
        state.loading.uploadReceipt = false;
        state.error.uploadReceipt = action.payload || 'Failed to upload receipt';
      })
      .addCase(uploadPossessionAsync.pending, (state) => {
        state.loading.uploadReceipt = true;
        state.loading.submitStep6 = true;
        state.error.submitStep6 = null;
      })
      .addCase(uploadPossessionAsync.fulfilled, (state, action) => {
        state.loading.uploadReceipt = false;
        state.currentEviction = action.payload.eviction;
        state.currentStep = 8;
      })
      .addCase(submitEvictionStep6Async.rejected, (state, action) => {
        state.loading.submitStep6 = false;
        state.error.submitStep6 = action.payload || 'Failed to submit step 6';
      })
      .addCase(appealAsync.pending, (state) => {
        state.loading.appeal = true;
        state.error.appeal = null;
      })
      .addCase(appealAsync.fulfilled, (state, action) => {
        state.loading.appeal = false;
        state.currentEviction = action.payload.eviction;
        if (action.payload.petition_url) {
          state.petition.petition_url = action.payload.petition_url;
        }
        if (action.payload.appeal_petition_url) {
          state.petition.appeal_petition_url = action.payload.appeal_petition_url;
        }
        if (action.payload.appeal_petition_html) {
          state.petition.appeal_petition_html = action.payload.appeal_petition_html;
        }
        if (action.payload.appeal_petition_text) {
          state.petition.appeal_petition_text = action.payload.appeal_petition_text;
        }
      })
      .addCase(appealAsync.rejected, (state, action) => {
        state.loading.appeal = false;
        state.error.appeal = action.payload || 'Failed to generate appeal petition';
      })
      .addCase(rescheduleConstableAsync.pending, (state) => {
        state.loading.rescheduleConstable = true;
        state.error.rescheduleConstable = null;
      })
      .addCase(rescheduleConstableAsync.fulfilled, (state, action) => {
        state.loading.rescheduleConstable = false;
        state.currentEviction = action.payload.eviction;
      })
      .addCase(rescheduleConstableAsync.rejected, (state, action) => {
        state.loading.rescheduleConstable = false;
        state.error.rescheduleConstable = action.payload || 'Failed to reschedule constable lock-out';
        state.currentStep = 8;
      })
      .addCase(cureAsync.pending, (state) => {
        state.loading.cureload = true;
        state.error.cure = null;
      })
      .addCase(cureAsync.fulfilled, (state, action) => {
        state.loading.cureload = false;
        state.currentEviction = action.payload;
      })
      .addCase(cureAsync.rejected, (state, action) => {
        state.loading.cureload = false;
        state.error.cure = action.payload || 'Failed to generate appeal petition';
      })
      .addCase(uploadSupportingDocumentsAsync.pending, (state) => {
        state.loading.uploadSupportingDocuments = true;
        state.error.uploadSupportingDocuments = null;
      })
      .addCase(uploadSupportingDocumentsAsync.fulfilled, (state) => {
        state.loading.uploadSupportingDocuments = false;
      })
      .addCase(uploadSupportingDocumentsAsync.rejected, (state, action) => {
        state.loading.uploadSupportingDocuments = false;
        state.error.uploadSupportingDocuments =
          action.payload || "Failed to upload supporting documents";
      })
      .addCase(solveFeedbackAsync.pending, (state) => {
        state.loading.solve = true;
        state.error.solve = null;
      })
      .addCase(solveFeedbackAsync.fulfilled, (state, action) => {
        state.loading.solve = false;

        const solvedId = action.payload.feedback_id;

        if (state.currentFeedback?._id === solvedId) {
          state.currentFeedback = {
            ...state.currentFeedback,
            solved: true,
            ...(action.payload.feedback ?? {}),
          };
        }
      })
      .addCase(solveFeedbackAsync.rejected, (state, action) => {
        state.loading.solve = false;
        state.error.solve = action.payload || "Failed to solve feedback";
      })
  },
});

export const {
  setCurrentStep,
  clearCurrentEviction,
  clearErrors,
  clearReceipt,
  resetEvictionFlow,
  markEvictionCured,
} = evictionSlice.actions;

export default evictionSlice.reducer;