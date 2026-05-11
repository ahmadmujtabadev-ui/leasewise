/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import {
  evictionService,
  Eviction,
  EvictionResponse,
  Step3Response,
  Step4Response,
  PetitionUpdateResponse,
  PetitionDownloadResponse,
  UploadReceiptResponse,
  DeleteEvictionResponse,
  Step5Response,
  RescheduleConstableResponse,
  AppealResponse,
  Step6Response,
  HearingOutcome,
  GetEvictionsParams,
  CreateEvictionCheckoutPayload,
  CreateEvictionCheckoutResponse,
  FilingFeeByCourtVenuePayload,
  FilingFeeByCourtVenueResponse,
  Step6NewResponse,
  UploadSupportingDocumentsResponse,
  GenerateDossierResponse,
  ProofOfServiceVerificationResponse,
  ProofOfServiceVerification,
  feedbackService,
  FeedbackItem,
  FeedbackByIdResponse,
  FeedbackListResponse,
  SolveFeedbackResponse,
  GenerateNoticePayload,
} from "./endpoints";
import Toast from "@/components/Toast";


export type MonthsInDefected = Record<
  string,
  number | { rent: number; paid_rent: number }
>;

export interface AppealPayload {
  eviction_id: string;
  judgment_date: string; // ISO datetime
  hearing_outcome: "Judgment for Landlord" | "Judgment for Tenant";
  court_venue?: string;
}

export interface SubmitStep1Payload {
  title: string;
  juridiction: string;
  county: string;
  eviction_reason: string;
  event_date: string;

  addition_notes?: string;
  base_lease_id?: string;

  lease_file?: File;
  supporting_documents?: File[];
  other: string,

  months_in_defected?: MonthsInDefected;
}

export interface SubmitStep7Payload {
  eviction_id: string
}

export type SubmitStep2Payload = {
  eviction_id: string;
  delivery_method: string[];
  proof_of_service?: File | null;
  tenant_email?: string;
  tenant_name?: string;
  landlord_name?: string;
  landlord_email?: string;
  property_address?: string;
  service_address?: string;
  represented_by_attorney?: boolean;
  rent_a_mailbox?: boolean;
  days?: number | string;
  days_counter?: string;
  Late_fee?: string;
  late_fee_percent?: string;
  Attorney_fee?: string;
  months_in_defected?: Record<string, number>;
  paid_amounts_by_month?: Record<string, number>;
  court_venue?: string;
  court_tel_no?: string;
  verify_tel_court_number?: boolean;
  verify_court_vanue?: boolean;
  date?: string;
  email_proofs?: File[];
  email_delivery_proofs?: File[];
  in_person_delivery_proofs?: File[];
  certified_mail_proofs?: File[];
  posting_on_door_proofs?: File[];
  eviction_citation_proof?: File | null;
  __fromPay?: boolean;
  __stayOnStep2?: boolean;
};

export interface UploadSupportingDocumentsPayload {
  eviction_id: string;

  // grouped keys from document / step-2 notes
  in_person_delivery_proofs?: File[];
  certified_mail_proofs?: File[];
  posting_on_door_proofs?: File[];

  // single file
  eviction_citation_proof?: File | null;
}

export interface SubmitStep5Payload {
  eviction_id: string;
  hearing_date: string;
  hearing_time: string;
  case_number: string;
  confirm_hearing_date: boolean;
  confirm_hearing_time: boolean;
  confirm_case_number: boolean;
}

export interface UploadReceiptPayload {
  eviction_id: string;
  Upload_fill_receipt: File;
}

export interface UploadWritPayload {
  eviction_id: string;
  writ_of_possession: File;
}

// payload
export interface DownloadWritPayload {
  eviction_id: string;
}

const setAuthToken = () => {
  const token = ls.get("access_token", { decrypt: true });
  if (!token || typeof token !== "string") return;
  HttpService.setToken(token);
};

export const getEvictionsAsync = createAsyncThunk<
  { evictions: any; pagination: any },
  GetEvictionsParams,
  { rejectValue: string }
>("eviction/getEvictions", async (params, { rejectWithValue }) => {
  try {

    const response: any = await evictionService.getEvictions(params);

    if (!response?.success) {
      return rejectWithValue(response?.message || "Failed to fetch evictions");
    }

    return {
      evictions: response?.data?.evictions ?? [],
      pagination: response?.data?.pagination ?? {
        current_page: 1,
        limit: params?.limit ?? 10,
        total_items: 0,
        total_pages: 1,
      },
    };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch evictions"
    );
  }
})

