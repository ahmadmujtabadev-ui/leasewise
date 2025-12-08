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

  getLegalNotices(): Promise<ApiResponse<any>> {
    return this.get(`/${this.prefix}/get_legal_notice`, {});
  }

  // NEW: GET /legalNotice/get_legal_notice_single/:id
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

}

export const legalNoticeBaseService = new LegalNoticeBaseService();
