/* eslint-disable @typescript-eslint/no-explicit-any */

import { HttpService } from "../index";

export interface Estoppel {
  id?: string;
  _id?: string;

  title?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;

  file_url?: string;
  download_url?: string;

  [key: string]: any;
}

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

class EstoppelService extends HttpService {
  private readonly prefix = "estoppels";

  getEstoppels = (): Promise<EstoppelListResponse> => this.get(`/${this.prefix}/get`, {});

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
}

export const estoppelService = new EstoppelService();