export interface VerifyProofOfServicePayload {
  eviction_id: string;
  proof_of_service: File;
}

export const verifyProofOfServiceAsync = createAsyncThunk<
  {
    proof_of_service_url: string;
    verification: ProofOfServiceVerification;
  },
  VerifyProofOfServicePayload,
  { rejectValue: string }
>("eviction/verifyProofOfService", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("proof_of_service", payload.proof_of_service);

    const response: ProofOfServiceVerificationResponse =
      await evictionService.verifyProofOfService(formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

    if (!response?.success || response?.status === 400) {
      Toast.fire(response.message);
    }

    if (response?.status === 200) {
      Toast.fire(response.message);
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to verify proof of service"
    );
  }
});

export const getEvictionByIdAsync = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("eviction/getEvictionById", async (evictionId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EvictionResponse = await evictionService.getEvictionById(evictionId);
    console.log("response", response)
    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch eviction");
    }

    return response.data.evictions;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to fetch eviction");
  }
});

export interface SubmitStep6NewPayload {
  eviction_id: string;
}

export const submitEvictionStep6NewAsync = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  SubmitStep6NewPayload,
  { rejectValue: string }
>("eviction/submitStep6New", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);

    const response: Step6NewResponse = await evictionService.submitStep6New(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 6 new");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit step 6 new"
    );
  }
});

export const filingFeeByCourtVenueAsync = createAsyncThunk<
  { eviction_id: string; court_govt_fee?: number | string; eviction?: Eviction },
  FilingFeeByCourtVenuePayload,
  { rejectValue: string }
>("eviction/filingFeeByCourtVenue", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: FilingFeeByCourtVenueResponse =
      await evictionService.filingFeeByCourtVenue(payload);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit court venue");
    }

    return response.data as any;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit court venue"
    );
  }
});

export const deleteEvictionAsync = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>("eviction/deleteEviction", async (evictionId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: DeleteEvictionResponse = await evictionService.deleteEviction(evictionId);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to delete eviction");
    }

    return { id: evictionId };
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to delete eviction");
  }
});

export const submitEvictionStep1Async = createAsyncThunk<
  Eviction,
  SubmitStep1Payload,
  { rejectValue: string }
>("eviction/submitStep1", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("title", payload.title);
    formData.append("juridiction", payload.juridiction);
    formData.append("county", payload.county);
    formData.append("eviction_reason", payload.eviction_reason);
    formData.append("event_date", payload.event_date);
    if (payload.other) {
      formData.append("other", payload.other);
    }

    if (payload.addition_notes) formData.append("addition_notes", payload.addition_notes);
    if (payload.base_lease_id) formData.append("base_lease_id", payload.base_lease_id);
    if (payload.lease_file) formData.append("lease_file", payload.lease_file);

    if (payload.supporting_documents?.length) {
      payload.supporting_documents.forEach((file) => {
        formData.append("supporting_documents", file);
      });
    }

    if (payload.months_in_defected && Object.keys(payload.months_in_defected).length) {
      formData.append("months_in_defected", JSON.stringify(payload.months_in_defected));
    }

    const response: EvictionResponse = await evictionService.submitStep1(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 1");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 1");
  }
});

export const submitEvictionStep2Async = createAsyncThunk<
  Eviction,
  SubmitStep2Payload,
  { rejectValue: string }
