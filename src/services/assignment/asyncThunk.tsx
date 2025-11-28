import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { assignmentBaseService } from "./endpoint";
import {
  ApiResponse,
  AssignmentApi,
  AssignmentDetailsResult,
  AssignmentRow,
  AssignmentThunkReturn,
  SubmitPayload,
  UpdateClauseStatusPayload,
  UpdateClauseTextPayload,
  UpdateUsersDetailsPayload,
} from "@/types/assignments";
import { mapAssignmentApiToFormValues } from "@/constants/assignmentFormData";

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

const normalizeAssignmentDetails = (res: ApiResponse<unknown>): AssignmentDetailsResult => {
  const raw = res.data ?? (res as unknown);
  const maybe = raw as {
    assignment?: AssignmentApi;
    data?: { assignment?: AssignmentApi };
  };
  const assignment =
    maybe.assignment ??
    maybe.data?.assignment ??
    ((raw as AssignmentApi) || null);
  return {
    assignment: assignment ?? null,
    message: res.message,
  };
};

export const submitAssignmentAsync = createAsyncThunk<
  AssignmentThunkReturn,
  SubmitPayload,
  { rejectValue: string }
>("assignment/submit", async ({ body, file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append("body", JSON.stringify(body));
    if (file) form.append("file", file);
    const res = (await assignmentBaseService.submitAssignment(form)) as ApiResponse;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to submit assignment");
    }
    const data = (res.data as { assignment?: AssignmentApi; assignment_id?: string }) ?? {};
    const apiAssignment = data.assignment as AssignmentApi;
    const assignmentId = data.assignment_id || apiAssignment?._id || undefined;
    const mapped = mapAssignmentApiToFormValues(apiAssignment);
    console.log("mapped", mapped)
    return { form: mapped, assignmentId, message: res.message };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to submit assignment");
    return rejectWithValue(msg);
  }
});

export const saveAssignmentAsync = createAsyncThunk<
  AssignmentThunkReturn,
  SubmitPayload,
  { rejectValue: string }
>("assignment/saveDraft", async ({ body, file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append("body", JSON.stringify(body));
    if (file) form.append("file", file);
    const res = (await assignmentBaseService.submitAssignment(form)) as ApiResponse;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to save draft");
    }
    const raw = (res.data as { assignment?: AssignmentApi; assignment_id?: string }) ?? {};
    const apiAssignment =
      (raw.assignment as AssignmentApi) || (raw as unknown as AssignmentApi);
          console.log("apiAssignment", apiAssignment)

    const assignmentId = raw.assignment_id || apiAssignment?._id || undefined;
    const mapped = mapAssignmentApiToFormValues(apiAssignment);
    console.log("mapped", mapped)

    return { form: mapped, assignmentId, message: res.message };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to save draft");
    return rejectWithValue(msg);
  }
});

export const getAssignmentsAsync = createAsyncThunk<
  AssignmentRow[],
  void,
  { rejectValue: string }
>("assignment/list", async (_, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await assignmentBaseService.getAssignments()) as ApiResponse<AssignmentRow[]>;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch assignments");
    }
    const payload = (res.data as AssignmentRow[]) ?? [];
    return payload;
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch assignments");
    return rejectWithValue(msg);
  }
});

export const getAssignmentDetailsAsync = createAsyncThunk<
  AssignmentDetailsResult,
  string,
  { rejectValue: string }
>("assignment/details", async (assignmentId, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await assignmentBaseService.getAssignmentById(
      assignmentId
    )) as ApiResponse<unknown>;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to fetch assignment");
    }
    return normalizeAssignmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to fetch assignment");
    return rejectWithValue(msg);
  }
});

export const updateClauseStatusAsync = createAsyncThunk<
  AssignmentDetailsResult,
  UpdateClauseStatusPayload,
  { rejectValue: string }
>("assignment/updateClauseStatus", async ({ id, clauseName, status }, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await assignmentBaseService.approveClause(id, {
      clause_name: clauseName,
      status,
    })) as ApiResponse<unknown>;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to update clause status");
    }
    return normalizeAssignmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to update clause status");
    return rejectWithValue(msg);
  }
});

export const updateUsersDetailsAsync = createAsyncThunk<
  AssignmentDetailsResult,
  UpdateUsersDetailsPayload,
  { rejectValue: string }
>("assignment/updateUsersDetails", async ({ id, signersDetails }, { rejectWithValue }) => {
  try {
    setBearer();
    const body = { signers_details: signersDetails };
    const res = (await assignmentBaseService.updateUsersDetails(
      id,
      body
    )) as ApiResponse<unknown>;
    if (isErrorResponse(res)) {
      return rejectWithValue(
        res.message || "Failed to update users/signers details"
      );
    }
    return normalizeAssignmentDetails(res);
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to update users/signers details");
    return rejectWithValue(msg);
  }
});

export const updateClauseTextAsync = createAsyncThunk<
  AssignmentDetailsResult,
  UpdateClauseTextPayload,
  { rejectValue: string }
>(
  "assignment/updateClauseText",
  async ({ id, clauseName, text }, { rejectWithValue }) => {
    try {
      setBearer();
      const res = (await assignmentBaseService.updateClauseText(id, {
        clause_name: clauseName,
        text,
      })) as ApiResponse<unknown>;

      if (isErrorResponse(res)) {
        return rejectWithValue(res.message || "Failed to update clause text");
      }

      return normalizeAssignmentDetails(res);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to update clause text");
      return rejectWithValue(msg);
    }
  }
);