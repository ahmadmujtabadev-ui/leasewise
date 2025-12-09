/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { ApiResponse } from "@/types/assignments";
import { legalNoticeBaseService } from "./endpoints";
import Toast from "@/components/Toast";

export interface CreateLegalNoticePayload {
  issue: string;
  base_lease_id?: string;  
  lease_file?: File | null;
  tenant_email: string;
  landlord_email: string;
}

interface SendLegalNoticePayload {
  legal_notice_id: string;
  email?: string;
  mail_text?: string;
  mail_type?: string; // Added mail_type
}

export interface GetLegalNoticeSinglePayload {
  legal_notice_id: string;
}

export const setBearer = () => {
  const token = ls.get<string>("access_token", { decrypt: true });
  if (token) HttpService.setToken(token);
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === "string") return err;
  const e = err as {
    response?: { data?: { message?: string }; message?: string };
    message?: string;
  };
  return (
    e?.response?.data?.message ||
    e?.response?.message ||
    e?.message ||
    fallback
  );
};

const isErrorResponse = (res: ApiResponse<any>): boolean =>
  res?.success === false || res?.status === 400;

export const getLegalNoticesAsync = createAsyncThunk<
  any[],
  void,
  { rejectValue: string }
>("legalNotice/list", async (_, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await legalNoticeBaseService.getLegalNotices()) as ApiResponse<any>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch legal notices");
    }

    const list = (res.data as any[]) ?? [];
    return list;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch legal notices");
    return rejectWithValue(msg);
  }
});

export const createLegalNoticeAsync = createAsyncThunk<
  ApiResponse<any>,
  CreateLegalNoticePayload,
  { rejectValue: string }
>("legalNotice/create", async (payload, { rejectWithValue }) => {
  try {
    setBearer();

    const form = new FormData();
    form.append("issue", payload.issue);

    if (payload.base_lease_id) {
      form.append("base_lease_id", payload.base_lease_id);
    }
    if (payload.lease_file) {
      form.append("lease_file", payload.lease_file);
    }

    form.append("tenant_email", payload.tenant_email);
    form.append("landlord_email", payload.landlord_email);

    const res = (await legalNoticeBaseService.postLegalNotice(
      form
    )) as ApiResponse<any>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to create legal notice");
    }
    return res;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to create legal notice");
    return rejectWithValue(msg);
  }
});

// Update the async thunk
export const sendLegalNoticeMailAsync = createAsyncThunk<
  ApiResponse<any>,
  SendLegalNoticePayload,
  { rejectValue: string }
>(
  "legalNotice/sendMail", 
  async ({ legal_notice_id, email, mail_text, mail_type }, { rejectWithValue }) => {
    try {
      setBearer();

      const form = new FormData();
      form.append("legal_notice_id", legal_notice_id);
      
      // Add email if provided
      if (email) {
        form.append("email", email);
      }
      
      // Add mail_text if provided
      if (mail_text) {
        form.append("mail_text", mail_text);
      }

      // Add mail_type if provided
      if (mail_type) {
        form.append("mail_type", mail_type);
      }

      const res = (await legalNoticeBaseService.sendMail(
        form
      )) as ApiResponse<any>;

      if (isErrorResponse(res)) {
        return rejectWithValue(
          res.message || "Failed to send legal notice email"
        );
      }

      return res;
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to send legal notice email");
      return rejectWithValue(msg);
    }
  }
);

export const getLegalNoticeSingleAsync = createAsyncThunk<
  ApiResponse<any>,
  GetLegalNoticeSinglePayload,
  { rejectValue: string }
>(
  "legalNotice/getSingle",
  async ({ legal_notice_id }, { rejectWithValue }) => {
    try {
      setBearer();

      const res =
        (await legalNoticeBaseService.getLegalNoticeSingle(
          legal_notice_id
        )) as ApiResponse<any>;

      if (isErrorResponse(res)) {
        return rejectWithValue(
          res.message || "Failed to fetch legal notice details"
        );
      }

      return res;
    } catch (err) {
      const msg = extractErrorMessage(
        err,
        "Failed to fetch legal notice details"
      );
      return rejectWithValue(msg);
    }
  }
);

export const downloadLNTemplateAsync = createAsyncThunk<
  string,              // return type: pdf_url
  string,              // argument: assignmentId
  { rejectValue: string }
>(
  "assignment/downloadTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await legalNoticeBaseService.downloadTemplate(
        assignmentId
      )) as any;

      const body = res?.data;


      if (res.status === 200) {
        const pdfUrl =
          body?.data?.link?.pdf_url ??
          body?.link?.pdf_url ??
          body?.pdf_url;

        console.log("✅ Extracted PDF URL:", pdfUrl);

        if (!pdfUrl) {
          console.error("❌ No PDF URL found in response");
          return rejectWithValue("No PDF URL returned from server");
        }

        return pdfUrl;
      }

      const err =
        body?.message ??
        res?.message ??
        "Failed to download document";

      console.error("❌ Request failed:", err);

      if (res.status === 400) {
        Toast.fire({ icon: "error", title: err });
      }

      return rejectWithValue(err);
    } catch (err) {
      console.error("❌ Exception in downloadLNTemplateAsync:", err);
      const msg = extractErrorMessage(err, "Failed to download document");
      return rejectWithValue(msg);
    }
  }
);

export const downloadCertificaTeNLAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "assignment/certificateTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await legalNoticeBaseService.downloadCertificate(
        assignmentId
      )) as any;

      console.log("🔍 Full API Response (Certificate):", res);
      console.log("🔍 Response Status:", res?.status);
      console.log("🔍 Response Data:", res?.data);

      const body = res?.data;
      console.log("🔍 Body:", body);
      console.log("🔍 Body Success:", body?.success);
      console.log("🔍 Body Data:", body?.data);

      if (res.status === 200 ) {
        const pdfUrl =
          body?.data?.link?.pdf_url ??
          body?.link?.pdf_url ??
          body?.pdf_url;

        console.log("✅ Extracted PDF URL:", pdfUrl);

        if (!pdfUrl) {
          console.error("❌ No PDF URL found in response");
          return rejectWithValue("No PDF URL returned from server");
        }

        return pdfUrl;
      }

      const err =
        body?.message ??
        res?.message ??
        "Failed to download document";

      console.error("❌ Request failed:", err);

      if (res.status === 400) {
        Toast.fire({ icon: "error", title: err });
      }

      return rejectWithValue(err);
    } catch (err) {
      console.error("❌ Exception in downloadCertificaTeNLAsync:", err);
      const msg = extractErrorMessage(err, "Failed to download document");
      return rejectWithValue(msg);
    }
  }
);

