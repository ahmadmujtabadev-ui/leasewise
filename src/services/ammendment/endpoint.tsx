/* eslint-disable @typescript-eslint/no-explicit-any */

import { HttpService } from "../index";
import { ApiResponse } from "@/types/assignments";

export interface AmendmentSubmitBody {
  base_lease_id: string;
  amendment_reason: string;
  effective_date: string;
  description?: string;
  tenant_name: string;
  tenant_email: string;
  landlord_name: string;
  jurisdiction?: string;
  landlord_email: string;
}

export interface ClauseDetails {
  title: string;
  current_version: string;
  clause_details: string;
  comment: any[];
  status: string;
}

export interface SignatureSigner {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "pending" | "Pending" | "sent" | "signed";
  signed?: boolean;
  sentAt?: string;
  signedAt?: string;
}

export interface AmendmentSignatureData {
  signers: SignatureSigner[];
  state: string;
  amendment_id: string;
  amendment: SignatureSigner[]
}


export interface Amendment {
  _id: string;
  base_lease_id: string;
  amendment_reason: string;
  effective_date: string;
  description?: string;
  tenant_name: string;
  tenant_email: string;
  landlord_name: string;
  landlord_email: string;
  status: 'In Review' | 'Executed' | 'Awaiting Signature';
  created_at: string;
  updated_at: string;
  internal_review_clauses?: Record<string, ClauseDetails>;
  amendments?: string;
  partyInfo?: {
    tenant_name: string;
    tenant_email: string;
    landlord_name: string;
    landlord_email: string;
  };
  amendment_details?: {
    amendment_reason: string;
    effective_date: string;
    description?: string;
  };
  variables?: {
    data: Record<string, any>;
  };
}
interface AmendmentDetails {
  effective_date?: string;
  // add other fields from amendment_details if they exist
}

export interface AmendmentRow {
  title?: string;
  amendment_details?: AmendmentDetails | null;
  effective_date?: string; // keep if you still have a top-level field
  _id: string;
  amendments?: Amendment;
  id: string;
  type: string;
  property: string;
  status: 'In Review' | 'Executed' | 'Signature' | 'Draft';
  effectiveDate: string;   // or make this optional if needed
}

export interface UpdateClausePayload {
  heading: string;
  text: string;
}

export interface UpdateAmendmentVariablesPayload {
  id: string;
  body: { variables: Record<string, any>; effective_date?: string };
}

export type AmendmentStatusFilter = "All" | "Draft" | "Review" | "Signature" | "Executed";

// backend uses "In Review" but UI says "Review"
export const toApiStatus = (s: AmendmentStatusFilter): AmendmentRow["status"] | undefined => {
  if (s === "All") return undefined;
  if (s === "Review") return "In Review";
  return s as AmendmentRow["status"];
};

export type AmendmentsListQuery = {
  page?: number;  // 1-based
  limit?: number; // default 10
  status?: AmendmentRow["status"]; // "Draft" | "In Review" | "Signature" | "Executed"
};

export type PaginationMeta = {
  current_page: number;
  limit: number;
  total_items: number;
  total_pages: number;
};

export type AmendmentsListResponse = {
  amendments: AmendmentRow[];
  pagination: PaginationMeta;
};


class AmendmentBaseService extends HttpService {
  private readonly prefix = "amendment";

  submitAmendment(form: FormData): Promise<ApiResponse> {
    return this.post(`/${this.prefix}/submit`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  getAmendments(params: any): Promise<ApiResponse<AmendmentsListResponse>> {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.status) qs.set("status", String(params.status));

    const url = `/${this.prefix}/get_all${qs.toString() ? `?${qs.toString()}` : ""}`;
    return this.get(url, {});
  }

  getAmendmentById(id: string): Promise<ApiResponse<Amendment>> {
    return this.get(`/${this.prefix}/${id}/get`, {});
  }

  updateAmendment(id: string, body: Partial<AmendmentSubmitBody>): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/update/${id}`, body, {});
  }

  deleteAmendment(id: string): Promise<ApiResponse> {
    return this.delete(`/${this.prefix}/${id}`, {});
  }

  updateClause(amendmentId: string, body: UpdateClausePayload): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/${amendmentId}/clauses`, body, {});
  }

  // NEW: Upload assignment file endpoint
  uploadAmendmentFile(form: FormData): Promise<ApiResponse> {
    return this.post(`/${this.prefix}/upload_file_amendment`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  updateVariables(
    id: string,
    body: { variables: Record<string, any>; effective_date?: string }
  ): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/${id}/variables`, body, {});
  }

  getSignatureData(
    id: string
  ): Promise<ApiResponse<AmendmentSignatureData>> {
    return this.post(`/${this.prefix}/${id}/submit`, {
      status: "Signature",
    });
  }

  getExecuteData(
    id: string
  ): Promise<ApiResponse<AmendmentSignatureData>> {
    return this.post(`/${this.prefix}/${id}/execute`, {
      status: "Execute",
    });
  }

  downloadTemplate(id: string): Promise<{ status: number; data: Blob }> {
    return this.get(`/${this.prefix}/${id}/download`, {
      responseType: "blob",
    }) as unknown as Promise<{ status: number; data: Blob }>;
  }

  downloadCertificate(id: string): Promise<{ status: number; data: Blob }> {
    return this.get(`/${this.prefix}/${id}/download_certificate`, {
      responseType: "blob",
    }) as unknown as Promise<{ status: number; data: Blob }>;
  }
}

export const amendmentBaseService = new AmendmentBaseService();