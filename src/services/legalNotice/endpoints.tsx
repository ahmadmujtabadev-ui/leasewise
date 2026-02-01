/* eslint-disable @typescript-eslint/no-explicit-any */

import { HttpService } from "../index";
import { ApiResponse } from "@/types/assignments";

class LegalNoticeBaseService extends HttpService {
  private readonly prefix = "legalNotice";

  postLegalNotice(form: FormData): Promise<ApiResponse<any>> {
    return this.post(`/${this.prefix}/post_legal_notice`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  sendMail(form: FormData): Promise<ApiResponse<any>> {
    return this.post(`/${this.prefix}/send_mail`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  resendMail(legalNoticeId: string): Promise<ApiResponse<any>> {
    return this.put(`/${this.prefix}/resend_mail/${legalNoticeId}`, {});
  }

  // getLegalNotices(): Promise<ApiResponse<any>> {
  //   return this.get(`/${this.prefix}/get_legal_notice`, {});
  // }

  // legalNoticeBaseService.ts
  getLegalNotices(page = 1, limit = 10): Promise<ApiResponse<any>> {
    return this.get(`/${this.prefix}/get_legal_notice`, {
      params: { page, limit },
    });
  }

  getLegalNoticeSingle(legalNoticeId: string): Promise<ApiResponse<any>> {
    return this.get(
      `/${this.prefix}/get_legal_notice_single/${legalNoticeId}`,
      {}
    );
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

  deleteLegalNotice(id: string): Promise<ApiResponse> {
    return this.delete(`/${this.prefix}/delete_legal_notice/${id}`, {});
  }

  uploadLegalNoticeFile(form: FormData): Promise<ApiResponse<any>> {
    return this.post(`/${this.prefix}/upload_legal_notice`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }


}

export const legalNoticeBaseService = new LegalNoticeBaseService();