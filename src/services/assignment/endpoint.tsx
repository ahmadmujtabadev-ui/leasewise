import { HttpService } from "../index";
import {
  ApiResponse,
  AssignmentApi,
  AssignmentRow,
  ClauseApprovalApiStatus,
  SignersDetailsUpdateBody,
} from "@/types/assignments";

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

  getAssignments(): Promise<ApiResponse<AssignmentRow[]>> {
    return this.get(`/${this.prefix}/get`, {});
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