/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  AxiosHeaders,            // 👈 add this

  CancelTokenSource
} from "axios";
import Config from "../config/index";
import ls from "localstorage-slim";

const readAccessToken = (): string => {
  const slimToken = ls.get("access_token", { decrypt: true });
  if (typeof slimToken === "string" && slimToken.trim()) return slimToken;

  if (typeof window !== "undefined") {
    const rawToken = window.localStorage.getItem("access_token");
    if (rawToken?.trim()) return rawToken;
  }

  return "";
};

export class HttpService {
  private axiosInstance: AxiosInstance;
  private cancelTokenSources: Map<string, CancelTokenSource> = new Map();

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: Config.API_ENDPOINT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = readAccessToken();

        // Normalize to AxiosHeaders so we can safely .set()
        const h = AxiosHeaders.from(config.headers);

        if (token) h.set("Authorization", `Bearer ${token}`);
        if (Config.API_ENDPOINT.includes("ngrok")) {
          h.set("ngrok-skip-browser-warning", "true");
        }

        // keep your defaults if you want
        if (!h.has("Content-Type")) h.set("Content-Type", "application/json");
        if (!h.has("Accept")) h.set("Accept", "application/json");

        config.headers = h; // ✅ assign back an AxiosHeaders instance

        if (Config.DEBUG) {
          console.log(`${config.method?.toUpperCase()} ${config.url}`, {
            data: config.data,
            params: config.params,
          });
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        if (Config.DEBUG) {
          console.log(
            `${response.config.method?.toUpperCase()} ${response.config.url}`,
            { status: response.status, data: response.data }
          );
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

        if (Config.DEBUG) {
          console.error(
            `${originalRequest?.method?.toUpperCase()} ${originalRequest?.url}`,
            {
              status: error.response?.status,
              message: (error.response?.data as any) || error.message,
            }
          );
        }

        // 401 handling (optional refresh)
        if (error.response?.status === 401 && !originalRequest?._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = ls.get("refresh_token", { decrypt: true });
            if (refreshToken) {
              // TODO: implement refresh flow
              // const newToken = await this.refreshToken(refreshToken);
              // ls.set("access_token", newToken, { encrypt: true });
              // return this.axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            if (Config.DEBUG) console.error("Token refresh failed:", refreshError);
          }
          this.clearAuthData();
        }

        // IMPORTANT: always propagate error
        return Promise.reject(error);
      }
    );
  }

  private clearAuthData(): void {
    ls.remove("access_token");
    ls.remove("refresh_token");
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("access_token");
      window.localStorage.removeItem("refresh_token");
    }
  }

  /** Deprecated: token is auto-injected by interceptor, kept for compatibility */
  static setToken(token: string): void {
    console.warn("HttpService.setToken is deprecated. Token is now handled automatically.");
    ls.set("access_token", token, { encrypt: true });
    if (typeof window !== "undefined") {
      window.localStorage.setItem("access_token", token);
    }
  }

  /** Create a cancel token for a request */
  private createCancelToken(key: string): CancelTokenSource {
    // const existing = this.cancelTokenSources.get(key);
    // if (existing) {
    //   existing.cancel(`Request ${key} cancelled due to new request`);
    // }
    const source = axios.CancelToken.source();
    this.cancelTokenSources.set(key, source);
    return source;
  }

  /** GET */
  protected get = async <T = any>(
    url: string,
    params?: object,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `GET-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await this.axiosInstance.get<T>(url, {
        params,
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** POST */
  protected post = async <T = any>(
    url: string,
    body?: object,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `POST-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await this.axiosInstance.post<T>(url, body, {
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** Custom POST with full URL — now also returns unwrapped payload for consistency */
  protected custom_post = async <T = any>(
    url: string,
    body?: object,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `CUSTOM-POST-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await axios.post<T>(url, body, {
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped (changed from AxiosResponse<T>)
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** PUT */
  protected put = async <T = any>(
    url: string,
    body?: object,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `PUT-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await this.axiosInstance.put<T>(url, body, {
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** PATCH */
  protected patch = async <T = any>(
    url: string,
    body?: object,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `PATCH-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await this.axiosInstance.patch<T>(url, body, {
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** DELETE */
  protected delete = async <T = any>(
    url: string,
    options: AxiosRequestConfig = {}
  ): Promise<T> => {
    const key = `DELETE-${url}`;
    try {
      const cancelToken = this.createCancelToken(key);
      const response = await this.axiosInstance.delete<T>(url, {
        cancelToken: cancelToken.token,
        ...options,
      });
      this.cancelTokenSources.delete(key);
      return response.data; // unwrapped
    } catch (error: any) {
      this.cancelTokenSources.delete(key);
      throw error;
    }
  };

  /** Cancel by key or all */
  cancel = (key?: string): void => {
    if (key) {
      const source = this.cancelTokenSources.get(key);
      if (source) {
        source.cancel(`Request ${key} cancelled explicitly`);
        this.cancelTokenSources.delete(key);
      }
    } else {
      this.cancelTokenSources.forEach((source, k) => {
        source.cancel(`Request ${k} cancelled - all requests cancelled`);
      });
      this.cancelTokenSources.clear();
    }
  };

  /** Expose raw axios if needed */
  getInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

export const httpService = new HttpService();
