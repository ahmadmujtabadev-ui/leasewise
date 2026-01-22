/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "../index";
import { subLeaseBaseService } from "./endpoint";
import type { SubLeaseEntity } from "@/types/subLease";
import { normalizeSubLeaseStatus, statusToStep } from "@/components/subLease/subLeaseStatus";

type ApiEnvelope<T> = {
  status: number;
  message: string;
  success: boolean;
  data?: T;
};

type SubLeaseServer = {
  _id: string;
  status?: string;
  Sub_lease_legal_entity?: string | null;

  lease_base_id?: string | null;
  Lease_base_file?: string | null;

  Suit?: string | null;
  Floor?: string | null;
  Square_footage?: number | string | null;

  Sub_lease_start?: string | null;
  Sub_lease_end?: string | null;

  Monthly_rent?: number | string | null;
  Escalation?: number | string | null;
  Cam?: string | null;
  Utilities?: string | null;
  Profit_share?: string | null;
  Permitted_use?: string | null;

  Include_standard?: boolean;
  Minimum_Liability?: number | string | null;
  Additional_insured_required?: boolean;

  Floor_plan?: string | null;

  signers?: any;
  Comments?: any;

  leaseData?: {
    lease_title?: string | null;
    Property?: string | null;
    Term?: string | null;
    Deposit?: number | null;
    Sublease_clause?: string | null;
    Landlord_consent?: boolean;
    Waiver_of_subrogation?: boolean;
    Additional_insured_required?: boolean;
    Minimum_liability?: number | null;
    Restriction?: string | null;
  };
  Clauses?: {
    items?: Record<string, string>;
  };
  landlordConsent?: {
    Attachment_name?: string | null;
    Consent_file?: string | null;
    Consent_analysis?: boolean;
  };

  Miscellaneous_item?: { items?: Record<string, string> };

  created_at?: string;
  updated_at?: string;
};

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true }) || ""}`;
  HttpService.setToken(token);
};

const safeStr = (v: any) => (v === null || v === undefined ? "" : String(v));

const parseTerm = (term?: string | null) => {
  if (!term) return { start: "", end: "" };
  const parts = term.split("to").map((x) => x.trim());
  return { start: parts[0] || "", end: parts[1] || "" };
};

const mapServerToEntity = (s: SubLeaseServer): SubLeaseEntity => {
  const t = parseTerm(s.leaseData?.Term);

  const miscObj = s.Miscellaneous_item?.items || {};
  const miscArray = Object.entries(miscObj).map(([k, v]) => ({ item: k, value: v }));

  const uiStatus = normalizeSubLeaseStatus(s.status, (s as any)?.step);
  const uiStep = statusToStep(uiStatus);

  // ✅ NEW
  const clausesItems = (s as any)?.Clauses?.items || {};
  const signers = (s as any)?.signers || {};
  const Comments = (s as any)?.Comments || {};

  const landlord = signers?.landlord || {};
  const tenant = signers?.tenant || {};
  const subtenant = signers?.subtenant || {};

  return {
    id: s._id,

    title: s.Suit
      ? `Sub-lease • ${safeStr(s.Suit)} → ${safeStr(s.Sub_lease_legal_entity || "Sub-tenant")}`
      : "Sub-lease",

    // ✅ use backend status mapped to UI status
    status: uiStatus as any,
    step: uiStep as any,

    createdAt: s.created_at || new Date().toISOString(),
    updatedAt: s.updated_at || new Date().toISOString(),

    /**
     * ✅ Mirror API variable fields on root
     * (helps Draft step-2 & update_variable payload use exact names)
     */
    Suit: safeStr(s.Suit),
    Floor: safeStr(s.Floor),
    Square_footage: safeStr(s.Square_footage),
    Monthly_rent: safeStr(s.Monthly_rent),
    Escalation: safeStr(s.Escalation),
    Cam: safeStr(s.Cam),
    Profit_share: safeStr(s.Profit_share),
    Permitted_use: safeStr(s.Permitted_use),
    Include_standard: !!s.Include_standard,
    Minimum_Liability: safeStr(s.Minimum_Liability ?? s.leaseData?.Minimum_liability ?? ""),
    Additional_insured_required: !!(
      s.Additional_insured_required ?? s.leaseData?.Additional_insured_required
    ),

    /**
     * ✅ Keep raw signers from API (Draft needs signers.subtenant.Name)
     */
    signers: signers as any,
    Comments: Comments as any,
    details: {
      baseLeaseId: safeStr(s.lease_base_id),
      propertyAddress: safeStr(s.leaseData?.Property),
      baseTermStart: t.start,
      baseTermEnd: t.end,
      baseRent: "",
      baseDeposit: safeStr(s.leaseData?.Deposit ?? ""),
      subLeaseClause: safeStr(s.leaseData?.Sublease_clause),
      useRestrictions: safeStr(s.leaseData?.Restriction),
      landlordConsentRequired: !!s.leaseData?.Landlord_consent,

      subLeaseLegalEntity: safeStr(s.Sub_lease_legal_entity),
      suiteUnit: safeStr(s.Suit),
      floor: safeStr(s.Floor),
      squareFootage: safeStr(s.Square_footage),

      floorPlanRef: safeStr(s.Floor_plan),
      subLeaseStart: safeStr(s.Sub_lease_start),
      subLeaseEnd: safeStr(s.Sub_lease_end),

      monthlyRent: safeStr(s.Monthly_rent),
      escalation: safeStr(s.Escalation),
      camPassThrough: safeStr(s.Cam),
      utilitiesAllocation: safeStr(s.Utilities),
      profitShare: safeStr(s.Profit_share),
      permittedUse: safeStr(s.Permitted_use),

      includeStandardInsuranceClause: !!s.Include_standard,
      minimumLiability: safeStr(s.Minimum_Liability ?? s.leaseData?.Minimum_liability ?? ""),
      additionalInsuredRequired: !!(
        s.Additional_insured_required ?? s.leaseData?.Additional_insured_required
      ),

      miscellaneousItems: miscArray,

      // ✅ Map signers into contacts (note: subTenant key)
      contacts: {
        tenant: {
          name: safeStr(tenant?.Name),
          email: safeStr(tenant?.Email),
          phone: safeStr(tenant?.Contact_number),
        },
        landlord: {
          name: safeStr(landlord?.Name),
          email: safeStr(landlord?.Email),
          phone: safeStr(landlord?.Contact_number),
        },
        subTenant: {
          name: safeStr(subtenant?.Name),
          email: safeStr(subtenant?.Email),
          phone: safeStr(subtenant?.Contact_number),
        },
      },
    } as any,

    // ✅ Store clauses for Draft step-2
    draft: {
      templateVersion: 1,
      draftText: "",
      variables: {},
      clausesItems, // ✅ NEW
    } as any,

    signature: {
      signers: [],
      remindersEnabled: true,
      reminderEveryDays: 3,
      envelopeStatus: "Not sent",
    },

    executed: { auditTrail: [] },

    leaseData: s.leaseData as any,
    landlordConsent: s.landlordConsent as any,
  } as any;
};


const pickSubleaseFromEnvelope = (res: any): SubLeaseServer | null => {
  const env = res as ApiEnvelope<any>;
  const d = env?.data;
  return (d?.sublease || d?.subLease || d) as SubLeaseServer;
};

const pickListFromEnvelope = (res: any): SubLeaseServer[] => {
  const env = res as ApiEnvelope<any>;
  const d = env?.data;
  const raw = d?.subleases || d?.sublease || d?.subLeases || d || [];
  return Array.isArray(raw) ? (raw as SubLeaseServer[]) : [];
};

const pickCountFromEnvelope = (res: any, fallback: number) => {
  const env = res as ApiEnvelope<any>;
  const d = env?.data;
  const count = Number(d?.count);
  return Number.isFinite(count) ? count : fallback;
};

const appendFormDataSmart = (fd: FormData, key: string, value: any) => {
  if (value === undefined || value === null) return;

  // files
  if (value instanceof File) {
    fd.append(key, value);
    return;
  }

  // arrays/objects -> JSON
  if (typeof value === "object") {
    fd.append(key, JSON.stringify(value));
    return;
  }

  // primitives
  fd.append(key, String(value));
};

// ✅ GET ALL (server filters + pagination)
export type SubLeaseListQuery = {
  status?: string; // backend expects e.g. "Signature"
  start_date?: string; // YYYY-MM-DD
  end_date?: string;   // YYYY-MM-DD
  page?: number;
  page_size?: number;
};

type ApiPagination = {
  current_page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
};

const pickPaginationFromEnvelope = (res: any, fallbackCount: number, page: number, page_size: number): ApiPagination => {
  const env = res as ApiEnvelope<any>;
  const p = env?.data?.pagination;

  if (p && typeof p === "object") {
    return {
      current_page: Number(p.current_page ?? page) || page,
      page_size: Number(p.page_size ?? page_size) || page_size,
      total_items: Number(p.total_items ?? fallbackCount) || fallbackCount,
      total_pages: Number(p.total_pages ?? Math.ceil((Number(p.total_items ?? fallbackCount) || fallbackCount) / page_size)) || 1,
      has_next: !!p.has_next,
      has_previous: !!p.has_previous,
    };
  }

  // fallback if backend didn’t send pagination
  const total_items = fallbackCount;
  const total_pages = Math.max(1, Math.ceil(total_items / page_size));
  return {
    current_page: page,
    page_size,
    total_items,
    total_pages,
    has_next: page < total_pages,
    has_previous: page > 1,
  };
};

export const getAllSubLeasesAsync = createAsyncThunk<
  { subleases: SubLeaseEntity[]; count: number; pagination: ApiPagination; query: Required<Pick<SubLeaseListQuery, "page" | "page_size">> & SubLeaseListQuery },
  SubLeaseListQuery | undefined,
  { rejectValue: string }
>("subLease/getAll", async (queryArg, { rejectWithValue }) => {
  try {
    setAuthToken();

    const page = Number(queryArg?.page ?? 1) || 1;
    const page_size = Number(queryArg?.page_size ?? 10) || 10;

    const params: Record<string, any> = {
      page,
      page_size,
    };

    if (queryArg?.status) params.status = queryArg.status;
    if (queryArg?.start_date) params.start_date = queryArg.start_date;
    if (queryArg?.end_date) params.end_date = queryArg.end_date;

    const res = (await subLeaseBaseService.getAll(params)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch subleases");
    }

    const list = pickListFromEnvelope(res);
    const count = pickCountFromEnvelope(res, list.length);
    const pagination = pickPaginationFromEnvelope(res, count, page, page_size);

    return {
      subleases: list.map(mapServerToEntity),
      count,
      pagination,
      query: { page, page_size, ...queryArg },
    };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch subleases");
  }
});


// ✅ GET ONE
export const getSubLeaseAsync = createAsyncThunk<
  SubLeaseEntity,
  { id: string },
  { rejectValue: string }
>("subLease/get", async ({ id }, { rejectWithValue }) => {
  try {
    setAuthToken();
    const res = (await subLeaseBaseService.getOne(id)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch sublease");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid sublease response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch sublease");
  }
});

// ✅ Backward compatible aliases (prevents undefined imports)
export const getSubLeaseApiAsync = getSubLeaseAsync;
export const getSubLeaseThunk = getSubLeaseAsync;

export const deleteSubLeaseAsync = createAsyncThunk<
  { id: string },
  { id: string },
  { rejectValue: string }
>("subLease/delete", async ({ id }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await subLeaseBaseService.deleteSublease(id)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to delete sublease");
    }

    return { id };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to delete sublease");
  }
});

// ✅ UPDATE CLAUSES (POST update_clauses/:id) -> id only
export const updateSubLeaseClausesAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string },
  { rejectValue: string }
>("subLease/updateClauses", async ({ subleaseId }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await subLeaseBaseService.updateClauses(subleaseId)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to update clauses");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid update_clauses response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to update clauses");
  }
});


export const uploadLeaseAsync = createAsyncThunk<
  SubLeaseEntity,
  { baseLeaseId?: string; baseLeaseFile?: File | null },
  { rejectValue: string }
>("subLease/uploadLease", async ({ baseLeaseId, baseLeaseFile }, { rejectWithValue }) => {
  try {
    setAuthToken();

    if (!baseLeaseId && !baseLeaseFile) {
      return rejectWithValue("Please select a base lease or upload a lease PDF.");
    }

    const fd = new FormData();
    if (baseLeaseId) fd.append("base_lease_id", baseLeaseId);
    if (baseLeaseFile) fd.append("base_lease_file", baseLeaseFile);

    const res = (await subLeaseBaseService.uploadLease(fd)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to upload lease");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid sublease response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to upload lease");
  }
});

export const uploadConsentAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string; consentFile: File; attachmentName: string },
  { rejectValue: string }
>("subLease/uploadConsent", async ({ subleaseId, consentFile, attachmentName }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();
    fd.append("Consent_file", consentFile);
    fd.append("Attachment_name", attachmentName);
    fd.append("sublease_id", subleaseId);

    const res = (await subLeaseBaseService.uploadConsent(fd)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to upload consent");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid consent response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to upload consent");
  }
});



export const uploadReviewAsync = createAsyncThunk<
  SubLeaseEntity,
  { file: File },
  { rejectValue: string }
>("subLease/uploadReview", async ({ file }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();
    fd.append("file", file);

    const res = (await subLeaseBaseService.uploadReview(fd)) as ApiEnvelope<any>;

    // ✅ basic envelope validation
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to upload lease for review");
    }

    // ✅ this endpoint shape
    const subleaseId: string | undefined = res?.data?.sublease_id;
    const payload: any = res?.data?.data;

    if (!subleaseId || !payload) {
      return rejectWithValue("Invalid review response");
    }

    // ✅ normalize server payload into something your mapper understands
    // some mappers rely on _id, some on id — provide both.
    const serverSublease = {
      ...payload,
      _id: payload?._id ?? subleaseId,
      id: payload?.id ?? subleaseId,
    };

    const entity = mapServerToEntity(serverSublease) as any;

    // ✅ guarantee stable id for routing/store
    if (!entity?.id) entity.id = serverSublease._id;

    return entity as SubLeaseEntity;
  } catch (e: any) {
    // ✅ strong error extraction
    const msg =
      e?.response?.data?.message ||
      e?.response?.data?.error ||
      e?.message ||
      "Failed to upload lease for review";

    return rejectWithValue(msg);
  }
});

export const submitSubLeaseAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string; values: any },
  { rejectValue: string }
>("subLease/submit", async ({ subleaseId, values }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();
    fd.append("sublease_id", subleaseId);

    fd.append("Sub_lease_legal_entity", values.subLeaseLegalEntity || "");
    fd.append("Suit", values.suiteUnit || "");
    fd.append("Floor", values.floor || "");
    fd.append("Monthly_rent", values.monthlyRent || "");
    fd.append("Cam", values.camPassThrough || "");
    fd.append("Utilities", values.utilitiesAllocation || "");
    fd.append("Profit_share", values.profitShare || "");
    fd.append("Permitted_use", values.permittedUse || "");

    fd.append("Sub_lease_start", values.subLeaseStart || "");
    fd.append("Sub_lease_end", values.subLeaseEnd || "");

    fd.append("Include_standard", String(!!values.includeStandardInsuranceClause));
    fd.append("Minimum_Liability", values.minimumLiability || "");
    fd.append("Additional_insured_required", String(!!values.additionalInsuredRequired));
    fd.append("Escalation", values.escalation || "");
    fd.append("Square_footage", values.squareFootage || "");

    if (values.floorPlanFile) fd.append("Floor_plan", values.floorPlanFile);

    const miscArr = Array.isArray(values.miscellaneousItems) ? values.miscellaneousItems : [];
    const miscObj = miscArr.reduce((acc: Record<string, string>, row: any) => {
      const k = (row?.item || "").trim();
      const v = (row?.value || "").trim();
      if (k) acc[k] = v;
      return acc;
    }, {});
    fd.append("miscellaneous_items", JSON.stringify(miscObj));

    const tenant = values?.contacts?.tenant || {};
    const landlord = values?.contacts?.landlord || {};
    const subTenant = values?.contacts?.subTenant || {}; // renamed from subLease

    const signers = {
      landlord: {
        Name: landlord.name || "",
        Email: landlord.email || "",
        Contact_number: landlord.phone || "",
      },
      tenant: {
        Name: tenant.name || "",
        Email: tenant.email || "",
        Contact_number: tenant.phone || "",
      },
      subtenant: {
        Name: subTenant.name || "",
        Email: subTenant.email || "",
        Contact_number: subTenant.phone || "",
      },
    };

    fd.append("signers_json", JSON.stringify(signers));

    const res = (await subLeaseBaseService.submit(fd)) as ApiEnvelope<any>;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to submit sublease");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid submit response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to submit sublease");
  }
});

// ✅ UPDATE VARIABLES (PUT update_variable)
export const updateSubLeaseVariablesAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string; values: Record<string, any> },
  { rejectValue: string }
>("subLease/updateVariable", async ({ subleaseId, values }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();
    fd.append("sublease_id", subleaseId);

    Object.entries(values || {}).forEach(([k, v]) => appendFormDataSmart(fd, k, v));

    const res = (await subLeaseBaseService.updateVariable(subleaseId, fd)) as ApiEnvelope<any>;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to update variables");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid update_variable response");
    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to update variables");
  }
});

// ✅ Draft page expects an "upsertSubLeaseThunk({ entity })" sometimes.
// We'll map it to update_variable, but it will NEVER crash your UI if API fails.
export const upsertSubLeaseThunk = createAsyncThunk<
  SubLeaseEntity,
  { entity: SubLeaseEntity },
  { rejectValue: string }
>("subLease/upsertLocalDraft", async ({ entity }, {  }) => {
  try {
    setAuthToken();

    // If no id, just return.
    if (!entity?.id) return entity;

    const fd = new FormData();
    fd.append("sublease_id", entity.id);

    // try to persist draft-related fields (backend may ignore unknown keys)
    appendFormDataSmart(fd, "draftText", entity?.draft?.draftText || "");
    appendFormDataSmart(fd, "variables", entity?.draft?.variables || {});
    appendFormDataSmart(fd, "step", entity?.step || "");
    appendFormDataSmart(fd, "status", entity?.status || "");

    const res = (await subLeaseBaseService.updateVariable(entity.id, fd)) as ApiEnvelope<any>;

    // If backend doesn't support these keys, do not break UI.
    if (!res?.success || res?.status !== 200) return entity;

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return entity;

    return mapServerToEntity(s);
  } catch (e: any) {
    // do NOT reject here (draft page should keep working)
    console.warn("upsertSubLeaseThunk failed, using local entity", e);
    return entity;
  }
});

// ✅ ADD COMMENT (POST comment/:id)
export const addSubLeaseCommentAsync = createAsyncThunk<
  { ok: true },
  { subleaseId: string; text: string },
  { rejectValue: string }
>("subLease/addComment", async ({ subleaseId, text }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();
    fd.append("text", text || "");

    const res = (await subLeaseBaseService.comment(subleaseId, fd)) as ApiEnvelope<any>;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to add comment");
    }

    return { ok: true };
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to add comment");
  }
});

export const downloadSubLeaseAsync = createAsyncThunk<
  string,
  { subleaseId: string; isCertificate: boolean },
  { rejectValue: string }
>("subLease/download", async ({ subleaseId, isCertificate }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await subLeaseBaseService.download(subleaseId, isCertificate)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to download");
    }

    const d = res?.data ?? {};

    const pdfUrl =
      d?.sublease?.template_url ||
      d?.template_url || 
      d?.subleaseId?.template_url || 
      null;

    // helpful debug (optional)
    console.log("downloadSubLeaseAsync data:", d);
    console.log("pdfUrl resolved:", pdfUrl);

    if (!pdfUrl) return rejectWithValue("No PDF URL returned from server");

    return String(pdfUrl);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to download");
  }
});



export const approveSubLeaseAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string },
  { rejectValue: string }
>("subLease/approve", async ({ subleaseId }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await subLeaseBaseService.approveSublease(subleaseId)) as ApiEnvelope<any>;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to approve sublease");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid approve response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to approve sublease");
  }
});

export const finalizeSubLeaseAsync = createAsyncThunk<
  SubLeaseEntity,
  { subleaseId: string },
  { rejectValue: string }
>("subLease/finalize", async ({ subleaseId }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await subLeaseBaseService.finalizeSublease(subleaseId)) as ApiEnvelope<any>;
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to finalize sublease");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid finalize response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to finalize sublease");
  }
});



// ✅ ADD SIGN (POST add_sign/:id) -> returns updated sublease
export const addSubLeaseSignAsync = createAsyncThunk<
  SubLeaseEntity,
  {
    subleaseId: string;
    sign_type: "text" | "image";
    sign_text?: string;
    signature_img?: File;
  },
  { rejectValue: string }
>("subLease/addSign", async ({ subleaseId, sign_type, sign_text, signature_img }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const fd = new FormData();

    // ✅ MUST be "text" or "image"
    fd.append("sign_type", sign_type);

    if (sign_type === "text") {
      fd.append("sign_text", sign_text || "");
    } else {
      // ✅ "image" => requires File in "signature_img"
      if (!signature_img) return rejectWithValue("Please provide a signature image.");
      fd.append("signature_img", signature_img);
    }

    const res = (await subLeaseBaseService.addSign(subleaseId, fd)) as ApiEnvelope<any>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to sign");
    }

    const s = pickSubleaseFromEnvelope(res);
    if (!s?._id) return rejectWithValue("Invalid add_sign response");

    return mapServerToEntity(s);
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to sign");
  }
});


