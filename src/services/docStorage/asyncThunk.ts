/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { docStorageService } from "./endpoint";
import type { DocStorageResponse, DocStorageData } from "@/types/docStorage";

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true }) || ""}`;
  HttpService.setToken(token);
};

export const fetchDocStorageAsync = createAsyncThunk<
  DocStorageData,
  { page?: number; page_size?: number;date?: string },
  { rejectValue: string }
>("docStorage/fetch", async ({ page = 1, page_size = 10,date }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await docStorageService.getStorage({ page, page_size,date })) as DocStorageResponse;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch document storage");
    }

    if (!res?.data?.documents || !res?.data?.summary) {
      return rejectWithValue("Invalid document storage response");
    }

    return res.data;
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch document storage");
  }
});
