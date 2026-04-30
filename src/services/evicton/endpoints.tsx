/* eslint-disable @typescript-eslint/no-explicit-any */

import { ApiResponse } from "@/types/assignments";
import { HttpService } from "../index";

export enum EvictionReason {
  NON_PAYMENT = "Non-payment of Rent",
  ILLEGAL_ACTIVITY = "Illegal Activity",
  HOLDOVER_TENANT = "Holdover Tenant",
  OTHER = "Other",
}

export interface Step6NewResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
    feedback_attached_url?: string | null;
  };
  message?: string;
}

export interface UploadedSupportingDocumentGroup {
  key: string;
  file_uploaded_links: string[];
  file_count: number;
  created_at: string;
}

export interface UploadSupportingDocumentsResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    documents: Record<string, UploadedSupportingDocumentGroup>;
    errors: string[];
  };
}

export enum DeliveryMethod {
  EMAIL = "Email",
  CERTIFIED_MAIL = "Certified Mail",
  IN_PERSON = "In-person Delivery",
  POSTING_ON_DOOR = "Posting on Door",
}

export interface DownloadWritResponse {
  success: boolean;
  status?: number;
  data?: {
    eviction_id: string;
    writ_of_possession?: string;
    eviction?: any;
  };
  message?: string;
}

export interface ProofOfServiceVerification {
  is_valid: boolean;
  document_type: string;
  notice_days: number | null;
  notice_date: string | null;
  comment: string;
}

export interface ProofOfServiceVerificationResponse {
  success: boolean;
  status?: number;
  message?: string;
  data: {
    proof_of_service_url: string;
    verification: ProofOfServiceVerification;
  };
}

export enum FilingMethod {
  E_FILE = "E-file (Electronic Filing)",
  IN_PERSON = "In-person Filing",
  // FAIR = "FAIR (Filing Assistance and Information Resource)",
}

export const filingMethodOptions = Object.values(FilingMethod).map((method) => ({
  value: method,
  disabled: method === FilingMethod.E_FILE,
  badge: method === FilingMethod.E_FILE ? "Coming Soon" : null,
}));

export type HearingOutcome =
  | "Judgment for Landlord"
  | "Judgment for Tenant"
  | "Case Dismissed"
  | "Stipulation";

export interface Eviction {
  eviction: string,
  id?: string;
  _id?: string;
  evictions: any,
  title: string;
  juridiction: string;
  county: string;
  eviction_reason: EvictionReason;
  event_date: string;
  addition_notes?: string;
  base_lease_id?: string;
  created_at?: string;
  updated_at?: string;
  status?: string;

  step_1_data?: Step1Data;
  step_2_data?: Step2Data;
  step_3_data?: Step3Data;
  petition_text?: string;
  petition_html?: string;
  petition_url?: string;

  hearing_date?: string;
  hearing_time?: string;
  case_number?: string;

  hearing_outcome?: HearingOutcome | string;
  judgment_date?: string;

  lock_out_date?: string;
  lock_out_time?: string;
  confirm_date?: boolean;
  confirm_time?: boolean;

  appeal_petition_url?: string;
  appeal_petition_html?: string;
  appeal_petition_text?: string;

  proof_of_service_url?: string;
  proof_of_service_verification?: ProofOfServiceVerification;
}

export interface Step1Data {
  title: string;
  juridiction: string;
  county: string;
  eviction_reason: EvictionReason;
  event_date: string;
  addition_notes?: string;
  base_lease_id?: string;
  eligibility_status?: boolean;
}

export interface Step2Data {
  tenant_email?: string;
  tenant_name?: string;
  landlord_name?: string;
  landlord_email?: string;
  property_address?: string;
  service_address?: string;
  delivery_method: DeliveryMethod;
  rent_a_mailbox?: boolean;
  days?: number;
  Late_fee?: string;
  late_fee_percent?: string;
  Attorney_fee?: string;
  months_in_defected?: Record<string, MonthDefaultValue>;
  paid_amounts_by_month?: Record<string, number>;
  court_venue?: string;
  verify_tel_court_number?: boolean;
  verify_court_vanue?: boolean;
  date?: string;
}

export interface GenerateDossierResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction?: Eviction;
    dosier_doc?: string;
    petition_url?: string;
    link?: {
      pdf_url?: string;
    };
  };
  message?: string;
}

export interface Step3Data {
  countdown_days?: number;
  days_status?: string;
  notice_served_date?: string;
  cure_period_end?: string;
  is_cured?: boolean;
}


export interface EvictionResponse {
  success: boolean;
  status?: number;
  data: Eviction;
  message?: string;
}

export interface Step3Response {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    day?: number;
    days_status?: string;
    eviction?: Eviction;
  };
  message?: string;
}

export interface Step4Response {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

export interface Step5Response {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

/** NEW: Step 6 response */
export interface Step6Response {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

/** NEW: Appeal response (petition generation) */
export interface AppealResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;

    // in case backend returns a direct url
    petition_url?: string;

