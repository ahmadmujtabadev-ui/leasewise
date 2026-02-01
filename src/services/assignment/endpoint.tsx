/* eslint-disable @typescript-eslint/no-explicit-any */

import { HttpService } from "../index";
import {
  ApiResponse,
  AssignmentApi,
  ClauseApprovalApiStatus,
  SignersDetailsUpdateBody,
} from "@/types/assignments";
import { AssignmentsListPayload } from "./asyncThunk";

class AssignmentBaseService extends HttpService {
  private readonly prefix = "assignment";

  submitAssignment(form: FormData): Promise<ApiResponse> {
    return this.post(`/${this.prefix}/submit`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  uploadAssignmentFile(form: FormData): Promise<ApiResponse> {
    return this.post(`/${this.prefix}/upload_file_assignment`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

// getAssignments(params: GetAssignmentsParams): Promise<ApiResponse<AssignmentsListPayload>> {
//   return this.get(`/${this.prefix}/get`, {
//     params: {
//     },
//   });
// }

//  getAssignments = (params?: GetAssignmentsParams): Promise<AssignmentsListPayload> =>
//   this.get(`/${this.prefix}/GET`, { params });

 getAssignments(params: any): Promise<ApiResponse<AssignmentsListPayload>> {
    const qs = new URLSearchParams();
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    if (params.status) qs.set("status", String(params.status));

    const url = `/${this.prefix}/get${qs.toString() ? `?${qs.toString()}` : ""}`;
    return this.get(url, {});
  }


  getAssignmentById(id: string): Promise<ApiResponse<AssignmentApi>> {
    return this.get(`/${this.prefix}/${id}`, {});
  }

  approveClause(  
    id: string,
    data: { clause_name: string; status: ClauseApprovalApiStatus }
  ): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/approve_clause/${id}`, data, {});
  }

  updateUsersDetails(id: string, body: SignersDetailsUpdateBody): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/update_users_details/${id}`, body, {});
  }
  
  updateClauseText(
    id: string,
    body: { clause_name: string; text: string }
  ): Promise<ApiResponse> {
    return this.put(`/${this.prefix}/update_clause/${id}`, body, {});
  }

  downloadTemplate(id: string): Promise<{ status: number; data: Blob }> {
    return this.get(`/${this.prefix}/download_template/${id}`, {
      responseType: "blob",
    }) as unknown as Promise<{ status: number; data: Blob }>;
  }

  downloadCertificate(id: string): Promise<{ status: number; data: Blob }> {
    return this.get(`/${this.prefix}/download_certificate/${id}`, {
      responseType: "blob",
    }) as unknown as Promise<{ status: number; data: Blob }>;
  }

  deleteAssignment(id: string): Promise<ApiResponse> {
    return this.delete(`/${this.prefix}/${id}`, {});
  }
}

export const assignmentBaseService = new AssignmentBaseService();