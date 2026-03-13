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
  DeliveryMethod,
  GetEvictionsParams,
  CreateEvictionCheckoutPayload,
  CreateEvictionCheckoutResponse,
  FilingFeeByCourtVenuePayload,
  FilingFeeByCourtVenueResponse,
  Step6NewResponse,
  UploadSupportingDocumentsResponse,
} from "./endpoints";


export type MonthsInDefected = Record<string, number>;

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
  rent_a_mailbox?: boolean;
  days?: number | string;
  court_venue?: string;
  court_tel_no?: string;
  verify_tel_court_number?: boolean;
  verify_court_vanue?: boolean;
  date?: string;
  in_person_delivery_proofs?: File[];
  certified_mail_proofs?: File[];
  posting_on_door_proofs?: File[];
  eviction_citation_proof?: File | null;
  // client-only flag
  __fromPay?: boolean;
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
  const token = `${ls.get("access_token", { decrypt: true })}`;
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

    const formData = new FormData();
    const { __fromPay, ...apiPayload } = payload;
    console.log("payload step2", payload);

    formData.append("eviction_id", apiPayload.eviction_id);

    // ── delivery methods ──────────────────────────────────────────────────────
    if (Array.isArray(apiPayload.delivery_method) && apiPayload.delivery_method.length > 0) {
      apiPayload.delivery_method.forEach((m) => {
        if (m) formData.append("delivery_method", m);
      });
    }

    // ── delivery proof arrays ─────────────────────────────────────────────────
    // Each array can contain:
    //   - string  → existing S3 URL (send as-is so backend keeps the file)
    //   - File    → new upload (send as binary)
    const appendProofArray = (key: string, arr: (File | string)[] | undefined) => {
      if (!Array.isArray(arr) || arr.length === 0) return;
      arr.forEach((item) => {
        if (item instanceof File) {
          formData.append(key, item);           // new file — binary upload
        } else if (typeof item === "string" && item.trim()) {
          formData.append(key, item.trim());    // existing URL — tell backend to keep it
        }
      });
    };

    appendProofArray("certified_mail_proofs", apiPayload.certified_mail_proofs as any);
    appendProofArray("in_person_delivery_proofs", apiPayload.in_person_delivery_proofs as any);
    appendProofArray("posting_on_door_proofs", apiPayload.posting_on_door_proofs as any);

    // ── proof of service ──────────────────────────────────────────────────────
    // File   → new upload
    // string → existing URL, send so backend doesn't wipe it
    if (apiPayload.proof_of_service instanceof File) {
      formData.append("proof_of_service", apiPayload.proof_of_service);
    } else if (typeof apiPayload.proof_of_service === "string" && apiPayload.proof_of_service.trim()) {
      formData.append("proof_of_service", apiPayload.proof_of_service.trim());
    }

    // ── eviction citation proof ───────────────────────────────────────────────
    if (apiPayload.eviction_citation_proof instanceof File) {
      formData.append("eviction_citation_proof", apiPayload.eviction_citation_proof);
    } else if (typeof apiPayload.eviction_citation_proof === "string" && apiPayload.eviction_citation_proof.trim()) {
      formData.append("eviction_citation_proof", apiPayload.eviction_citation_proof.trim());
    }

    // ── scalar fields ─────────────────────────────────────────────────────────
    if (apiPayload.tenant_email) formData.append("tenant_email", apiPayload.tenant_email);
    if (apiPayload.tenant_name) formData.append("tenant_name", apiPayload.tenant_name);
    if (apiPayload.landlord_name) formData.append("landlord_name", apiPayload.landlord_name);
    if (apiPayload.landlord_email) formData.append("landlord_email", apiPayload.landlord_email);
    if (apiPayload.property_address) formData.append("property_address", apiPayload.property_address);
    if (apiPayload.service_address) formData.append("service_address", apiPayload.service_address);

    if (apiPayload.rent_a_mailbox !== undefined) {
      formData.append("rent_a_mailbox", String(apiPayload.rent_a_mailbox));
    }
    if (apiPayload.days !== undefined) {
      formData.append("days", String(apiPayload.days));
    }
    if (apiPayload.court_venue) formData.append("court_venue", apiPayload.court_venue);
    if (apiPayload.court_tel_no) formData.append("court_tel_no", apiPayload.court_tel_no);
    if (apiPayload.verify_tel_court_number !== undefined) {
      formData.append("verify_tel_court_number", String(apiPayload.verify_tel_court_number));
    }
    if (apiPayload.verify_court_vanue !== undefined) {
      formData.append("verify_court_vanue", String(apiPayload.verify_court_vanue));
    }
    if (payload.__fromPay !== undefined) {
      formData.append("fromPay", String(payload.__fromPay));
    }

    // ── debug: verify everything is in FormData ───────────────────────────────
    console.log("FormData entries being sent:");
    formData.forEach((value, key) => {
      console.log(key, value instanceof File ? `File: ${value.name} (${(value.size / 1024).toFixed(0)} KB)` : value);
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
// export const submitEvictionStep2Async = createAsyncThunk<
//   Eviction,
//   SubmitStep2Payload,
//   { rejectValue: string }
// >("eviction/submitStep2", async (payload, { rejectWithValue }) => {
//   try {
//     setAuthToken();

//     const formData = new FormData();

//     formData.append("eviction_id", payload.eviction_id);

//     // ✅ delivery_method is an array now
//     if (Array.isArray(payload.delivery_method) && payload.delivery_method.length > 0) {
//       payload.delivery_method.forEach((m) => {
//         if (m) formData.append("delivery_method", m);
//         // If your backend expects delivery_method[] instead:
//         // formData.append("delivery_method[]", m);
//       });
//     }

//     // ✅ file
//     if (payload.proof_of_service) {
//       formData.append("proof_of_service", payload.proof_of_service);
//     }

//     if (payload.tenant_email) formData.append("tenant_email", payload.tenant_email);
//     if (payload.tenant_name) formData.append("tenant_name", payload.tenant_name);
//     if (payload.landlord_name) formData.append("landlord_name", payload.landlord_name);
//     if (payload.landlord_email) formData.append("landlord_email", payload.landlord_email);
//     if (payload.property_address) formData.append("property_address", payload.property_address);
//     if (payload.service_address) formData.append("service_address", payload.service_address);

//     if (payload.rent_a_mailbox !== undefined) {
//       formData.append("rent_a_mailbox", String(payload.rent_a_mailbox));
//     }

//     if (payload.days !== undefined) {
//       formData.append("days", String(payload.days));
//     }

//     if (payload.court_venue) formData.append("court_venue", payload.court_venue);

//     // ✅ add tel (you were missing this)
//     if (payload.court_tel_no) formData.append("court_tel_no", payload.court_tel_no);

//     if (payload.verify_tel_court_number !== undefined) {
//       formData.append("verify_tel_court_number", String(payload.verify_tel_court_number));
//     }

//     if (payload.verify_court_vanue !== undefined) {
//       formData.append("verify_court_vanue", String(payload.verify_court_vanue));
//     }

//     if (payload.date) formData.append("date", payload.date);

//     const response: EvictionResponse = await evictionService.submitStep2(formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });

//     if (!response?.success || response?.status === 400) {
//       return rejectWithValue(response?.message || "Failed to submit step 2");
//     }

//     return response.data;
//   } catch (error: any) {
//     return rejectWithValue(
//       error?.response?.data?.message || error?.message || "Failed to submit step 2"
//     );
//   }
// });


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

    // axios response usually: { data: { success, message, data } }
    const res: any = await evictionService.cure(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const envelope = res?.data ?? res;
    // console.log("envelope at cure", envelope)

    const ok = envelope?.success !== false && envelope?.status !== 400;

    if (!ok) {
      return rejectWithValue(envelope?.message || "Failed to generate cure petition");
    }

    // ✅ most common: envelope.data contains payload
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