>("eviction/submitStep2", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();
    console.log("payload", payload)
    const formData = new FormData();
    const { __fromPay, __stayOnStep2, ...apiPayload } = payload;

    console.log("stay on step 2", __stayOnStep2);

    formData.append("eviction_id", apiPayload.eviction_id);

    if (
      Array.isArray(apiPayload.delivery_method) &&
      apiPayload.delivery_method.length > 0
    ) {
      apiPayload.delivery_method.forEach((method) => {
        if (method) formData.append("delivery_method", method);
      });
    }

    const appendProofArray = (
      key: string,
      arr?: Array<File | string | null | undefined>
    ) => {
      if (!Array.isArray(arr) || arr.length === 0) return;

      arr.forEach((item) => {
        if (item instanceof File) {
          formData.append(key, item);
        } else if (typeof item === "string" && item.trim()) {
          formData.append(key, item.trim());
        }
      });
    };

    const appendFileOrString = (
      key: string,
      value?: File | string | null
    ) => {
      if (!value) return;

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "string" && value.trim()) {
        formData.append(key, value.trim());
      }
    };

    appendProofArray("email_proofs", apiPayload.email_proofs || apiPayload.email_delivery_proofs);
    appendProofArray("certified_mail_proofs", apiPayload.certified_mail_proofs);
    appendProofArray("in_person_delivery_proofs", apiPayload.in_person_delivery_proofs);
    appendProofArray("posting_on_door_proofs", apiPayload.posting_on_door_proofs);

    appendFileOrString("proof_of_service", apiPayload.proof_of_service);
    appendFileOrString("eviction_citation_proof", apiPayload.eviction_citation_proof);

    if (apiPayload.represented_by_attorney !== undefined) {
      formData.append("represented_by_attorney", String(apiPayload.represented_by_attorney));
    }
    if (apiPayload.tenant_email) {
      formData.append("tenant_email", apiPayload.tenant_email);
    }
    if (apiPayload.tenant_name) {
      formData.append("tenant_name", apiPayload.tenant_name);
    }
    if (apiPayload.landlord_name) {
      formData.append("landlord_name", apiPayload.landlord_name);
    }
    if (apiPayload.landlord_email) {
      formData.append("landlord_email", apiPayload.landlord_email);
    }
    if (apiPayload.property_address) {
      formData.append("property_address", apiPayload.property_address);
    }
    if (apiPayload.service_address) {
      formData.append("service_address", apiPayload.service_address);
    }

    if (apiPayload.rent_a_mailbox !== undefined) {
      formData.append("rent_a_mailbox", String(apiPayload.rent_a_mailbox));
    }
    if (apiPayload.days !== undefined) {
      formData.append("days", String(apiPayload.days));
    }
    if (apiPayload.days_counter !== undefined) {
      formData.append("days_counter", String(apiPayload.days_counter));
    }
    if (apiPayload.Late_fee !== undefined) {
      formData.append("Late_fee", String(apiPayload.Late_fee));
    }
    if (apiPayload.late_fee_percent !== undefined) {
      formData.append("late_fee_percent", String(apiPayload.late_fee_percent));
    }
    if (apiPayload.Attorney_fee !== undefined) {
      formData.append("Attorney_fee", String(apiPayload.Attorney_fee));
    }
    if (apiPayload.months_in_defected && Object.keys(apiPayload.months_in_defected).length) {
      formData.append("months_in_defected", JSON.stringify(apiPayload.months_in_defected));
    }
    if (apiPayload.paid_amounts_by_month && Object.keys(apiPayload.paid_amounts_by_month).length) {
      formData.append("paid_amounts_by_month", JSON.stringify(apiPayload.paid_amounts_by_month));
    }
    if (apiPayload.court_venue) {
      formData.append("court_venue", apiPayload.court_venue);
    }
    if (apiPayload.court_tel_no) {
      formData.append("court_tel_no", apiPayload.court_tel_no);
    }
    if (apiPayload.verify_tel_court_number !== undefined) {
      formData.append(
        "verify_tel_court_number",
        String(apiPayload.verify_tel_court_number)
      );
    }
    if (apiPayload.verify_court_vanue !== undefined) {
      formData.append(
        "verify_court_vanue",
        String(apiPayload.verify_court_vanue)
      );
    }
    if (__fromPay !== undefined) {
      formData.append("fromPay", String(__fromPay));
    }

    console.log("FormData entries being sent:");
    formData.forEach((value, key) => {
      console.log(
        key,
        value instanceof File
          ? `File: ${value.name} (${(value.size / 1024).toFixed(0)} KB)`
          : value
      );
    });

    const response: EvictionResponse = await evictionService.submitStep2(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 2");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit step 2"
    );
  }
});

export interface SubmitStep3Payload {
  eviction_id: string;
}

export const submitEvictionStep3Async = createAsyncThunk<
  { eviction_id: string; day?: number; days_status?: string; eviction?: Eviction },
  SubmitStep3Payload,
  { rejectValue: string }
