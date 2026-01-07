/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { DeleteEstoppelResponse, Estoppel, EstoppelListResponse, EstoppelResponse, estoppelService, UploadEstoppelResponse } from "./endpoint";


const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true })}`;
  HttpService.setToken(token);
};

export interface SubmitEstoppelPayload {
  estoppel_id?: string;

  file?: File;
  attachments?: File[];

  [key: string]: any;
}

export interface UploadEstoppelPayload {
  estoppel_id?: string;
  file: File;
  [key: string]: any;
}

export const getEstoppelsAsync = createAsyncThunk<
  Estoppel[],
  void,
  { rejectValue: string }
>("estoppel/getEstoppels", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EstoppelListResponse = await estoppelService.getEstoppels();

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch estoppels");
    }

    const payload: any = response.data;

    // handle both: array OR { estoppels: [] } OR { data: { estoppels: [] } }
    const list =
      Array.isArray(payload)
        ? payload
        : payload?.estoppels ?? payload?.data?.estoppels ?? payload?.data ?? [];

    return Array.isArray(list) ? list : [];
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch estoppels"
    );
  }
});


export const getEstoppelByIdAsync = createAsyncThunk<
  Estoppel,
  string,
  { rejectValue: string }
>("estoppel/getEstoppelById", async (estoppelId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EstoppelResponse = await estoppelService.getEstoppelById(estoppelId);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to fetch estoppel");
    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch estoppel"
    );
  }
});


export const deleteEstoppelAsync = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>("estoppel/deleteEstoppel", async (estoppelId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: DeleteEstoppelResponse = await estoppelService.deleteEstoppel(estoppelId);

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to delete estoppel");
    }

    return { id: estoppelId };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to delete estoppel"
    );
  }
});


export const submitEstoppelAsync = createAsyncThunk<
  Estoppel,
  SubmitEstoppelPayload,
  { rejectValue: string }
>("estoppel/submit", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (key === "attachments" && Array.isArray(value)) {
        value.forEach((f) => f && formData.append("attachments", f));
        return;
      }

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    const response: EstoppelResponse = await estoppelService.submitEstoppel(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to submit estoppel");
    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit estoppel"
    );
  }
});

export const uploadEstoppelAsync = createAsyncThunk<
  Estoppel,
  UploadEstoppelPayload,
  { rejectValue: string }
>("estoppel/uploadEstoppel", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    const response: UploadEstoppelResponse = await estoppelService.uploadEstoppel(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (!response?.success || response?.status === 400) {
      return rejectWithValue(response?.message || "Failed to upload estoppel");
    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to upload estoppel"
    );
  }
});


export const downloadEstoppelAsync = createAsyncThunk<
  { estoppel_id: string; download_url: string },
  { estoppel_id: string },
  { rejectValue: string }
>("estoppel/download", async ({ estoppel_id }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const resp: any = await estoppelService.downloadEstoppel(estoppel_id, {});

    const maybeBlob = resp instanceof Blob ? resp : resp?.data instanceof Blob ? resp.data : null;
    if (maybeBlob) {
      const url = window.URL.createObjectURL(maybeBlob);
      return { estoppel_id, download_url: url };
    }

    const data: any = resp?.data ?? resp;
    const url =
      data?.download_url ??
      data?.data?.download_url ??
      data?.file_url ??
      data?.data?.file_url ??
      data?.url ??
      data?.data?.url;

    if (!url) {
      return rejectWithValue("Download link not found in response");
    }

    return { estoppel_id, download_url: url };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to download estoppel"
    );
  }
});
