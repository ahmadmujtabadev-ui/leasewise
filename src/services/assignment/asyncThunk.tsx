// store/assignment/asyncThunk.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { assignmentBaseService } from "./endpointd";
import type { AssignmentFormValues } from "@/types/assignments";
import { mapAssignmentApiToFormValues } from "@/constants/assignmentFormData";

const setBearer = () => {
  const token: string = `${ls.get('access_token', { decrypt: true })}`;
  if (token) HttpService.setToken(token);
};

type SubmitPayload = {
  body: any;
  file?: File;
};

type AssignmentThunkReturn = {
  form: AssignmentFormValues;
  assignmentId?: string;
  message?: string;
};

export const submitAssignmentAsync = createAsyncThunk<
  AssignmentThunkReturn,
  SubmitPayload,
  { rejectValue: string }
>('assignment/submit', async ({ body, file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append('body', JSON.stringify(body));
    if (file) form.append('file', file);
    const res = await assignmentBaseService.submitAssignment(form);
    if (!res?.success || res?.status === 400) {
      return rejectWithValue(res?.message || 'Failed to submit assignment');
    }
    const data = res.data || {};
    const apiAssignment = data.assignment;
    const assignmentId = data.assignment_id || apiAssignment?._id;
    const mapped = mapAssignmentApiToFormValues(apiAssignment);
    return { form: mapped, assignmentId, message: res.message };
  } catch (err: any) {
    const msg =
      err?.response?.data?.message ||
      err?.response?.message ||
      err?.message ||
      'Failed to submit assignment';
    return rejectWithValue(msg);
  }
});

export const saveAssignmentAsync = createAsyncThunk<
  AssignmentThunkReturn,
  SubmitPayload,
  { rejectValue: string }
>('assignment/saveDraft', async ({ body, file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append('body', JSON.stringify(body));
    if (file) form.append('file', file);
    const res = await assignmentBaseService.submitAssignment(form);
    if (!res?.success || res?.status === 400) {
      return rejectWithValue(res?.message || 'Failed to save draft');
    }
    const data = res.data || {};
    const apiAssignment = data.assignment;
    const assignmentId = data.assignment_id || apiAssignment?._id;
    const mapped = mapAssignmentApiToFormValues(apiAssignment);
    return { form: mapped, assignmentId, message: res.message };
  } catch (err: any) {
    const msg =
      err?.response?.data?.message ||
      err?.response?.message ||
      err?.message ||
      'Failed to save draft';
    return rejectWithValue(msg);
  }
});

export const getAssignmentsAsync = createAsyncThunk<
    any,
    void,
    { rejectValue: string }
>("assignment/list", async (_, { rejectWithValue }) => {
    try {
        setBearer();
        const res = await assignmentBaseService.getAssignments();

        if (res?.success === false || res?.status === 400) {
            return rejectWithValue(res?.message || "Failed to fetch assignments");
        }

        return res?.data ?? res;
    } catch (err: any) {
        const msg =
            err?.response?.data?.message ||
            err?.response?.message ||
            err?.message ||
            "Failed to fetch assignments";
        return rejectWithValue(msg);
    }
});


export const getAssignmentDetailsAsync = createAsyncThunk<
    any,
    string,
    { rejectValue: string }
>("assignment/details", async (assignmentId, { rejectWithValue }) => {
    try {
        setBearer();
        const res = await assignmentBaseService.getAssignmentById(assignmentId);

        if (res?.success === false || res?.status === 400) {
            return rejectWithValue(res?.message || "Failed to fetch assignment");
        }

        return res?.data ?? res;
    } catch (err: any) {
        const msg =
            err?.response?.data?.message ||
            err?.response?.message ||
            err?.message ||
            "Failed to fetch assignment";
        return rejectWithValue(msg);
    }
});