    // or appeal-specific fields
    appeal_petition_url?: string;
    appeal_petition_html?: string;
    appeal_petition_text?: string;
  };
  message?: string;
}

/** NEW: Reschedule constable response */
export interface RescheduleConstableResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

export interface PetitionUpdateResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

export interface PetitionDownloadResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    petition_url: string;
    eviction: Eviction;
  };
  message?: string;
}


export interface UploadReceiptResponse {
  success: boolean;
  status?: number;
  data: {
    eviction_id: string;
    eviction: Eviction;
  };
  message?: string;
}

export interface DeleteEvictionResponse {
  success: boolean;
  status?: number;
  message?: string;
}

export type EvictionApiPagination = {
  current_page: number;
  limit: number;
  total_items: number;
  total_pages: number;
};

export type EvictionListResponse = {
  status?: number;
  message?: string;
  success: boolean;
  data?: {
    evictions: Eviction[];
    pagination: EvictionApiPagination;
  };
};

export type FilingFeeByCourtVenuePayload = {
  eviction_id: string;
  court_venue: string;
};

export type FilingFeeByCourtVenueResponse = {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    eviction_id: string;
    court_govt_fee?: number | string;
    eviction?: Eviction;
  };
};

export type GetEvictionsParams = {
  page?: number;
  limit?: number;
  status?: string; // e.g. "Eligibility" | ...
  q?: string;      // search query
};

export type CreateEvictionCheckoutPayload = {
  eviction_id: string;
  success_url: string;
  cancel_url: string;
};

export type CreateEvictionCheckoutResponse = {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    url?: string;
    checkout_url?: string;
    session_url?: string;
    session_id?: string;
  };
};

export interface GenerateNoticePayload {
  lease_date?: string;
  Late_fee?: string;
  late_fee_percent?: string;
  Attorney_fee?: string;
  default_type?: string;
  other_reason_for_eviction?: string | null;
  months_in_defected?: Record<string, MonthDefaultValue>;
  cure_notice_period?: number;
  delivery_method?: string[];
  county?: string;
  Notice_Clause?: string;
}

export interface GenerateNoticeResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    eviction_notice_url?: string;
    eviction_notice_html?: string;
    eviction?: any;
    picture?: string;
  };
}

export interface VerifyNoticeResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    proof_of_service_valid?: boolean;
    eviction?: any;
  };
}

class EvictionService extends HttpService {
  private readonly prefix = "eviction";

  getEvictions(params: { page?: number; limit?: number; status?: string } = {}): Promise<ApiResponse<any>> {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.status) qs.set("status", String(params.status));

