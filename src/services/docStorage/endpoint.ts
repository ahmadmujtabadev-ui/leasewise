import { HttpService } from "..";

class DocStorageService extends HttpService {
  // GET docstorage/get?page=1&page_size=10
  getStorage = (params: { page?: number; page_size?: number; date?: string }) =>
    this.get(`docstorage/get`, params ?? {});
}

export const docStorageService = new DocStorageService();
