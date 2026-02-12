/* eslint-disable @typescript-eslint/no-explicit-any */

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
import Toast from "@/components/Toast";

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

// NEW: Upload assignment file thunk
export const uploadAssignmentFileAsync = createAsyncThunk<
  AssignmentThunkReturn,
  { file: File },
  { rejectValue: string }
>("assignment/uploadFile", async ({ file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append("file", file);

    const res = (await assignmentBaseService.uploadAssignmentFile(form)) as ApiResponse;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to upload assignment file");
    }

    const raw = (res.data as { assignment?: AssignmentApi; assignment_id?: string }) ?? {};
    const apiAssignment = raw.assignment as AssignmentApi;
    const assignmentId = raw.assignment_id;

    const mapped = mapAssignmentApiToFormValues(apiAssignment);

    // ✅ Save assignmentId in localStorage
    if (assignmentId && typeof window !== "undefined") {
      localStorage.setItem("assignmentId", assignmentId);
      // optional flag if you already use this pattern
      localStorage.setItem("assignmentMapped", "true");
    }

    return { form: mapped, assignmentId, message: res.message };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to upload assignment file");
    return rejectWithValue(msg);
  }
});


export const submitAssignmentAsync = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>("assignment/submit", async ({ body, file }, { rejectWithValue }) => {
  try {
    // console.log("test working ")
    setBearer();
    const form = new FormData();
    form.append("body", JSON.stringify(body));
    if (file) form.append("file", file);
    const res = (await assignmentBaseService.submitAssignment(form)) as ApiResponse;
    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to submit assignment");
    }
    // console.log(res)
    return null
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to submit assignment");
    return rejectWithValue(msg);
  }
});

export const saveAssignmentAsync = createAsyncThunk<
  AssignmentThunkReturn,
  SubmitPayload,
  { rejectValue: string }
>
("assignment/saveDraft", async ({ body, file }, { rejectWithValue }) => {
  try {
    setBearer();
    const form = new FormData();
    form.append("body", JSON.stringify(body));
    if (file) form.append("file", file);
    
    const res = (await assignmentBaseService.submitAssignment(form)) as ApiResponse;

    // Handle error response
    if (res.status === 400) {
      Toast.fire({
        icon: "error",
        text: res.message || "Validation failed",
      });
      return rejectWithValue(res.message || "Validation failed");
    }

    // Handle success response
    const raw = (res.data as { assignment?: AssignmentApi; assignment_id?: string }) ?? {};
    const apiAssignment = (raw.assignment as AssignmentApi) || (raw as unknown as AssignmentApi);
    const assignmentId = raw.assignment_id || apiAssignment?._id || undefined;
    const mapped = mapAssignmentApiToFormValues(apiAssignment);
    
    if (mapped) {
      localStorage.setItem('assignmentMapped', 'true');
    }

    Toast.fire({
      icon: "success",
      text: res.message || "Assignment saved successfully",
    });

    return { form: mapped, assignmentId, message: res.message };

  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to save draft");
    Toast.fire({
      icon: "error",
      text: msg,
    });
    return rejectWithValue(msg);
  }
});

export type AssignmentPagination = {
  current_page: number;
  limit: number;
  total_items: number;
  total_pages: number;
};

export type AssignmentsListPayload = {
  assignments: AssignmentRow[];
  pagination: AssignmentPagination;
};

export type GetAssignmentsParams = {
  page?: number;
  limit?: number;
};

export type GetAssignmentsArgs = {
  page?: number;
  limit?: number;
};

// export const getAssignmentsAsync = createAsyncThunk<
//   AssignmentsListPayload,
//   GetAssignmentsArgs,
//   { rejectValue: string }
// >("assignment/list", async ({ page = 1, limit = 10 }, { rejectWithValue }) => {
//   try {
//     setBearer();
//     const res = (await assignmentBaseService.getAssignments({ page, limit })) as ApiResponse<AssignmentsListPayload>;

//     if (isErrorResponse(res)) {
//       return rejectWithValue(res.message || "Failed to fetch assignments");
//     }

