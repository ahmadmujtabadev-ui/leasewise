/* eslint-disable @typescript-eslint/no-explicit-any */

import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import {
  DeleteEstoppelResponse,
  Estoppel,
  EstoppelListResponse,
  EstoppelResponse,
  estoppelService,
  UploadEstoppelResponse,
  UpdateVariablesResponse,
  AddCommentResponse,
  AddMailResponse,
  UpdateDraftResponse
} from "./endpoint";
import Toast from "@/components/Toast";

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true })}`;
  HttpService.setToken(token);
};

export interface SubmitEstoppelPayload {
  estoppel_id?: string;
  file?: File;
  attachments?: File[];
  [key: string]: any;
}

export interface UploadEstoppelPayload {
  estoppel_id?: string;
  file: File;
  [key: string]: any;
}

export interface UploadExistingEstoppelPayload {
  file: File;
  [key: string]: any;
}

export type UpdateDraftByVariablePayload = {
  estoppelId: string;
  type: "variable";
  variable: Record<string, any>; // send ONLY this when type=variable
};

export type UpdateDraftByCommentPayload = {
  estoppelId: string;
  type: "comment";
  comment: string; // send ONLY this when type=comment
};

export type UpdateDraftPayload = UpdateDraftByVariablePayload | UpdateDraftByCommentPayload;


export interface UpdateVariablesPayload {
  id: string;
  variables: {
    Current_Base_Rent?: string;
    Paid_through?: string;
    Security_deposit?: string;
    Options_remaining?: string;
    Exception_text?: string;
    Landlord_notice_address?: string;
    Tenant_notice_address?: string;
  };
}

export interface AddCommentPayload {
  estoppelId: string;
  text: string;
}

// NEW: Add Mail Payload
export interface AddMailPayload {
  estoppelId: string;
  mail: string;
  text?: string;
}

// GET ALL ESTOPPELS
export const getEstoppelsAsync = createAsyncThunk<
  Estoppel[],
  void,
  { rejectValue: string }
>("estoppel/getEstoppels", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EstoppelListResponse = await estoppelService.getEstoppels();

     if (response?.status === 200) {
      // Toast.fire({ icon: "success", title: response.message });
    }

    if (response?.status === 400) {
     Toast.fire({ icon: "error", title: response.message });
    }

    const payload: any = response.data;
    // console.log("payload", payload)
    const list =
      Array.isArray(payload)
        ? payload
        :  payload?.items ?? payload?.data ?? [];

    return Array.isArray(list) ? list : [];
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch estoppels"
    );
  }
});

// GET SINGLE ESTOPPEL BY ID
export const getEstoppelByIdAsync = createAsyncThunk<
  Estoppel,
  string,
  { rejectValue: string }
>("estoppel/getEstoppelById", async (estoppelId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: EstoppelResponse = await estoppelService.getEstoppelById(estoppelId);

  if (response?.status === 200) {
      // Toast.fire({ icon :"success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }


    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to fetch estoppel"
    );
  }
});

// DELETE ESTOPPEL
export const deleteEstoppelAsync = createAsyncThunk<
  { id: string },
  string,
  { rejectValue: string }
>("estoppel/deleteEstoppel", async (estoppelId, { rejectWithValue }) => {
  try {
    setAuthToken();
    const response: DeleteEstoppelResponse = await estoppelService.deleteEstoppel(estoppelId);

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    return { id: estoppelId };
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to delete estoppel"
    );
  }
});

// SUBMIT ESTOPPEL (CREATE/UPDATE)
export const submitEstoppelAsync = createAsyncThunk<
  Estoppel,
  SubmitEstoppelPayload,
  { rejectValue: string }
>("estoppel/submit", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (key === "attachments" && Array.isArray(value)) {
        value.forEach((f) => f && formData.append("attachments", f));
        return;
      }

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    const response: EstoppelResponse = await estoppelService.submitEstoppel(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to submit estoppel"
    );
  }
});

// UPLOAD ESTOPPEL FILE
export const uploadEstoppelAsync = createAsyncThunk<
  Estoppel,
  UploadEstoppelPayload,
  { rejectValue: string }
>("estoppel/uploadEstoppel", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    const response: UploadEstoppelResponse = await estoppelService.uploadEstoppel(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to upload estoppel"
    );
  }
});

// UPLOAD EXISTING ESTOPPEL (AUTO-POPULATE FIELDS)
export const uploadExistingEstoppelAsync = createAsyncThunk<
  Estoppel,
  UploadExistingEstoppelPayload,
  { rejectValue: string }
>("estoppel/uploadExistingEstoppel", async (payload, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    const response: UploadEstoppelResponse = await estoppelService.uploadEstoppel(formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to upload existing estoppel"
    );
  }
});

/// DOWNLOAD ESTOPPEL
export const downloadEstoppelAsync = createAsyncThunk<
  { estoppel_id: string; download_url: string },
  { estoppel_id: string; certificate?: boolean },
  { rejectValue: string }
>("estoppel/download", async ({ estoppel_id, certificate = false }, { rejectWithValue }) => {
  try {
    setAuthToken();
    // console.log("estoppel_id:", estoppel_id, "certificate:", certificate);

    const resp: any = await estoppelService.downloadEstoppel(estoppel_id, { certificate });

    const maybeBlob = resp instanceof Blob ? resp : resp?.data instanceof Blob ? resp.data : null;
    if (maybeBlob) {
      const url = window.URL.createObjectURL(maybeBlob);
      return { estoppel_id, download_url: url };
    }

    const data: any = resp?.data ?? resp;

    let url = null;

    if (data?.data?.document_url) {
      url = certificate
        ? data.data.document_url.pdf_url
        : data.data.document_url.pdf_url;
    } else if (data?.document_url) {
      url = certificate
        ? data.document_url.pdf_url
        : data.document_url.pdf_url;
    }

    if (!url) {
      url = data?.download_url ??
        data?.data?.download_url ??
        data?.file_url ??
        data?.data?.file_url ??
        data?.url ??
        data?.data?.url ??
        data?.Estoppel_url ??
        data?.data?.Estoppel_url ??
        data?.estoppel?.Estoppel_url;
    }

    if (!url) {
      // console.error("Response data:", data);
      return rejectWithValue("Download link not found in response");
    }

    return { estoppel_id, download_url: url };
  } catch (error: any) {
    // console.error("Download error:", error);
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to download estoppel"
    );
  }
});

// UPDATE VARIABLES
export const updateVariablesAsync = createAsyncThunk<
  Estoppel,
  UpdateVariablesPayload,
  { rejectValue: string }
>("estoppel/updateVariables", async ({ id, variables }, { rejectWithValue }) => {
  // console.log("id", id);
  try {
    setAuthToken();

    const formData = new FormData();

    Object.entries(variables).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const response: UpdateVariablesResponse = await estoppelService.updateVariables(
      id,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

  if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    const data: any = response.data;
    return data?.estoppel ?? data?.data?.estoppel ?? data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to update variables"
    );
  }
});

// ADD COMMENT
export const addCommentAsync = createAsyncThunk<
  any,
  AddCommentPayload,
  { rejectValue: string }
>("estoppel/addComment", async ({ estoppelId, text }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("text", text);

    const response: AddCommentResponse = await estoppelService.addComment(
      estoppelId,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

     if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }


    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }

    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to add comment"
    );
  }
});

// ADD SIGN
// ADD SIGN
export const addSignAsync = createAsyncThunk<any, any, { rejectValue: string }>(
  "estoppel/addSign",
  async ({ estoppelId, signType, signText, signImg }, { rejectWithValue }) => {
    try {
      setAuthToken();

      const normalizedType = String(signType ?? "").toLowerCase(); 
      // normalizedType will be "text" | "image" | "img" etc.

      const formData = new FormData();

      // Keep what backend expects. If backend expects "IMG", send "IMG".
      // If backend accepts "image", keep it. (Most likely it accepts "image".)
      formData.append("signType", normalizedType);

      if (normalizedType === "text" && signText) {
        formData.append("signText", String(signText));
      }

      // draw returns signType "image" in your code
      if ((normalizedType === "image" || normalizedType === "img") && signImg instanceof File) {
        formData.append("signImg", signImg, signImg.name || "signature.png");
      }

      // (Optional debug) check keys quickly
      // for (const [k, v] of formData.entries()) console.log(k, v);

      const response: any = await estoppelService.addSign(estoppelId, formData, {
        // axios will set boundary; you can omit this header but it's fine
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response?.status === 200) {
        Toast.fire({ icon: "success", title: response.message });
      } else if (response?.status === 400) {
        Toast.fire({ icon: "error", title: response.message });
      }

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || error?.message || "Failed to add signature"
      );
    }
  }
);


export const addMailAsync = createAsyncThunk<
  any,
  AddMailPayload,
  { rejectValue: string }
>("estoppel/addMail", async ({ estoppelId, mail, text }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const formData = new FormData();
    formData.append("mail", mail);

    if (text) {
      formData.append("text", text);
    }

    const response: AddMailResponse = await estoppelService.addMail(
      estoppelId,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

     if (response?.status === 200) {
      Toast.fire({ icon: "success", title: response.message });
    }

    if (response?.status === 400) {
      Toast.fire({ icon: "error", title: response.message });

    }
    return response.data;
  } catch (error: any) {
    return rejectWithValue(
      error?.response?.data?.message || error?.message || "Failed to send email"
    );
  }
});

export const updateDraftAsync = createAsyncThunk<any, UpdateDraftPayload, { rejectValue: string }>(
  "estoppel/updateDraft",
  async (payload, { rejectWithValue }) => {
    try {
      setAuthToken();

      const formData = new FormData();
      formData.append("type", payload.type);

      if (payload.type === "variable") {
        formData.append("variable", JSON.stringify(payload.variable));
      } else {
        formData.append("comment", payload.comment);
      }

      const response: UpdateDraftResponse = await estoppelService.updateDraft(
        payload.estoppelId,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (response?.status === 200) {
        Toast.fire({ icon: "success", title: response.message || "Certificate regenerated" });
      } else if (response?.status === 400) {
        Toast.fire({ icon: "error", title: response.message || "Bad request" });
      }

      return response?.data?.estoppel ?? response?.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || error?.message || "Failed to regenerate certificate"
      );
    }
  }
);