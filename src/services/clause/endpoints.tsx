/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpService } from "../index";

export type BulletKey = { section: string; bullet_number: string | number };
export type AddBulletCommentPayload = BulletKey & { text: string };
export type ChangeBulletTextPayload = BulletKey & { text: string };
export type ApproveRejectPayload = BulletKey & { action: "approved" | "rejected" };
export type SendToLandlordPayload = {
  email: string;
  lease_id: string;
};

export type AddLeaseSignInput = {
  sign_type: "image" | "text";
  sign_text?: string;
  signature_img?: File;
};

export type AddNewClausePayload = {
  section: string;
  clause_key: string;
  text: string;
};

class ClauseBaseService extends HttpService {
  addBulletComment(leaseId: string, payload: AddBulletCommentPayload): Promise<any> {
    return this.put(`leases/comment/${leaseId}`, payload);
  }

  changeBulletText(leaseId: string, payload: ChangeBulletTextPayload): Promise<any> {
    return this.put(`leases/clause_change/${leaseId}`, payload);
  }

  approveOrRejectBullet(leaseId: string, payload: ApproveRejectPayload): Promise<any> {
    return this.put(`leases/approve_or_reject/${leaseId}`, payload);
  }

  addLeaseSign(leaseId: string, formData: FormData): Promise<any> {
    return this.post(`leases/add_sign/${leaseId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  sendToLandlord(payload: SendToLandlordPayload): Promise<any> {
    return this.post(`leases/send_to_landlord`, payload);
  }

  addNewClause(leaseId: string, payload: AddNewClausePayload): Promise<any> {
    return this.post(`leases/add_new_clause/${leaseId}`, payload);
  }

}

export const clauseBaseService = new ClauseBaseService();
