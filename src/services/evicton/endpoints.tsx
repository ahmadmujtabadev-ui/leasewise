/* eslint-disable @typescript-eslint/no-explicit-any */
// services/eviction/eviction.service.ts

import { HttpService } from "../index";

export enum EvictionReason {
  NON_PAYMENT = "Non-payment of Rent",
  ILLEGAL_ACTIVITY = "Illegal Activity",
  HOLDOVER_TENANT = "Holdover Tenant",
  OTHER = "Other",
}

export enum DeliveryMethod {
  EMAIL = "Email",
  CERTIFIED_MAIL = "Certified Mail",
  IN_PERSON = "In-person Delivery",
  POSTING_ON_DOOR = "Posting on Door",
}

export interface Eviction {
  id: string;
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
  court_venue?: string;
  verify_tel_court_number?: boolean;
  verify_court_vanue?: boolean;
  date?: string;
}

export interface Step3Data {
  countdown_days?: number;
  days_status?: string;
  notice_served_date?: string;
  cure_period_end?: string;
  is_cured?: boolean;
}

export interface EvictionListResponse {
  success: boolean;
  data: Eviction[];
  message?: string;
}

export interface EvictionResponse {
  success: boolean;
  data: Eviction;
  message?: string;
}

export interface Step3Response {
  success: boolean;
  data: {
    eviction_id: string;
    day?: number;
    days_status?: string;
  };
  message?: string;
}

export interface DeleteEvictionResponse {
  success: boolean;
  message?: string;
}

class EvictionService extends HttpService {
  private readonly prefix = "eviction";

  getEvictions = (): Promise<EvictionListResponse> =>
    this.get(`/${this.prefix}`, {});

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
}

export const evictionService = new EvictionService();