>("eviction/submitStep3", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);

    const response: Step3Response = await evictionService.submitStep3(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 3");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 3");
  }
});

export interface SubmitStep4Payload {
  eviction_id: string;
  filling_method: string;
}

export const submitEvictionStep4Async = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  SubmitStep4Payload,
  { rejectValue: string }
>("eviction/submitStep4", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("filling_method", payload.filling_method);

    const response: Step4Response = await evictionService.submitStep4(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 4");
    }
    // console.log("responseData", response.data)
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 4");
  }
});

export interface UpdatePetitionTextPayload {
  eviction_id: string;
  updated_petition_text: string;
}

export const updatePetitionTextAsync = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  UpdatePetitionTextPayload,
  { rejectValue: string }
>("eviction/updatePetitionText", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("updated_petition_text", payload.updated_petition_text);

    const response: PetitionUpdateResponse = await evictionService.updatePetitionText(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to update petition text");
    }
    // console.log("responseData", response.data)

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to update petition text");
  }
});

export interface DownloadPetitionPayload {
  eviction_id: string;
}

export const downloadPetitionAsync = createAsyncThunk<
  { eviction_id: string; petition_url: string; eviction: Eviction },
  DownloadPetitionPayload,
  { rejectValue: string }
>("eviction/downloadPetition", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);

    const response: PetitionDownloadResponse = await evictionService.downloadPetition(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to download petition");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to download petition");
  }
});

export const uploadReceiptAsync = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  UploadReceiptPayload,
  { rejectValue: string }
>("eviction/uploadReceipt", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("Upload_fill_receipt", payload.Upload_fill_receipt);

    const response: UploadReceiptResponse = await evictionService.uploadReceipt(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to upload receipt");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to upload receipt");
  }
});

export const uploadPossessionAsync = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  UploadWritPayload,
  { rejectValue: string }
>("eviction/uploadpossession", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("writ", payload.writ_of_possession);

    const response: UploadReceiptResponse = await evictionService.uploadPossession(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to upload receipt");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to upload receipt");
  }
});


export const submitEvictionStep5Async = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  SubmitStep5Payload,
  { rejectValue: string }
>("eviction/submitStep5", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("hearing_date", payload.hearing_date);
    formData.append("hearing_time", payload.hearing_time);
    formData.append("case_number", payload.case_number);
    formData.append("confirm_hearing_date", String(payload.confirm_hearing_date));
    formData.append("confirm_hearing_time", String(payload.confirm_hearing_time));
    formData.append("confirm_case_number", String(payload.confirm_case_number));

    const response: Step5Response = await evictionService.submitStep5(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 5");
    }

    // console.log("Step 5 Response Data:", response.data);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 5");
  }
});

// -----------------------------
// NEW: SUBMIT STEP 6 (Hearing Judgment)
// -----------------------------
export interface SubmitStep6Payload {
  eviction_id: string;
  hearing_outcome: HearingOutcome;
  judgment_date: string; // ISO datetime `YYYY-MM-DDTHH:MM:SS`
}

export const submitEvictionStep6Async = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  SubmitStep6Payload,
  { rejectValue: string }
>("eviction/submitStep6", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();
    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("hearing_outcome", payload.hearing_outcome);
    formData.append("judgment_date", payload.judgment_date);

    const response: Step6Response = await evictionService.submitStep6(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 6");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit step 6"
    );
  }
});

export const submitEvictionStep7Async = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  SubmitStep7Payload,
  { rejectValue: string }
>("eviction/submitStep7", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();
    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);

    const response: Step6Response = await evictionService.submitStep7(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 6");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit step 6"
    );
  }
});

export const appealAsync = createAsyncThunk<
  {
    eviction_id: string;
    eviction: Eviction;
    petition_url?: string;
    appeal_petition_url?: string;
    appeal_petition_html?: string;
    appeal_petition_text?: string;
  },
  AppealPayload,
  { rejectValue: string }
>("eviction/appeal", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();
    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("judgment_date", payload.judgment_date);
    formData.append("hearing_outcome", payload.hearing_outcome);
    if (payload.court_venue) formData.append("court_venue", payload.court_venue);

    const response: AppealResponse = await evictionService.appeal(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    // console.log("response 477", response)
    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to generate appeal petition");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to generate appeal petition"
    );
  }
});

