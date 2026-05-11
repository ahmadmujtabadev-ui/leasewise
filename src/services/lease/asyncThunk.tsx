/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { leaseBaseService } from "./endpoint";
import { HttpService } from "../index";
import ls from "localstorage-slim";
import Toast from "@/components/Toast";
import { LeaseFormValues } from "@/constants/formData";
import axios from "axios";
import { API_ENDPOINT } from "@/config";

type UploadLeaseResponse = {
  Lease: { _id: string; name: string; lease_title: string; startDate?: string; endDate?: string; property_address?: string; };
  Clauses: { _id: string; history: Record<string, ClauseEntry>; };
};

type ClauseEntry = {
  status: string;
  clause_details: string;
  current_version: string;
  ai_suggested_clause_details: string;
  risk: string;
  comment: any[];
  created_at: string;
  updated_at: string;
};

export type UpdateClauseArgs = {
  clauseId: string;
  clause_key: string;
  details: string;
};

export type AcceptSuggestionArgs = {
  clauseId: string;
  clause_key: string;
  details: string;
};

export const uploadExhibitsAsync = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>(
  "lease/uploadExhibits",
  async (formData, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const response = await leaseBaseService.uploadExhibits(formData);

      if (!response?.success || response?.status === 400) {
        return rejectWithValue(response?.message ?? "Failed to upload exhibits");
      }

      Toast.fire({ icon: "success", title: "Exhibits uploaded successfully!" });
      return response;
    } catch (error: any) {
      const errorMsg = error?.response?.data?.message || error?.message || "Failed to upload exhibits";
      Toast.fire({ icon: "error", title: errorMsg });
      return rejectWithValue(errorMsg);
    }
  }
);

export const uploadLeaseAsync = createAsyncThunk<UploadLeaseResponse, FormData>(
  '/lease/submitDetails',
  async (formData, { rejectWithValue }) => {
    console.log("formData", formData)
    try {
      const token = `${ls.get('access_token', { decrypt: true })}`;
      HttpService.setToken(token);
      const response = await leaseBaseService.submitLease(formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response?.success === false && response?.status === 400) {
        return rejectWithValue(response.message as any);
      }
      return (response?.data ?? response) as UploadLeaseResponse;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || 'Upload failed' as any);
    }
  }
);

export const getUserLeasesAsync = createAsyncThunk(
  "user/lease",
  async (_, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      // console.log("async running");ff
      HttpService.setToken(token);

      const response = await leaseBaseService.userleasedetails();
      // console.log(response)
      if (response?.success || response?.status === 200) {
        // Toast.fire({ icon: "success", title: response.message as string });
      }
      // console.log("response", response)
      if (!response.success || response.status === 400) {
        return rejectWithValue(response.message);
      }

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to fetch drafts");
    }
  }
);

export const getDraftLeasesAsync = createAsyncThunk(
  "lease/fetchDrafts",
  async (_, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const response = await leaseBaseService.draftLease();

      if (!response?.success || response?.status === 400) {
        return rejectWithValue(response?.message || "Failed to fetch drafts");
      }

      const data =
        Array.isArray(response?.data) ? response.data
          : response?.data?.my_lease ?? response?.data?.leases ?? response?.data?.items ?? [];

      return { my_lease: data };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to fetch drafts");
    }
  }
);

export async function uploadLeaseApi(formData: FormData) {
  const token = ls.get('access_token', { decrypt: true });

  const res = await axios.post(
    `${API_ENDPOINT}/leases/submit_by_file_lease`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  return res;
}

export const getClauseDetailsAsync = createAsyncThunk(
  'lease/getClauseDetails',
  async (
    { leaseId, clauseDocId }: { leaseId: string; clauseDocId: string },
    { rejectWithValue }
  ) => {
    try {
      const token = `${ls.get('access_token', { decrypt: true })}`;
      HttpService.setToken(token);
      // console.log("running")
      const response = await leaseBaseService.getClauseDetails(leaseId, clauseDocId);
      // console.log("response", response)

      if (!response?.success || response?.status === 400) {
        return rejectWithValue(response?.message ?? 'Failed to fetch clause details');
      }
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || 'Failed to fetch clause details');
    }
  }
);

