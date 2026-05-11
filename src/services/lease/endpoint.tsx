/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpService } from "../index";

type ClauseAction = "manual_edit" | "accept_ai_suggestion" | "approved" | "rejected";

export interface UpdateClausePayload {
  clause_id: string;
  clause_key: string;
  details: string;
  action: ClauseAction;
}

export type GetLeasesParams = {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
};

// ✅ NEW: Response type for exhibit upload
export interface UploadExhibitResponse {
  success: boolean;
  status: number;
  message: string;
  data: {
    id: string;
    preview_url: string;
    [key: string]: any;
  };
}

class LeaseBaseService extends HttpService {
  private readonly prefix: string = "dashboard";

  auth = (data: any): Promise<any> => this.get(this.prefix + ``, data);

  submitLease = (data: any, option = {}): Promise<any> =>
    this.post(this.prefix + `/upload_lease_tenant`, data, option);

  createLease = (data: any, option = {}): Promise<any> =>
    this.post(`/leases`, data, option);

  userleasedetails = (): Promise<any> =>
    this.get(`termination/lease_of_user_for_termination`, {});

  draftLease = (): Promise<any> =>
    this.get("/leases/draft", {});

  terminatelease = (data: any, options = {}): Promise<any> =>
    this.post(`/termination`, data, options);

  getClauseDetails(leaseId: string, clauseDocId: string): Promise<any> {
    return this.get(
      `clause/read_singple_clause/${encodeURIComponent(leaseId)}/${encodeURIComponent(clauseDocId)}`
    )
  }
  deleteLease = (id: string): Promise<any> =>
    this.delete(`/leases/delete_leases/${id}`, {});

  getSingleLeaseDetail(leaseId: string): Promise<any> {
    return this.get(`/leases/get_leases/${encodeURIComponent(leaseId)}`);
  }

  bulkApproveLowRisk(leaseId: string, body: { section?: string } = {}): Promise<any> {
    return this.put(`/leases/bulk_approve_low_risk/${encodeURIComponent(leaseId)}`, body);
  }

  getLeases(params: GetLeasesParams = {}): Promise<any> {
    const qs = new URLSearchParams();

    if (params.page != null) qs.set("page", String(params.page));
    if (params.limit != null) qs.set("limit", String(params.limit));

    const q = params.q?.trim();
    if (q) qs.set("q", q);

    const status = params.status?.trim();
    if (status) qs.set("status", status);

    if (params.sortBy) qs.set("sortBy", params.sortBy);
    if (params.sortDir) qs.set("sortDir", params.sortDir);

    const query = qs.toString();
    return this.get(query ? `/leases/get?${query}` : `/leases/get`);
  }

  updateClauseDetailOrCurrentVersion(
    clauseId: string,
    body: UpdateClausePayload
  ): Promise<any> {
    return this.put(
      `clause/clause_detail_or_current_version_update_single_clauses_of_single_lease/${encodeURIComponent(clauseId)}`,
      body
    );
  };

  updateLandlordClauseDetailOrCurrentVersion(
    clauseId: string,
    body: UpdateClausePayload
  ): Promise<any> {
    return this.put(
      `landlord_loi/clause_detail_or_current_version/${encodeURIComponent(clauseId)}`,
      body
    );
  };

  approveLOIclause(
    clauseId: string,
    body: UpdateClausePayload
  ): Promise<any> {
    return this.put(
      `clause/reject_or_approve_single_clauses_of_single_LOI/${encodeURIComponent(clauseId)}`,
      body
    );
  }

  rejectLOIclause(
    clauseId: string,
    body: UpdateClausePayload
  ): Promise<any> {
    return this.put(
      `clause/reject_or_approve_single_clauses_of_single_LOI/${encodeURIComponent(clauseId)}`,
      body
    );
  }

  acceptClauseSuggestion(
    clauseId: string,
    clause_key: string,
    details: string
  ): Promise<any> {
    return this.updateClauseDetailOrCurrentVersion(clauseId, {
      clause_id: clauseId,
      clause_key,
      details,
      action: "accept_ai_suggestion",
    });
  }

  saveClauseManualEdit(
    clauseId: string,
    clause_key: string,
    details: string
  ): Promise<any> {
    return this.updateClauseDetailOrCurrentVersion(clauseId, {
      clause_id: clauseId,
      clause_key,
      details,
      action: "manual_edit",
    });
  }

  // ✅ NEW: Upload exhibits endpoint
  uploadExhibits = (formData: FormData, options = {}): Promise<UploadExhibitResponse> => {
    return this.post(`/leases/upload_Exhibits`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      ...options,
    });
  };
}

export const leaseBaseService = new LeaseBaseService();
export type { ClauseAction };
