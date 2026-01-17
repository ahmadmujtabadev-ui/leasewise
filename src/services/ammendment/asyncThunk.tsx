/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { amendmentBaseService, UpdateClausePayload } from "./endpoint";
import type { ApiResponse } from "@/types/assignments";
import type {
  Amendment,
  AmendmentRow,
  AmendmentSignatureData,
  AmendmentSubmitBody,
  UpdateAmendmentVariablesPayload,
} from "./endpoint";
import Toast from "@/components/Toast";

export interface AmendmentDetailsResult {
  amendment: Amendment | null;
  message?: string;
}

interface UpdateAmendmentPayload {
  id: string;
  body: Partial<AmendmentSubmitBody>;
}

interface SubmitAmendmentPayload {
  body: AmendmentSubmitBody;
  file?: File | null;
  lease_file?: File | null
}

interface UpdateClauseThunkPayload {
  amendmentId: string;
  clauseData: UpdateClausePayload;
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

const isErrorResponse = (res: ApiResponse): boolean =>
  res?.success === false || res?.status === 400;

const normalizeAmendmentDetails = (
  res: ApiResponse<unknown>
): AmendmentDetailsResult => {
  const raw = res.data ?? (res as unknown);
  const maybe = raw as {
    amendment?: Amendment;
    data?: { amendment?: Amendment };
  };
  const amendment =
    maybe.amendment ?? maybe.data?.amendment ?? (raw as Amendment) ?? null;

  return {
    amendment,
    message: res.message,
  };
};

export const submitAmendmentAsync = createAsyncThunk<
  AmendmentDetailsResult,
  SubmitAmendmentPayload,
  { rejectValue: string }
>("amendment/submit", async ({ body, file, lease_file }, { rejectWithValue }) => {
  try {
    setBearer();

    const form = new FormData();

    (Object.entries(body) as [keyof AmendmentSubmitBody, string | undefined][])
      .forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          form.append(key, value);
        }
      });

    if (lease_file) {
      form.append("lease_file", lease_file);
    }

    if (file) {
      form.append("file", file);
    }

    const res = (await amendmentBaseService.submitAmendment(
      form
    )) as ApiResponse<unknown>;

    console.log("res", res)

    if (res.status === 400) {
      Toast.fire({ icon: "error", title: res.message })
    }

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to submit amendment");
    }

    return normalizeAmendmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to submit amendment");
    return rejectWithValue(msg);
  }
});

// Helper to map API response to form values (customize based on your needs)
const mapAmendmentApiToFormValues = (apiAmendment: any) => {
  if (!apiAmendment) return null;

  return {
    amendmentId: apiAmendment._id || apiAmendment.amendment_id,
    baseLeaseId: apiAmendment.base_lease_id || "",
    amendmentReason: apiAmendment.amendment_details?.amendment_reason || "",
    effectiveDate: apiAmendment.amendment_details?.effective_date || "",
    description: apiAmendment.amendment_details?.description || "",
    otherReason: apiAmendment.amendment_details?.other_reason || "",
    
    // Party information
    tenantName: apiAmendment.partyInfo?.tenant_name || "",
    tenantEmail: apiAmendment.partyInfo?.tenant_email || "",
    landlordName: apiAmendment.partyInfo?.landlord_name || "",
    landlordEmail: apiAmendment.partyInfo?.landlord_email || "",
    newTenant: apiAmendment.partyInfo?.new_tenant || false,
    newLandlord: apiAmendment.partyInfo?.new_landlord || false,
    
    // Lease data
    leaseTitle: apiAmendment.leaseData?.title || "",
    premisesAddress: apiAmendment.leaseData?.premises_address || "",
    dateCertain: apiAmendment.leaseData?.Date_Certain || "",
    
    // Assignment details (if included)
    assignmentIncluded: apiAmendment.assignment_included || false,
    assignmentStructure: {
      effectiveDate: apiAmendment.assignment_structure?.effective_date || "",
      securityDepositHandling: apiAmendment.assignment_structure?.security_deposit_handling || "",
    },
    
    // Supporting documents
    supportingDocuments: apiAmendment.supporting_documents || [],
    fileUrl: apiAmendment.file_url_submittion || "",
    
    // Clauses
    internalReviewClauses: apiAmendment.internal_review_clauses || {},
    
    // Other fields
    jurisdiction: apiAmendment.jurisdiction || "",
    status: apiAmendment.status || "Draft",
  };
};

// Upload Amendment File AsyncThunk
export const uploadAmendmentFileAsync = createAsyncThunk<
  any,
  { file: File },
  { rejectValue: string }
>("amendment/uploadFile", async ({ file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append("file", file);

    const res = (await amendmentBaseService.uploadAmendmentFile(form)) as ApiResponse;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to upload amendment file");
    }

    const raw = (res.data as { amendment?: any; amendment_id?: string }) ?? {};
    const apiAmendment = raw.amendment as any;
    const amendmentId = raw.amendment_id || apiAmendment?._id;
    
    const mapped = mapAmendmentApiToFormValues(apiAmendment);

    return { 
      amendment: mapped, 
      amendmentId, 
      message: res.message,
      rawAmendment: apiAmendment // Keep raw data for reference
    }

  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to upload amendment file");
    return rejectWithValue(msg);
  }
});

