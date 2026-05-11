/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { ApiResponse } from "@/types/assignments";
import { legalNoticeBaseService } from "./endpoints";
import Toast from "@/components/Toast";

export type LegalNoticeIssue =
  | "Non-Payment of Rent"
  | "Lease Default"
  | "Termination"
  | "Security Deposit Dispute"
  | "Lease Renewal"
  | "Other";

export interface CreateLegalNoticePayload {
  issue: string;
  doc_id?: string;
  base_lease_id?: string;
  lease_file?: File;
  tenant_email: string;
  landlord_email: string;
  new_term_start?: string;
  new_term_end?: string;
  base_rent?: string | number;
  escalation?: string | number;
  other_issue?: string;
  early_for_rent?: number;
  months_in_defected?: Record<string, number>;
  supporting_documents?: File[];
  additional_note?: string;
}

interface SendLegalNoticePayload {
  legal_notice_id: string;
  email?: string;
  mail_text?: string;
  mail_type?: string;
}

interface ResendLegalNoticePayload {
  legal_notice_id: string;
}

export interface GetLegalNoticeSinglePayload {
  legal_notice_id: string;
}


export const setBearer = () => {
  const token = ls.get<string>("access_token", { decrypt: true });
  if (token) HttpService.setToken(token);
};

export interface UploadLegalNoticeFilePayload {
  legal_notice_id: string;
  legal_notice_file: File;
}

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
  any,
  { page?: any; limit?: any } | undefined,
  { rejectValue: string }
>("legalNotice/list", async (args, { rejectWithValue }) => {
  try {
    setBearer();

    const page = args?.page;
    const limit = args?.limit;

    const res = (await legalNoticeBaseService.getLegalNotices(page, limit)) as ApiResponse<any>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch legal notices");
    }

    return res.data ?? {};
  } catch (err) {
    return rejectWithValue(extractErrorMessage(err, "Failed to fetch legal notices"));
  }
});

export const uploadLegalNoticeFileAsync = createAsyncThunk<
  ApiResponse<any>,
  UploadLegalNoticeFilePayload,
  { rejectValue: string }
>("legalNotice/uploadFile", async (payload, { rejectWithValue }) => {
  try {
    setBearer();

    const form = new FormData();
    form.append("file", payload.legal_notice_file);

    const res = (await legalNoticeBaseService.uploadLegalNoticeFile(
      form
    )) as ApiResponse<any>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to upload legal notice file");
    }

    return res;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to upload legal notice file");
    return rejectWithValue(msg);
  }
});

const MAX_TOTAL_UPLOAD_SIZE_MB = 40;
const MAX_TOTAL_UPLOAD_SIZE_BYTES = MAX_TOTAL_UPLOAD_SIZE_MB * 1024 * 1024;

const getTotalFilesSize = (files: Array<File | null | undefined>) => {
  return files.reduce((sum, file) => sum + (file?.size || 0), 0);
};

export const createLegalNoticeAsync = createAsyncThunk<
  ApiResponse<any>,
  CreateLegalNoticePayload,
  { rejectValue: string }
>("legalNotice/create", async (payload, { rejectWithValue }) => {
  try {
    setBearer();

    const allFiles: File[] = [
      ...(payload.lease_file ? [payload.lease_file] : []),
      ...(Array.isArray(payload.supporting_documents)
        ? payload.supporting_documents.filter(
          (file): file is File => file instanceof File
        )
        : []),
    ];

    const totalFilesSize = getTotalFilesSize(allFiles);

    if (totalFilesSize > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
      return rejectWithValue(
        `Total upload size must not exceed ${MAX_TOTAL_UPLOAD_SIZE_MB} MB`
      );
    }

    const form = new FormData();

    form.append("issue", payload.issue);

    if (payload.doc_id) {
      form.append("doc_id", payload.doc_id);
    }

    if (payload.base_lease_id) {
      form.append("base_lease_id", payload.base_lease_id);
    }

    if (payload.lease_file) {
      form.append("lease_file", payload.lease_file);
    }

    if (payload.tenant_email) {
      form.append("tenant_email", payload.tenant_email);
    }

    if (payload.landlord_email) {
      form.append("landlord_email", payload.landlord_email);
    }

    // NEW
    if (payload.additional_note?.trim()) {
      form.append("additional_note", payload.additional_note.trim());
    }

    if (payload.issue === "Lease Renewal") {
      if (payload.new_term_start) {
        form.append("New_term_start", payload.new_term_start);
      }
      if (payload.new_term_end) {
        form.append("New_term_end", payload.new_term_end);
      }
      if (payload.base_rent) {
        form.append("Base_rent", String(payload.base_rent));
      }
      if (payload.escalation) {
        form.append("Escalation", String(payload.escalation));
      }
    }

    if (payload.issue === "Other" && payload.other_issue) {
      form.append("other_issue", payload.other_issue);
    }

    if (payload.issue === "Non-Payment of Rent") {
      if (
        payload.early_for_rent !== undefined &&
        payload.early_for_rent !== null
      ) {
        form.append("early_for_rent", String(payload.early_for_rent));
      }

      if (payload.months_in_defected) {
        form.append(
          "months_in_defected",
          JSON.stringify(payload.months_in_defected)
        );
      }
    }

    if (
      Array.isArray(payload.supporting_documents) &&
      payload.supporting_documents.length > 0
    ) {
      payload.supporting_documents.forEach((file) => {
        if (file instanceof File) {
          form.append("supporting_documents", file);
        }
      });
    }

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

      if (email) {
        form.append("email", email);
      }

      if (mail_text) {
        form.append("mail_text", mail_text);
      }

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

export const resendLegalNoticeMailAsync = createAsyncThunk<
  ApiResponse<any>,
  ResendLegalNoticePayload,
  { rejectValue: string }
>(
  "legalNotice/resendMail",
  async ({ legal_notice_id }, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await legalNoticeBaseService.resendMail(
        legal_notice_id
      )) as ApiResponse<any>;

      if (isErrorResponse(res)) {
        return rejectWithValue(
          res.message || "Failed to resend legal notice email"
        );
      }

      return res;
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to resend legal notice email");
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
  string,
  string,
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

        if (!pdfUrl) {
          return rejectWithValue("No PDF URL returned from server");
        }

        return pdfUrl;
      }

      const err =
        body?.message ??
        res?.message ??
        "Failed to download document";

      if (res.status === 400) {
        Toast.fire({ icon: "error", title: err });
      }

      return rejectWithValue(err);
    } catch (err) {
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

      const body = res?.data;

      if (res.status === 200) {
        const pdfUrl =
          body?.data?.link?.pdf_url ??
          body?.link?.pdf_url ??
          body?.pdf_url;

        if (!pdfUrl) {
          return rejectWithValue("No PDF URL returned from server");
        }

        return pdfUrl;
      }

      const err =
        body?.message ??
        res?.message ??
        "Failed to download document";

      if (res.status === 400) {
        Toast.fire({ icon: "error", title: err });
      }

      return rejectWithValue(err);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to download document");
      return rejectWithValue(msg);
    }
  }
);

export const deleteLegalNoticeAsync = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: string }
>("legalNotice/delete", async (id, { rejectWithValue }) => {
  try {
    setBearer();
    const res = await legalNoticeBaseService.deleteLegalNotice(id) as ApiResponse;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to delete legal notice");
    }
    return { id, message: res.message || "Legal notice deleted successfully" };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to delete legal notice");
    return rejectWithValue(msg);
  }
});