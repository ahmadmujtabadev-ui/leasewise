/* eslint-disable @typescript-eslint/no-explicit-any */

import { HttpService } from "../index";

// Existing interfaces...
export interface Estoppel {
  id?: string;
  _id?: string;
  TitleEstoppel?: string;
  Requested_by?: string;
  Name?: string;
  Email?: string;
  Title?: string;
  Company?: string;
  SendCopyTo?: string;
  Purpose?: string;
  Attachments?: string;
  SignerName?: string;
  SignerEmail?: string;
  SignerTitle?: string;
  SignerCompany?: string;
  CCRecipient?: string;
  
  Certificate?: {
    metadata?: {
      tenant?: string;
      landlord?: string;
      premises?: string;
      commencement_date?: string;
      expiration_date?: string;
    };
    details?: {
      possession_and_renewal?: string;
      default_status?: string;
      monthly_base_rent?: string;
      additional_charges?: string;
      next_rent_payment?: string;
      prepaid_rent?: string;
      security_deposit?: string;
      offsets_defenses_claims?: string;
      purchase_rights?: string;
      ownership_interest?: string;
      lease_status?: string;
      entire_agreement?: string;
    };
  };
  
  Varibles?: {
    Current_Base_Rent?: number;
    Paid_through?: string | number;
    Security_deposit?: number;
    Options_remaining?: number;
    Landlord_notice_address?: string;
    Tenant_notice_address?: string;
    Exception_text?: string;
  };
  
  title?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  file_url?: string;
  download_url?: string;

  [key: string]: any;
}

// NEW: Signature-related interfaces
export interface SignatureSigner {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  signed: boolean;
  sign_url?: string | null;
  sign_type?: string | null;
  sentAt?: string;
  signedAt?: string;
}

export interface EstoppelSignatureData {
  state: "ready" | "in_progress";
  signers: SignatureSigner[];
}

export interface EstoppelSignatureResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

export interface AddSignerPayload {
  signType: string; // "IMG" or "text"
  signText?: string;
  signImg?: File;
}

// NEW: Email-related interfaces
export interface AddMailResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

// Existing response interfaces...
export interface EstoppelListResponse {
  success: boolean;
  status?: number;
  data: any; 
  message?: string;
}

export interface EstoppelResponse {
  success: boolean;
  status?: number;
  data: any; 
  message?: string;
}

export interface DeleteEstoppelResponse {
  success: boolean;
  status?: number;
  message?: string;
}

export interface UploadEstoppelResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

export interface DownloadEstoppelResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

export interface UpdateVariablesResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

export interface AddCommentResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

export interface UpdateDraftResponse {
  success: boolean;
  status?: number;
  data?: any;
  message?: string;
}

class EstoppelService extends HttpService {
  private readonly prefix = "estoppels";

  getEstoppels = (): Promise<EstoppelListResponse> => 
    this.get(`/${this.prefix}/get`, {});

  getEstoppelById = (estoppelId: string): Promise<EstoppelResponse> =>
    this.get(`/${this.prefix}/getSingle/${encodeURIComponent(estoppelId)}`, {});

  deleteEstoppel = (estoppelId: string): Promise<DeleteEstoppelResponse> =>
    this.delete(`/${this.prefix}/deleteSingle/${encodeURIComponent(estoppelId)}`, {});

  submitEstoppel = (formData: FormData, options = {}): Promise<EstoppelResponse> =>
    this.post(`/${this.prefix}/submit`, formData, options);

  uploadEstoppel = (formData: FormData, options = {}): Promise<UploadEstoppelResponse> =>
    this.post(`/${this.prefix}/uploadEstoppel`, formData, options);

  downloadEstoppel = (estoppelId: string, options = {}): Promise<any> =>
    this.get(`/${this.prefix}/Download/${encodeURIComponent(estoppelId)}`, options);

  updateVariables = (estoppelId: string, formData: FormData, options = {}): Promise<UpdateVariablesResponse> =>
    this.put(`/${this.prefix}/update_variables/${encodeURIComponent(estoppelId)}`, formData, options);

  addComment = (estoppelId: string, formData: FormData, options = {}): Promise<AddCommentResponse> =>
    this.post(`/${this.prefix}/comment/${encodeURIComponent(estoppelId)}`, formData, options);

  // Signature endpoints
  addSign = (estoppelId: string, formData: FormData, options = {}): Promise<EstoppelSignatureResponse> =>
    this.post(`/${this.prefix}/addSign/${encodeURIComponent(estoppelId)}`, formData, options);

  // NEW: Email endpoint
  addMail = (estoppelId: string, formData: FormData, options = {}): Promise<AddMailResponse> =>
    this.post(`/${this.prefix}/add_mail/${encodeURIComponent(estoppelId)}`, formData, options);
 // Inside EstoppelService class
updateDraft = (estoppelId: string, formData: FormData, options = {}): Promise<UpdateDraftResponse> =>
  this.post(`/${this.prefix}/updateDraft/${encodeURIComponent(estoppelId)}`, formData, options);

}

export const estoppelService = new EstoppelService();