export const cureAsync = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>("eviction/cure", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);

    const res: any = await evictionService.cure(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const envelope = res?.data ?? res;

    const ok = envelope?.success !== false && envelope?.status !== 400;

    if (!ok) {
      return rejectWithValue(envelope?.message || "Failed to generate cure petition");
    }

    const data = envelope?.data ?? envelope;

    return data as any;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to generate cure petition"
    );
  }
});

export interface RescheduleConstablePayload {
  eviction_id: string;
  lock_out_date: string; // YYYY-MM-DD
  lock_out_time: string; // HH:MM:SS
  confirm_date: boolean; // true
  confirm_time: boolean; // true
}

export const rescheduleConstableAsync = createAsyncThunk<
  { eviction_id: string; eviction: Eviction },
  RescheduleConstablePayload,
  { rejectValue: string }
>("eviction/rescheduleConstable", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();
    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("lock_out_date", payload.lock_out_date);
    formData.append("lock_out_time", payload.lock_out_time);
    formData.append("confirm_date", String(payload.confirm_date));
    formData.append("confirm_time", String(payload.confirm_time));

    const response: RescheduleConstableResponse = await evictionService.rescheduleConstable(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to reschedule constable lock-out");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to reschedule constable lock-out"
    );
  }
});

export const createEvictionCheckoutSessionAsync = createAsyncThunk<
  { url: string; session_id?: string },
  CreateEvictionCheckoutPayload,
  { rejectValue: string }
>("eviction/createCheckoutSession", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: CreateEvictionCheckoutResponse =
      await evictionService.createEvictionCheckoutSession(payload);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to create checkout session");
    }

    const url =
      response?.data?.url ||
      response?.data?.checkout_url ||
      response?.data?.session_url ||
      "";

    if (!url) {
      return rejectWithValue("Checkout URL not returned by server");
    }

    return { url, session_id: response?.data?.session_id };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to create checkout session"
    );
  }
});

export const uploadSupportingDocumentsAsync = createAsyncThunk<
  {
    documents: Record<
      string,
      {
        key: string;
        file_uploaded_links: string[];
        file_count: number;
        created_at: string;
      }
    >;
    errors: string[];
  },
  UploadSupportingDocumentsPayload,
  { rejectValue: string }
>("eviction/uploadSupportingDocuments", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    const { eviction_id, ...rest } = payload;

    Object.entries(rest).forEach(([key, value]) => {
      if (!value) return;

      if (Array.isArray(value)) {
        value.forEach((file) => {
          if (file instanceof File) formData.append(key, file);
        });
      } else if (value instanceof File) {
        formData.append(key, value);
      }
    });

    const response: UploadSupportingDocumentsResponse =
      await evictionService.uploadSupportingDocuments(eviction_id, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(
        response?.message || "Failed to upload supporting documents"
      );
    }

    return {
      documents: response?.data?.documents ?? {},
      errors: response?.data?.errors ?? [],
    };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to upload supporting documents"
    );
  }
});

export interface GenerateDossierPayload {
  eviction_id: string;
}

export const generateDossierAsync = createAsyncThunk<
  {
    eviction_id: string;
    eviction?: Eviction;
    dosier_doc?: string;
    petition_url?: string;
    link?: {
      pdf_url?: string;
    };
  },
  string,
  { rejectValue: string }
>("eviction/generateDossier", async (evictionId, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: GenerateDossierResponse =
      await evictionService.generateDossier(evictionId);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to generate dossier");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message ||
      error?.message ||
      "Failed to generate dossier"
    );
  }
});

// ─── Notice Generation ───────────────────────────────────────────────────────

export const generateNoticeAsync = createAsyncThunk<
  { eviction_notice_url?: string; eviction_notice_html?: string; eviction?: any; picture?: string },
  { evictionId: string; payload: GenerateNoticePayload },
  { rejectValue: string }
>("eviction/generateNotice", async ({ evictionId, payload }, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response = await evictionService.generateNotice(evictionId, payload);
    if (!response?.success) return rejectWithValue(response?.message || "Failed to generate notice");
    return response.data as any;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to generate notice");
  }
});

export const updateLegalNoticeAsync = createAsyncThunk<
  { eviction_notice_url?: string; eviction_notice_html?: string; eviction?: any },
  { evictionId: string; html_notice: string },
  { rejectValue: string }
