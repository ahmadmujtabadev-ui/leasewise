import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import {
  evictionService,
  Eviction,
  EvictionListResponse,
  EvictionResponse,
  Step3Response,
  Step4Response,
  PetitionUpdateResponse,
  PetitionDownloadResponse,
  UploadReceiptResponse,
  DeleteEvictionResponse,
  Step5Response,
} from "./endpoints";

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true })}`;
  HttpService.setToken(token);
};

export const getEvictionsAsync = createAsyncThunk<
  Eviction[],
  void,
  { rejectValue: string }
>("eviction/getEvictions", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EvictionListResponse = await evictionService.getEvictions();

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch evictions");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to fetch evictions");
  }
});

export const getEvictionByIdAsync = createAsyncThunk<
  Eviction,
  string,
  { rejectValue: string }
>("eviction/getEvictionById", async (evictionId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EvictionResponse = await evictionService.getEvictionById(evictionId);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch eviction");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to fetch eviction");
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
}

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

    if (payload.addition_notes) formData.append("addition_notes", payload.addition_notes);
    if (payload.base_lease_id) formData.append("base_lease_id", payload.base_lease_id);
    if (payload.lease_file) formData.append("lease_file", payload.lease_file);

    if (payload.supporting_documents?.length) {
      payload.supporting_documents.forEach((file) => {
        formData.append("supporting_documents", file);
      });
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

export interface SubmitStep2Payload {
  eviction_id: string;
  tenant_email?: string;
  tenant_name?: string;
  landlord_name?: string;
  landlord_email?: string;
  property_address?: string;
  service_address?: string;
  delivery_method: string;
  proof_of_service: File;
  rent_a_mailbox?: boolean;
  days?: number;
  court_venue?: string;
  verify_tel_court_number?: boolean;
  verify_court_vanue?: boolean;
  date?: string;
}

export const submitEvictionStep2Async = createAsyncThunk<
  Eviction,
  SubmitStep2Payload,
  { rejectValue: string }
>("eviction/submitStep2", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("eviction_id", payload.eviction_id);
    formData.append("delivery_method", payload.delivery_method);
    formData.append("proof_of_service", payload.proof_of_service);

    if (payload.tenant_email) formData.append("tenant_email", payload.tenant_email);
    if (payload.tenant_name) formData.append("tenant_name", payload.tenant_name);
    if (payload.landlord_name) formData.append("landlord_name", payload.landlord_name);
    if (payload.landlord_email) formData.append("landlord_email", payload.landlord_email);
    if (payload.property_address) formData.append("property_address", payload.property_address);
    if (payload.service_address) formData.append("service_address", payload.service_address);
    if (payload.rent_a_mailbox !== undefined) formData.append("rent_a_mailbox", String(payload.rent_a_mailbox));
    if (payload.days !== undefined) formData.append("days", String(payload.days));
    if (payload.court_venue) formData.append("court_venue", payload.court_venue);
    if (payload.verify_tel_court_number !== undefined)
      formData.append("verify_tel_court_number", String(payload.verify_tel_court_number));
    if (payload.verify_court_vanue !== undefined)
      formData.append("verify_court_vanue", String(payload.verify_court_vanue));
    if (payload.date) formData.append("date", payload.date);

    const response: EvictionResponse = await evictionService.submitStep2(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit step 2");
    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 2");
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
    console.log("responseData", response.data)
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
    console.log("responseData", response.data)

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

export interface UploadReceiptPayload {
  eviction_id: string;
  Upload_fill_receipt: File;
}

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


export interface SubmitStep5Payload {
  eviction_id: string;
  hearing_date: string;
  hearing_time: string;
  case_number: string;
  confirm_hearing_date: boolean;
  confirm_hearing_time: boolean;
  confirm_case_number: boolean;
}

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

    console.log("Step 5 Response Data:", response.data);
    return response.data;
  } catch (error: any) {
    return rejectWithValue(error?.response?.data?.message || error?.message || "Failed to submit step 5");
  }
});