    const url = `/eviction${qs.toString() ? `?${qs.toString()}` : ""}`;
    return this.get(url, {});
  }

  getEvictionById = (evictionId: string): Promise<EvictionResponse> =>
    this.get(`/${this.prefix}/${encodeURIComponent(evictionId)}`, {});

  deleteEviction = (evictionId: string): Promise<DeleteEvictionResponse> =>
    this.delete(`/${this.prefix}/${encodeURIComponent(evictionId)}`, {});

  submitStep1 = (formData: FormData, options = {}): Promise<EvictionResponse> =>
    this.post(`/${this.prefix}/submit_step_1`, formData, options);

  submitStep2 = (formData: FormData, options = {}): Promise<EvictionResponse> =>
    this.post(`/${this.prefix}/submit_step_2`, formData, options);

  submitStep3 = (formData: FormData, options = {}): Promise<Step3Response> =>
    this.post(`/${this.prefix}/submit_step_3`, formData, options);

  submitStep4 = (formData: FormData, options = {}): Promise<Step4Response> =>
    this.post(`/${this.prefix}/submit_step_4`, formData, options);

  submitStep5 = (formData: FormData, options = {}): Promise<Step5Response> =>
    this.post(`/${this.prefix}/submit_step_5`, formData, options);

  updatePetitionText = (formData: FormData, options = {}): Promise<PetitionUpdateResponse> =>
    this.post(`/${this.prefix}/update_petition_text`, formData, options);

  downloadPetition = (formData: FormData, options = {}): Promise<PetitionDownloadResponse> =>
    this.post(`/${this.prefix}/download_petition`, formData, options);

  uploadReceipt = (formData: FormData, options = {}): Promise<UploadReceiptResponse> =>
    this.post(`/${this.prefix}/upload_receipt`, formData, options);

  submitStep6 = (formData: FormData, options = {}): Promise<Step6Response> =>
    this.post(`/${this.prefix}/submit_step_6`, formData, options);

  submitStep7 = (formData: FormData, options = {}): Promise<Step6Response> =>
    this.post(`/${this.prefix}/submit_step_7`, formData, options);

  submitStep6New = (formData: FormData, options = {}): Promise<Step6NewResponse> =>
    this.post(`/${this.prefix}/submit_step_6_new`, formData, options);

  appeal = (formData: FormData, options = {}): Promise<AppealResponse> =>
    this.post(`/${this.prefix}/appeal`, formData, options);

  cure = (formData: FormData, options = {}): Promise<AppealResponse> =>
    this.post(`/${this.prefix}/cure`, formData, options);

  createEvictionCheckoutSession = (
    payload: CreateEvictionCheckoutPayload,
    options = {}
  ): Promise<CreateEvictionCheckoutResponse> =>
    this.post(`/checkout/create-session-eviction`, payload, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

  rescheduleConstable = (formData: FormData, options = {}): Promise<RescheduleConstableResponse> =>
    this.post(`/${this.prefix}/reschedule_constable`, formData, options);
  // inside EvictionService class add:
  downloadWrit = (formData: FormData, options = {}): Promise<any> =>
    this.post(`/${this.prefix}/download_writs`, formData, options);

  uploadPossession = (formData: FormData, options = {}): Promise<any> =>
    this.post(`/${this.prefix}/upload_writ_of_possession`, formData, options);

  filingFeeByCourtVenue = (
    payload: FilingFeeByCourtVenuePayload,
    options = {}
  ): Promise<FilingFeeByCourtVenueResponse> =>
    this.post(`/${this.prefix}/filing_fee_by_cort_venu`, payload, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

  verifyProofOfService = (formData: FormData, options = {}): Promise<ProofOfServiceVerificationResponse> =>
    this.post(`/${this.prefix}/proof_of_service_verification`, formData, options);

  uploadSupportingDocuments = (
    evictionId: string,
    formData: FormData,
    options = {}
  ): Promise<UploadSupportingDocumentsResponse> =>
    this.post(
      `/${this.prefix}/upload_supporting_documents/${encodeURIComponent(evictionId)}`,
      formData,
      options
    );

  generateDossier = (evictionId: string, options = {}): Promise<GenerateDossierResponse> =>
    this.post(`/${this.prefix}/dossier_generate/${encodeURIComponent(evictionId)}`, {}, options);

  generateNotice = (evictionId: string, payload: GenerateNoticePayload, options = {}): Promise<GenerateNoticeResponse> =>
    this.post(`/${this.prefix}/generate_notice/${encodeURIComponent(evictionId)}`, payload, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

  updateLegalNotice = (evictionId: string, payload: { html_notice: string }, options = {}): Promise<GenerateNoticeResponse> =>
    this.post(`/${this.prefix}/update_legal_notice/${encodeURIComponent(evictionId)}`, payload, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

  verifyNotice = (evictionId: string, options = {}): Promise<VerifyNoticeResponse> =>
    this.post(`/${this.prefix}/verify_notice/${encodeURIComponent(evictionId)}`, {}, options);
}

export const evictionService = new EvictionService();

// ─── Feedback ────────────────────────────────────────────────────────────────

export interface FeedbackItem {
  _id: string;
  name?: string;
  email?: string;
  user_id?: string;
  feedback_title: string;
  feedback_text: string;
  workflow: string;
  feedback_file?: string | null;
  feedback_attached_url?: string | null;
  user?: {
    username?: string;
    email?: string;
  };
  source?: "anonymous" | "registered" | "all" | string;
  feedback_type?: "anonymous" | "registered" | string;
  feedback_solve?: boolean;
  Read?: boolean;
  created_at?: string;
  updated_at?: string;
  solved?: boolean;
}

export type MonthDefaultValue =
  | number
  | {
      rent: number;
      paid_rent: number;
    };

export interface SolveFeedbackResponse {
  status?: number;
  success: boolean;
  message?: string;
  data?: {
    feedback_id: string;
    solved?: boolean;
    feedback?: FeedbackItem;
  };
}

export interface FeedbackListResponse {
  status?: number;
  success: boolean;
  message?: string;
  data?: {
    feedbacks: FeedbackItem[];
    pagination?: {
      current_page: number;
      limit: number;
      total_items: number;
      total_pages: number;
    };
  };
}

export interface FeedbackByIdResponse {
  status?: number;
  success: boolean;
  message?: string;
  data?: FeedbackItem;
}

class FeedbackService extends HttpService {
  submitFeedback = (formData: FormData, options = {}): Promise<any> =>
    this.post(`/feedback`, formData, options);

  getFeedbacks = (params: { page?: number; limit?: number } = {}): Promise<FeedbackListResponse> =>
    this.get(`/feedback/get`, params);

  getAnonymousFeedbackById = (feedbackId: string): Promise<FeedbackByIdResponse> =>
    this.get(`/feedback/${encodeURIComponent(feedbackId)}/anonymous`, {});

  getRegisteredFeedbackById = (feedbackId: string): Promise<FeedbackByIdResponse> =>
    this.get(`/feedback/${encodeURIComponent(feedbackId)}/registered`, {});

  getFeedbackById = (id: string): Promise<FeedbackByIdResponse> =>
    this.get(`/feedback/${encodeURIComponent(id)}`, {});

  solveFeedback = (
    id: string,
    params?: { feedback_type?: "anonymous" | "registered" | string },
    options = {}
  ): Promise<SolveFeedbackResponse> =>
    this.get(`/feedback/solve/${encodeURIComponent(id)}`, params ?? options);
}

export const feedbackService = new FeedbackService();