export const terminateLeaseAsync = createAsyncThunk(
  "lease/terminate",
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`
      HttpService.setToken(token);
      const response = await leaseBaseService.terminatelease(formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.success === false && response.status === 400) {
        return rejectWithValue(response.message);
      }

      return response.data;

    } catch (error: any) {
      if (error.response?.data?.message) {
        return rejectWithValue(error.response.data.message);
      } else if (error.response?.message) {
        return rejectWithValue(error.response.message);
      } else if (error.message) {
        return rejectWithValue(error.message);
      } else {
        return rejectWithValue('An unexpected error occurred while submitting LOI');
      }
    }
  }
)

export const getLeaseDetailsById = createAsyncThunk(
  "lease/fetchSingleDraft",
  async (leaseId: string, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const response = await leaseBaseService.getSingleLeaseDetail(leaseId);
      // console.log("response 140", response);

      if (response.status !== 200 || !response.success) {
        return rejectWithValue(response.message || "Failed to fetch lease");
      }

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to fetch lease");
    }
  }
);

export const bulkApproveLowRiskAsync = createAsyncThunk(
  "lease/bulkApproveLowRisk",
  async (
    { leaseId, section }: { leaseId: string; section?: string },
    { rejectWithValue }
  ) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const response = await leaseBaseService.bulkApproveLowRisk(leaseId, {
        ...(section ? { section } : {}),
      });

      if (!response?.success || response?.status === 400) {
        return rejectWithValue(response?.message ?? "Failed to approve low risk clauses");
      }

      return { response, section };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to approve low risk clauses"
      );
    }
  }
);

export const deleteLeaseAsync = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>("lease/delete", async (leaseId, { rejectWithValue }) => {
  try {
    const token = String(ls.get("access_token", { decrypt: true }) || "");
    HttpService.setToken(token);

    const response: any = await leaseBaseService.deleteLease(leaseId);

    if (response?.success === false) {
      return rejectWithValue(response?.message || "Delete failed");
    }

    return { id: leaseId };
  } catch (err: unknown) {
    const msg =
      (err as any)?.response?.data?.message ||
      (err as any)?.response?.data?.error ||
      (err as any)?.message ||
      "Delete failed";

    return rejectWithValue(String(msg));
  }
});

export const submitLeaseAsync = createAsyncThunk(
  "lease/submitLease",
  async (payload: LeaseFormValues, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);
      const response = await leaseBaseService.createLease(payload);

      if (!response || response.success === false || response.status === 400) {
        return rejectWithValue(response?.message ?? "Lease submission failed");
      }
      return response.data ?? response;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || "Lease submission failed");
    }
  }
);

export const getallUserLeasesAsync = createAsyncThunk(
  "lease/listForClauses",
  async (
    params: { page?: number; limit?: number; q?: string; status?: string; sortBy?: string; sortDir?: "asc" | "desc" } = {},
    { rejectWithValue }
  ) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const res: any = await leaseBaseService.getLeases(params);
      // console.log("res lease 283", res)
      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to fetch leases");
      }

      return res.data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to fetch leases");
    }
  }
);

export const updateClauseCurrentVersionAsync = createAsyncThunk(
  "lease/updateClauseCurrentVersion",
  async ({ clauseId, clause_key, details, type, section }: any, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);
      const res = await leaseBaseService.updateClauseDetailOrCurrentVersion(clauseId, {
        clause_id: clauseId,
        clause_key,
        details,
        action: "manual_edit",
        ...(type && { type }),
        ...(section && { section }),
      });

      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to save clause");
      }
      return { clause_key, details };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to save clause");
    }
  }
);

export const updateLandlordClauseCurrentVersionAsync = createAsyncThunk(
  "lease/updateLandlordClauseCurrentVersion",
  async ({ clauseId, clause_key, details }: UpdateClauseArgs, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);
      // console.log("clauseid", clauseId)
      const res = await leaseBaseService.updateLandlordClauseDetailOrCurrentVersion(clauseId, {
        clause_id: clauseId,
        clause_key,
        details,
        action: "manual_edit",
      });

      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to save clause");
      }

      return { clause_key, details };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to save clause");
    }
  }
);

export const approveLoiClauseApi = createAsyncThunk(
  "loi/update",
  async ({ clauseId, clause_key, details, type, section }: any, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);
      const res = await leaseBaseService.approveLOIclause(clauseId, {
        clause_id: clauseId,
        clause_key,
        details,
        action: "approved",
        ...(type && { type }),       // only sent if present
        ...(section && { section }), // only sent if present
      });

      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to save clause");
      }
      return { clause_key, details };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to save clause");
    }
  }
);

export const rejectLoiClauseApi = createAsyncThunk(
  "loi/reject",
  async ({ clauseId, clause_key, details, type, section }: any, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);
      // console.log("clauseid", clauseId)
      const res = await leaseBaseService.rejectLOIclause(clauseId, {
        clause_id: clauseId,
        clause_key,
        details,
        action: "rejected",
        ...(type && { type }),       // only sent if present
        ...(section && { section }), // only sent if present
      });

      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to save clause");
      }
      return { clause_key, details };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to save clause");
    }
  }
);

export const acceptClauseSuggestionAsync = createAsyncThunk<
  { clauseId: string; clause_key: string; details: string },
  AcceptSuggestionArgs
>(
  "lease/acceptClauseSuggestion",
  async ({ clauseId, clause_key, details }, { rejectWithValue }) => {
    try {
      const token = `${ls.get("access_token", { decrypt: true })}`;
      HttpService.setToken(token);

      const res = await leaseBaseService.updateClauseDetailOrCurrentVersion(clauseId, {
        clause_id: clauseId,
        clause_key,
        details,
        action: "accept_ai_suggestion",
      });

      if (!res?.success || res?.status === 400) {
        return rejectWithValue(res?.message ?? "Failed to accept AI suggestion");
      }
      return { clauseId, clause_key, details };
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || "Failed to accept AI suggestion");
    }
  }
);
