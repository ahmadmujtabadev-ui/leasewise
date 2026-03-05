/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { docStorageService } from "./endpoint";
import type { DocStorageResponse, DocStorageData, DocType } from "@/types/docStorage";

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true }) || ""}`;
  HttpService.setToken(token);
};

export const fetchDocStorageAsync = createAsyncThunk<
  DocStorageData,
  {
    page?: number;
    page_size?: number;
    date?: string;
    q?: string;
    doc_type?: DocType; // "all" allowed
    sort?: string;
  },
  { rejectValue: string }
>(
  "docStorage/fetch",
  async ({ page = 1, page_size = 10, date, q, doc_type = null, sort = "updated_at:desc" }, { rejectWithValue }) => {
    try {
      setAuthToken();

      const res = (await docStorageService.getStorage({
        page,
        page_size,
        date,
        q,
        doc_type,
        sort,
      })) as DocStorageResponse;

      if (!res?.success || res?.status !== 200) {
        return rejectWithValue(res?.message || "Failed to fetch document storage");
      }

      // ✅ V2 validation
      const d = res?.data;
      if (!d || !Array.isArray(d.items) || !d.pagination || !d.summary) {
        return rejectWithValue("Invalid document storage response");
      }

      return d;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch document storage");
    }
  }
);

export const fetchDashboardAsync = createAsyncThunk<
  DocStorageData,
  {
    page?: number;
    page_size?: number;
    date?: string;
    q?: string;
    doc_type?: DocType; // "all" allowed
    sort?: string;
  },
  { rejectValue: string }
>(
  "docDashboard/fetch",
  async ({ page = 1, page_size = 10, date, q, doc_type = null, sort = "updated_at:desc" }, { rejectWithValue }) => {
    try {
      setAuthToken();

      const res = (await docStorageService.getDashboard({
        page,
        page_size,
        date,
        q,
        doc_type,
        sort,
      })) as DocStorageResponse;

      if (!res?.success || res?.status !== 200) {
        return rejectWithValue(res?.message || "Failed to fetch document storage");
      }

      // ✅ V2 validation
      const d = res?.data;
      if (!d || !Array.isArray(d.items) || !d.pagination || !d.summary) {
        return rejectWithValue("Invalid document storage response");
      }

      return d;
    } catch (e: any) {
      return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch document storage");
    }
  }
);