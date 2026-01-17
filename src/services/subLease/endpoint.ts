import { HttpService } from "..";

class SubLeaseBaseService extends HttpService {
  getAll = () => this.get(`sublease/`, {});
  getOne = (id: string) => this.get(`sublease/get/${encodeURIComponent(id)}`, {});
  deleteSublease = (id: string) => this.delete(`sublease/delete/${encodeURIComponent(id)}`);

  uploadLease = (formData: FormData) =>
    this.post(`sublease/upload_lease`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  uploadConsent = (formData: FormData) =>
    this.post(`sublease/upload_consent`, formData, { headers: { "Content-Type": "multipart/form-data" } });
  uploadReview = (formData: FormData) =>
    this.post(`sublease/review`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });

  submit = (formData: FormData) =>
    this.post(`sublease/submit`, formData, { headers: { "Content-Type": "multipart/form-data" } });

  updateVariable = (id: string, formData: FormData) =>
    this.put(`sublease/update_variable/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  updateClauses = (id: string) =>
    this.post(`sublease/update_clauses/${encodeURIComponent(id)}`, {});


  comment = (id: string, formData: FormData) =>
    this.post(`sublease/comment/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  // ✅ your API: /download/:id/false OR /download/:id/true
  download = (id: string, isCertificate: boolean) =>
    this.get(`sublease/download/${encodeURIComponent(id)}/${isCertificate}`, {});

  addSign = (id: string, formData: FormData) =>
    this.post(`sublease/add_sign/${encodeURIComponent(id)}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

  // ✅ new API: POST, no payload
  approveSublease = (id: string) => this.post(`sublease/approve_sublease/${encodeURIComponent(id)}`, {});
  finalizeSublease = (id: string) => this.post(`sublease/finalize_sublease/${encodeURIComponent(id)}`, {});
}

export const subLeaseBaseService = new SubLeaseBaseService();
