// src/services/docStorage/endpoint.ts
import { HttpService } from "..";
import type { DocType } from "@/types/docStorage";

class DocStorageService extends HttpService {
  getStorage = (params: {
    page?: number;
    page_size?: number;
    date?: string;
    q?: string;
    doc_type?: DocType | null; // "all" allowed
    sort?: string;
  }) => this.get(`docstorage/get`, params ?? {})
  
  getDashboard = (params: {
    page?: number;
    page_size?: number;
    date?: string;
    q?: string;
    doc_type?: DocType | null; // "all" allowed
    sort?: string;
  }) => this.get(`docstorage/get_dashboard`, params ?? {});

}

export const docStorageService = new DocStorageService();