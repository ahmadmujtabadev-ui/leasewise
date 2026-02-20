import { HttpService } from "../index";

// ─── Models ──────────────────────────────────────────────────────────────────

export interface RenewalReminder {
  id?: string;
  _id?: string;
  userId?: string;
  Doc_title?: string;
  Doc_url?: string;
  lease_doc_id?: string | null;
  Current_rent?: number;
  Current_term?: string;
  Escalation?: number;
  Option_window?: string;
  status?: "Draft" | "Pending" | "Executed" | string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// ─── Request Payloads ─────────────────────────────────────────────────────────

export interface CreateRenewalPayload {
  file?: File;
  lease_id?: string;
}

export interface UpdateRenewalTermsPayload {
  start_term?: string;
  end_term?: string;
  Current_rent?: string | number;
  Escalation?: string | number;
}

// ─── Response Shapes ─────────────────────────────────────────────────────────

export interface RenewalListResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    results?: RenewalReminder[];
    items?: RenewalReminder[];
    [key: string]: unknown;
  };
}

export interface RenewalResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: RenewalReminder | { [key: string]: unknown };
}

export interface RenewalUpdateResponse {
  success: boolean;
  status?: number;
  message?: string;
  data?: {
    id?: string;
    updated_fields?: string[];
    [key: string]: unknown;
  };
}

// ─── Service ─────────────────────────────────────────────────────────────────

class RenewalService extends HttpService {
  private readonly prefix = "renewal";

  getAll = (page = 1, limit = 10): Promise<RenewalListResponse> =>
    this.get(`/${this.prefix}?page=${page}&limit=${limit}`, {});

  getById = (reminderId: string): Promise<RenewalResponse> =>
    this.get(`/${this.prefix}/${encodeURIComponent(reminderId)}`, {});

  create = (formData: FormData, options = {}): Promise<RenewalResponse> =>
    this.post(`/${this.prefix}`, formData, options);

  updateTerms = (reminderId: string, formData: FormData, options = {}): Promise<RenewalUpdateResponse> =>
    this.put(`/${this.prefix}/${encodeURIComponent(reminderId)}`, formData, options);
}

export const renewalService = new RenewalService();