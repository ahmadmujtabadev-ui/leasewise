/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { clauseBaseService, AddBulletCommentPayload, ChangeBulletTextPayload, ApproveRejectPayload, AddLeaseSignInput, SendToLandlordPayload, AddNewClausePayload } from "./endpoints";
import { HttpService } from "../index";
import ls from "localstorage-slim";
import Toast from "@/components/Toast";

const setToken = () => {
  const token = `${ls.get("access_token", { decrypt: true })}`;
  HttpService.setToken(token);
};

const getErrMsg = (err: any) =>
  err?.response?.data?.message ||
  err?.response?.data?.detail ||
  err?.message ||
  "Request failed";

export const addBulletCommentAsync = createAsyncThunk<
  AddBulletCommentPayload,
  { leaseId: string } & AddBulletCommentPayload,
  { rejectValue: string }
>("clause/bullet/comment", async ({ leaseId, ...payload }, { rejectWithValue }) => {
  try {
    setToken();
    // console.log("payload", payload)
    const res = await clauseBaseService.addBulletComment(leaseId, payload);
    if (res?.status === 200 || res?.success) return payload;
    return rejectWithValue(res?.message || "Failed to add comment");
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || "Failed to add comment");
  }
});

export const changeBulletTextAsync = createAsyncThunk<
  ChangeBulletTextPayload,
  { leaseId: string } & ChangeBulletTextPayload,
  { rejectValue: string }
>("clause/bullet/change", async ({ leaseId, ...payload }, { rejectWithValue }) => {
  try {
    setToken();
    const res = await clauseBaseService.changeBulletText(leaseId, payload);
    if (res?.status === 200 || res?.success) return payload;
    return rejectWithValue(res?.message || "Failed to change clause text");
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || "Failed to change clause text");
  }
});

export const approveRejectBulletAsync = createAsyncThunk<
  ApproveRejectPayload,
  { leaseId: string } & ApproveRejectPayload,
  { rejectValue: string }
>("clause/bullet/approveReject", async ({ leaseId, ...payload }, { rejectWithValue }) => {
  try {
    setToken();
    const res = await clauseBaseService.approveOrRejectBullet(leaseId, payload);
    // console.log("Res of clause", res)
    if (res.status == 400) {
// /      console.log("running inside the ")
      Toast.fire({ icon: "error", title: res.message });
    }
    if (res?.status === 200) {
      Toast.fire({ icon: "success", title: res.message });
      return payload;
    }
    return rejectWithValue(res?.message || "Failed to update status");
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || "Failed to update status");
  }
});

export const addLeaseSignAsync = createAsyncThunk<
  any,
  { leaseId: string } & AddLeaseSignInput,
  { rejectValue: string }
>("clause/addLeaseSign", async (payload, { rejectWithValue }) => {
  try {
    const { leaseId, sign_type, sign_text, signature_img } = payload;

    // Basic validation (client-side)
    if (!leaseId) return rejectWithValue("Lease ID is required");

    if (sign_type === "image" && !signature_img) {
      return rejectWithValue("Signature image is required");
    }
    if (sign_type === "text" && !String(sign_text ?? "").trim()) {
      return rejectWithValue("Signature text is required");
    }

    const fd = new FormData();
    fd.append("sign_type", sign_type);

    if (sign_type === "image" && signature_img) {
      fd.append("signature_img", signature_img);
    }

    if (sign_type === "text" && sign_text) {
      fd.append("sign_text", sign_text);
    }

    const res = await clauseBaseService.addLeaseSign(leaseId, fd);
    return res;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err));
  }
});

export const sendToLandlordAsync = createAsyncThunk<
  any,
  SendToLandlordPayload,
  { rejectValue: string }
>("leaseEmail/sendToLandlord", async (payload, { rejectWithValue }) => {
  try {
    const email = String(payload.email ?? "").trim();
    const lease_id = String(payload.lease_id ?? "").trim();

    if (!email) return rejectWithValue("Email is required");
    if (!lease_id) return rejectWithValue("Lease ID is required");

    const res = await clauseBaseService.sendToLandlord({ email, lease_id });

    if (res?.status === 200) {
      Toast.fire({ icon: "success", title: res.message });
      return res;
    } else if (res.status === 400 && res.success === false) {
        console.log("running inside the ")
        Toast.fire({ icon: "error", title: res.message });
    }
    return res;
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err));
  }
});

export const addNewClauseAsync = createAsyncThunk<
  { leaseId: string; payload: AddNewClausePayload; server?: any },
  { leaseId: string } & AddNewClausePayload,
  { rejectValue: string }
>("clause/addNewClause", async ({ leaseId, ...payload }, { rejectWithValue }) => {
  try {
    setToken();

    const section = String(payload.section ?? "").trim();
    const clause_key = String(payload.clause_key ?? "").trim();
    const text = String(payload.text ?? "").trim();

    if (!leaseId) return rejectWithValue("Lease ID is required");
    if (!section) return rejectWithValue("Section is required");
    if (!clause_key) return rejectWithValue("Clause key is required");
    if (!text) return rejectWithValue("Clause text is required");

    const res = await clauseBaseService.addNewClause(leaseId, { section, clause_key, text });

    if (res?.status === 200 || res?.success) {
      return { leaseId, payload: { section, clause_key, text }, server: res };
    }

    return rejectWithValue(res?.message || "Failed to add clause");
  } catch (err: any) {
    return rejectWithValue(getErrMsg(err));
  }
});