>("eviction/updateLegalNotice", async ({ evictionId, html_notice }, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response = await evictionService.updateLegalNotice(evictionId, { html_notice });
    if (!response?.success) return rejectWithValue(response?.message || "Failed to update legal notice");
    return response.data as any;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to update legal notice");
  }
});

export const verifyNoticeAsync = createAsyncThunk<
  { proof_of_service_valid?: boolean; eviction?: any },
  string,
  { rejectValue: string }
>("eviction/verifyNotice", async (evictionId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response = await evictionService.verifyNotice(evictionId);
    if (!response?.success) return rejectWithValue(response?.message || "Failed to verify notice");
    return response.data as any;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to verify notice");
  }
});

// ─── Feedback ────────────────────────────────────────────────────────────────

export interface SubmitFeedbackPayload {
  name?: string;
  email?: string;
  feedback_title: string;
  feedback_text: string;
  workflow: string;
  feedback_file?: File | null;
}

export const submitFeedbackAsync = createAsyncThunk<
  { feedback_id: string },
  SubmitFeedbackPayload,
  { rejectValue: string }
>("feedback/submit", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    if (payload.name?.trim()) {
      formData.append("name", payload.name.trim());
    }
    if (payload.email?.trim()) {
      formData.append("email", payload.email.trim());
    }
    formData.append("feedback_title", payload.feedback_title);
    formData.append("feedback_text", payload.feedback_text);
    formData.append("workflow", payload.workflow);
    if (payload.feedback_file) {
      formData.append("feedback_file", payload.feedback_file);
    }

    const response: any = await feedbackService.submitFeedback(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit feedback");
    }

    Toast.fire(response.message || "Your feedback has been submitted successfully. Thank you!");

    return response.data!;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit feedback"
    );
  }
});

export type FeedbackSourceFilter = "all" | "anonymous" | "registered";
export type FeedbackDetailSource = "anonymous" | "registered";

const normalizeFeedbackListResponse = (
  response: FeedbackListResponse,
  source: FeedbackSourceFilter,
  page?: number,
  limit?: number
) => {
  const rawData = response?.data;
  const feedbackList = Array.isArray(rawData)
    ? rawData
    : Array.isArray(rawData?.feedbacks)
    ? rawData.feedbacks
    : [];

  const pagination =
    !Array.isArray(rawData) && rawData?.pagination
      ? rawData.pagination
      : {
          current_page: page ?? 1,
          limit: limit ?? 10,
          total_items: feedbackList.length,
          total_pages: 1,
        };

  return {
    feedbacks: feedbackList.map((item) => ({
      ...item,
      source: item.source ?? item.feedback_type ?? source,
    })),
    pagination,
  };
};

export const getAllFeedbacksAsync = createAsyncThunk<
  { feedbacks: FeedbackItem[]; pagination: any },
  { page?: number; limit?: number },
  { rejectValue: string }
>("feedback/getAll", async (params, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: FeedbackListResponse = await feedbackService.getFeedbacks(params);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch feedbacks");
    }

    return normalizeFeedbackListResponse(response, "all", params.page, params.limit);
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch feedbacks"
    );
  }
});

export const getFeedbackByIdAsync = createAsyncThunk<
  FeedbackItem,
  { id: string; feedbackType?: FeedbackDetailSource },
  { rejectValue: string }
>("feedback/getById", async ({ id, feedbackType }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: FeedbackByIdResponse =
      feedbackType === "anonymous"
        ? await feedbackService.getAnonymousFeedbackById(id)
        : feedbackType === "registered"
        ? await feedbackService.getRegisteredFeedbackById(id)
        : await feedbackService.getFeedbackById(id);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch feedback");
    }

    return response.data!;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch feedback"
    );
  }
});

export const solveFeedbackAsync = createAsyncThunk<
  { feedback_id: string; solved?: boolean; feedback?: FeedbackItem },
  { id: string; feedbackType?: FeedbackDetailSource | string },
  { rejectValue: string }
>("feedback/solve", async ({ id, feedbackType }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: SolveFeedbackResponse = await feedbackService.solveFeedback(id, {
      feedback_type: feedbackType,
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to solve feedback");
    }

    Toast.fire(response.message || "Feedback marked as solved");
    return response.data!;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to solve feedback"
    );
  }
});
