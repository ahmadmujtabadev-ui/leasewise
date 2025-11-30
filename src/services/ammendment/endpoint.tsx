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
  landlord_email: string;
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
}

export interface AmendmentRow {
  id: string;
  type: string;
  property: string;
  status: 'In Review' | 'Executed' | 'Awaiting Signature';
  effectiveDate: string;
}

class AmendmentBaseService extends HttpService {
  private readonly prefix = "amendment";

  submitAmendment(form: FormData): Promise<ApiResponse> {
    return this.post(`/${this.prefix}/`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  getAmendments(): Promise<ApiResponse<AmendmentRow[]>> {
    return this.get(`/${this.prefix}/`, {});
  }

  getAmendmentById(id: string): Promise<ApiResponse<Amendment>> {
    return this.get(`/${this.prefix}/${id}`, {});
  }

  updateAmendment(id: string, body: Partial<AmendmentSubmitBody>): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/update/${id}`, body, {});
  }

  deleteAmendment(id: string): Promise<ApiResponse> {
    return this.delete(`/${this.prefix}/${id}`, {});
  }
}

export const amendmentBaseService = new AmendmentBaseService();