//     return (
//       (res.data as AssignmentsListPayload) ?? {
//         assignments: [],
//         pagination: { current_page: page, limit, total_items: 0, total_pages: 1 },
//       }
//     );
//   } catch (err) {
//     return rejectWithValue(extractErrorMessage(err, "Failed to fetch assignments"));
//   }
// });

export const getAssignmentsAsync = createAsyncThunk<
  // ✅ what fulfilled action will contain
  { assignment: any; pagination: any },
  // ✅ args
  any | undefined,
  { rejectValue: string }
>("assignment/list", async (params, { rejectWithValue }) => {
  try {
    setBearer();
    const response: any = await assignmentBaseService.getAssignments(params);
    // console.log("response", response.data.assignments)
    if (!response?.success) {
      return rejectWithValue(response?.message || "Failed to fetch evictions");
    }

    return {
      assignment: response?.data?.assignments ?? [],
      pagination: response?.data?.pagination ?? {
        current_page: 1,
        limit: params?.limit ?? 10,
        total_items: 0,
        total_pages: 1,
      },
    };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch evictions"
    );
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

export interface UpdateClausesPayload {
  id: string;
  clauses: any[];
  draftText?: string;
}

export const updateUsersDetailsAsync = createAsyncThunk<
  AssignmentDetailsResult,
  UpdateUsersDetailsPayload,
  { rejectValue: string }
>(
  "assignment/updateUsersDetails",
  async ({ id, userDetails, clauses, draftText }, { rejectWithValue }) => {
    try {
      setBearer();

      const body: any = {};

      if (userDetails) {
        if (userDetails.assignor) {
          body.assignor = {
            name: userDetails.assignor.name,
            email: userDetails.assignor.email,
            address_line: userDetails.assignor.addressLine,
            city: userDetails.assignor.city,
            state: userDetails.assignor.state,
            zip_code: userDetails.assignor.zipCode,
          };
        }

        if (userDetails.assignee) {
          body.assignee = {
            legal_name: userDetails.assignee.legalName,
            email: userDetails.assignee.email,
            address_line: userDetails.assignee.addressLine,
            city: userDetails.assignee.city,
            state: userDetails.assignee.state,
            zip_code: userDetails.assignee.zipCode,
          };
        }

        if (userDetails.landlord) {
          body.landlord = {
            name: userDetails.landlord.name,
            email: userDetails.landlord.email,
            address_line: userDetails.landlord.addressLine,
            city: userDetails.landlord.city,
            state: userDetails.landlord.state,
            zip_code: userDetails.landlord.zipCode,
          };
        }

        if (userDetails.tenant) {
          body.tenant = {
            name: userDetails.tenant.name,
            email: userDetails.tenant.email,
          };
        }
      }

      if (clauses !== undefined) {
        body.clauses = clauses;
      }

      if (draftText !== undefined) {
        body.draft_text = draftText;
      }

      const res = (await assignmentBaseService.updateUsersDetails(
        id,
        body
      )) as ApiResponse<unknown>;

      if (isErrorResponse(res)) {
        return rejectWithValue(res.message || "Failed to update user details");
      }

      return normalizeAssignmentDetails(res);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to update user details");
      return rejectWithValue(msg);
    }
  }
);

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

      // Make sure we're returning the updated assignment details
      return normalizeAssignmentDetails(res);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to update clause text");
      return rejectWithValue(msg);
    }
  }
);
export const downloadAssignmentTemplateAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "assignment/downloadTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await assignmentBaseService.downloadTemplate(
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

export const downloadCertificareAssignmentTemplateAsync = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>(
  "assignment/certificateTemplate",
  async (assignmentId, { rejectWithValue }) => {
    try {
      setBearer();

      const res = (await assignmentBaseService.downloadCertificate(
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

export const deleteAssignmentAsync = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: string }
>("assignment/delete", async (id, { rejectWithValue }) => {
  try {
    setBearer();
    const res = (await assignmentBaseService.deleteAssignment(
      id
    )) as ApiResponse;

    if (isErrorResponse(res)) {
      return rejectWithValue(res.message || "Failed to delete assignment");
    }

    return {
      id,
      message: res.message || "Assignment deleted successfully",
    };
  } catch (err) {
    const msg = extractErrorMessage(err, "Failed to delete assignment");
    return rejectWithValue(msg);
  }
});