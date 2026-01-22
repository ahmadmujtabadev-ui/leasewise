import { HttpService } from "..";

class SubLeaseBaseService extends HttpService {
  // ✅ allow query params (status/start_date/end_date/page/page_size)
  getAll = (params?: Record<string, string | number | boolean>) => this.get(`sublease/`, params ?? {});

  getOne = (id: string) => this.get(`sublease/get/${encodeURIComponent(id)}`, {});
  deleteSublease = (id: string) => this.delete(`sublease/delete/${encodeURIComponent(id)}`);

  uploadLease = (formData: FormData) =>
    this.post(`sublease/upload_lease`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  uploadConsent = (formData: FormData) =>
    this.post(`sublease/upload_consent`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  uploadReview = (formData: FormData) =>
    this.post(`sublease/review`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  submit = (formData: FormData) =>
    this.post(`sublease/submit`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  updateVariable = (id: string, formData: FormData) =>
    this.put(`sublease/update_variable/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  updateClauses = (id: string) => this.post(`sublease/update_clauses/${encodeURIComponent(id)}`, {});

  comment = (id: string, formData: FormData) =>
    this.post(`sublease/comment/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  download = (id: string, isCertificate: boolean) =>
    this.get(`sublease/download/${encodeURIComponent(id)}/${isCertificate}`, {});

  addSign = (id: string, formData: FormData) =>
    this.post(`sublease/add_sign/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  approveSublease = (id: string) => this.post(`sublease/approve_sublease/${encodeURIComponent(id)}`, {});
  finalizeSublease = (id: string) => this.post(`sublease/finalize_sublease/${encodeURIComponent(id)}`, {});
}

export const subLeaseBaseService = new SubLeaseBaseService();