export const getAmendmentsAsync = createAsyncThunk<
  AmendmentRow[],
  void,
  { rejectValue: string }
>(
  "amendment/list",
  async (_, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await amendmentBaseService.getAmendments()) as unknown as ApiResponse<{
        amendments: AmendmentRow[];
      }>;

      console.log("res111", res);

      if (isErrorResponse(res)) {
        return rejectWithValue(res.message || "Failed to fetch amendments");
      }

      if (!res.data || !Array.isArray(res.data.amendments)) {
        return rejectWithValue("Invalid amendments response");
      }

      const payload = res.data.amendments;
      return payload;
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to fetch amendments");
      return rejectWithValue(msg);
    }
  }
);

export const getAmendmentDetailsAsync = createAsyncThunk<
  AmendmentDetailsResult,
  string,
  { rejectValue: string }
>("amendment/details", async (amendmentId, { rejectWithValue }) => {
  try {
    setBearer();
    const res =
      (await amendmentBaseService.getAmendmentById(
        amendmentId
      )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch amendment");
    }

    return normalizeAmendmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch amendment");
    return rejectWithValue(msg);
  }
});

export const updateAmendmentAsync = createAsyncThunk<
  AmendmentDetailsResult,
  UpdateAmendmentPayload,
  { rejectValue: string }
>("amendment/update", async ({ id, body }, { rejectWithValue }) => {
  try {
    setBearer();
    const res =
      (await amendmentBaseService.updateAmendment(
        id,
        body
      )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to update amendment");
    }

    return normalizeAmendmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to update amendment");
    return rejectWithValue(msg);
  }
});

export const deleteAmendmentAsync = createAsyncThunk<
  { id: string; message: string }, // payload type
  string,
  { rejectValue: string }
>("amendment/delete", async (id, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await amendmentBaseService.deleteAmendment(
      id
    )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      if (res.status === 400 && res.message) {
        Toast.fire({ icon: "error", title: res.message });
      }
      return rejectWithValue(res.message || "Failed to delete amendment");
    }

    return {
      id,
      message: res.message || "Amendment deleted successfully",
    };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to delete amendment");
    return rejectWithValue(msg);
  }
});

export const updateClauseAsync = createAsyncThunk<
  AmendmentDetailsResult,
  UpdateClauseThunkPayload,
  { rejectValue: string }
>("amendment/updateClause", async ({ amendmentId, clauseData }, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await amendmentBaseService.updateClause(
      amendmentId,
      clauseData
    )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      Toast.fire({
        icon: "error",
        title: res.message || "Failed to update clause"
      });
      return rejectWithValue(res.message || "Failed to update clause");
    }

    Toast.fire({
      icon: "success",
      title: "Clause updated successfully"
    });

    return normalizeAmendmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to update clause");
    Toast.fire({ icon: "error", title: msg });
    return rejectWithValue(msg);
  }
});

export const updateAmendmentVariablesAsync = createAsyncThunk<
  AmendmentDetailsResult,
  UpdateAmendmentVariablesPayload,
  { rejectValue: string }
>(
  "amendment/updateVariables",
  async ({ id, body }, { rejectWithValue }) => {
    try {
      setBearer();
      const res =
        (await amendmentBaseService.updateVariables(
          id,
          body
        )) as ApiResponse<unknown>;

      if (isErrorResponse(res)) {
        return rejectWithValue(res.message || "Failed to update amendment variables");
      }

      return normalizeAmendmentDetails(res);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to update amendment variables");
      return rejectWithValue(msg);
    }
  }
);

export const getAmendmentSignatureAsync = createAsyncThunk<
  AmendmentSignatureData,
  string,
  { rejectValue: string }
>("amendment/signature", async (amendmentId, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await amendmentBaseService.getSignatureData(
      amendmentId
    )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch signature data");
    }

    const data = (res.data as any)?.data ?? (res.data as AmendmentSignatureData);
    return data;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch signature data");
    return rejectWithValue(msg);
  }
});

export const getAmendmentExecuteAsync = createAsyncThunk<
  any,
  string,
  { rejectValue: string }
>("amendment/execute", async (amendmentId, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await amendmentBaseService.getExecuteData(
      amendmentId
    )) as ApiResponse<unknown>;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch signature data");
    }

    const data = (res.data as any)?.data ?? (res.data as AmendmentSignatureData);
    return data;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch signature data");
    return rejectWithValue(msg);
  }
});

export const downloadExecuteTemplateAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "amendment/downloadTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await amendmentBaseService.downloadTemplate(
        assignmentId
      )) as any;

      if (res.status === 200) {
        const pdfUrl = res.data.link?.pdf_url

        if (!pdfUrl) {
          return rejectWithValue('No PDF URL returned from server');
        }

        return pdfUrl;
      }

      const err = res.message ?? "Failed to download document";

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

export const downloadCertificareExecuteTemplateAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "amendment/certificateTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await amendmentBaseService.downloadCertificate(
        assignmentId
      )) as any;

      if (res.status === 200) {
        const pdfUrl = res.data.link?.pdf_url

        if (!pdfUrl) {
          return rejectWithValue('No PDF URL returned from server');
        }

        return pdfUrl;
      }

      const err = res.message ?? "Failed to download document";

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




