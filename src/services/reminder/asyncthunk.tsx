/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { RenewalListResponse, RenewalReminder, RenewalResponse, renewalService, RenewalUpdateResponse } from "./endpoints";
import Toast from "@/components/Toast";
// ─── Auth helper ─────────────────────────────────────────────────────────────

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true })}`;
  HttpService.setToken(token);
};

// ─── Payload types ────────────────────────────────────────────────────────────

export interface CreateRenewalPayload {
  file?: File;
  lease_id?: string;
}

export interface PatchRenewalPayload {
  reminderId: string;
  file?: File;
  [key: string]: any;
}

export interface UpdateRenewalTermsPayload {
  reminderId: string;
  start_term?: string;
  end_term?: string;
  Current_rent?: string | number;
  Escalation?: string | number;
}

// ─── GET ALL ─────────────────────────────────────────────────────────────────

export const getRenewalsAsync = createAsyncThunk<
  RenewalReminder[],
  { page?: number; limit?: number } | void,
  { rejectValue: string }
>("renewal/getAll", async (params, { rejectWithValue }) => {
  try {
    setAuthToken();

    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    const response: RenewalListResponse  = await renewalService.getAll(page, limit);

    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });
    }

    const payload: any = response.data;
    const list =
      Array.isArray(payload)
        ? payload
        : payload?.results ?? payload?.items ?? payload?.data ?? [];

    return Array.isArray(list) ? list : [];
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch renewals"
    );
  }
});

// ─── GET SINGLE ──────────────────────────────────────────────────────────────

export const getRenewalByIdAsync = createAsyncThunk<
  RenewalReminder,
  string,
  { rejectValue: string }
>("renewal/getById", async (reminderId, { rejectWithValue }) => {
  try {
    setAuthToken();

    const response: RenewalResponse = await renewalService.getById(reminderId);

    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });
    }

    const data: any = response.data;
    return data?.renewal ?? data?.data ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch renewal"
    );
  }
});

// ─── CREATE (POST) ────────────────────────────────────────────────────────────

export const createRenewalAsync = createAsyncThunk<
  RenewalReminder,
  CreateRenewalPayload,
  { rejectValue: string }
>("renewal/create", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    if (payload.file) {
      formData.append("file", payload.file);
    }

    if (payload.lease_id) {
      formData.append("lease_id", payload.lease_id);
    }

    const response: RenewalResponse = await renewalService.create(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }

    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });
    }

    const data: any = response.data;
    return data?.renewal ?? data?.data ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to create renewal"
    );
  }
});

// ─── PUT (Update terms) ───────────────────────────────────────────────────────

export const updateRenewalTermsAsync = createAsyncThunk<
  RenewalReminder,
  UpdateRenewalTermsPayload,
  { rejectValue: string }
>("renewal/updateTerms", async ({ reminderId, ...terms }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(terms).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const response: RenewalUpdateResponse = await renewalService.updateTerms(reminderId, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message || "Renewal terms updated" });
    }

    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });
    }

    const data: any = response.data;
    return data?.renewal ?? data?.data ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to update renewal terms"
    );
  }
});