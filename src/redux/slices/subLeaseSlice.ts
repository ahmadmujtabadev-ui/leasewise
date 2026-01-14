/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SubLeaseEntity, SubLeaseStatus, SubLeaseStep } from "@/types/subLease";

// ✅ Import as namespace to prevent "pending of undefined" crashes
import * as subLeaseThunks from "@/services/subLease/asyncThunk";

type State = {
  isLoading: boolean;
  error?: string;

  entities: Record<string, SubLeaseEntity>;
  ids: string[];
  count: number;
};

const nowISO = () => new Date().toISOString();

const initialState: State = {
  isLoading: false,
  entities: {},
  ids: [],
  count: 0,
  error: undefined,
};

const upsertOne = (state: State, entity: SubLeaseEntity) => {
  if (!entity?.id) return;

  state.entities[entity.id] = entity;

  // newest first
  const idx = state.ids.indexOf(entity.id);
  if (idx !== -1) state.ids.splice(idx, 1);
  state.ids.unshift(entity.id);
};

const setPending = (s: State) => {
  s.isLoading = true;
  s.error = undefined;
};

const setRejected = (s: State, a: any) => {
  s.isLoading = false;
  s.error = (a.payload as string) || a.error?.message || "Failed";
};

export const subLeaseSlice = createSlice({
  name: "subLease",
  initialState,
  reducers: {
    patchSubLease(state, action: PayloadAction<{ id: string; patch: Partial<SubLeaseEntity> }>) {
      const { id, patch } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;

      state.entities[id] = { ...cur, ...patch, updatedAt: nowISO() };

      const idx = state.ids.indexOf(id);
      if (idx !== -1) state.ids.splice(idx, 1);
      state.ids.unshift(id);
    },

    setStep(state, action: PayloadAction<{ id: string; step: SubLeaseStep }>) {
      const { id, step } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;

      cur.step = step;
      cur.updatedAt = nowISO();

      const idx = state.ids.indexOf(id);
      if (idx !== -1) state.ids.splice(idx, 1);
      state.ids.unshift(id);
    },

    setStatus(state, action: PayloadAction<{ id: string; status: SubLeaseStatus }>) {
      const { id, status } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;

      cur.status = status;
      cur.updatedAt = nowISO();

      const idx = state.ids.indexOf(id);
      if (idx !== -1) state.ids.splice(idx, 1);
      state.ids.unshift(id);
    },

    // ✅ Fix for your runtime appendAudit issue
    appendAudit(
      state,
      action: PayloadAction<{ id: string; message: string; at?: string; meta?: Record<string, any> }>
    ) {
      const { id, message, at, meta } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;

      const entry = {
        id: `${Date.now()}`,
        at: at || nowISO(),
        message,
        ...(meta || {}),
      };

      (cur as any).executed = (cur as any).executed || {};
      (cur as any).executed.auditTrail = (cur as any).executed.auditTrail || [];
      (cur as any).executed.auditTrail.unshift(entry);

      cur.updatedAt = nowISO();

      const idx = state.ids.indexOf(id);
      if (idx !== -1) state.ids.splice(idx, 1);
      state.ids.unshift(id);
    },

    clearError(state) {
      state.error = undefined;
    },

    resetSubLeaseState() {
      return initialState;
    },
  },

  extraReducers: (builder) => {
    const seen = new Set<string>();

    // ✅ changed typing of onFulfilled so we can read action.meta.arg
    const addAsyncCases = <T>(thunk: any, onFulfilled: (state: State, action: any) => void) => {
      if (!thunk?.pending || !thunk?.fulfilled || !thunk?.rejected) return;

      const key = thunk.pending.type; // e.g. "subLease/approve/pending"
      if (seen.has(key)) return;
      seen.add(key);

      builder
        .addCase(thunk.pending, (s) => setPending(s))
        .addCase(thunk.fulfilled, (s: any, a: any) => onFulfilled(s, a))
        .addCase(thunk.rejected, (s, a) => setRejected(s, a));
    };

    // GET ALL
    addAsyncCases<{ subleases: SubLeaseEntity[]; count: number }>(
      (subLeaseThunks as any).getAllSubLeasesAsync,
      (s, a) => {
        s.isLoading = false;
        s.error = undefined;
        s.entities = {};
        s.ids = [];
        s.count = a.payload.count;
        a.payload.subleases.forEach((x: SubLeaseEntity) => upsertOne(s, x));
      }
    );

    // GET ONE
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).getSubLeaseApiAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // UPLOAD LEASE
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).uploadLeaseAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // UPLOAD CONSENT
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).uploadConsentAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // SUBMIT
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).submitSubLeaseAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // UPDATE VARIABLES
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).updateSubLeaseVariablesAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // ADD COMMENT
    addAsyncCases<{ ok: true }>((subLeaseThunks as any).addSubLeaseCommentAsync, (s) => {
      s.isLoading = false;
      s.error = undefined;
    });

    // ADD SIGN
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).addSubLeaseSignAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // ✅ DELETE (remove from store)
    addAsyncCases<{ id: string }>((subLeaseThunks as any).deleteSubLeaseAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;

      const id = a.payload?.id;
      if (!id) return;

      delete s.entities[id];
      s.ids = s.ids.filter((x) => x !== id);
      s.count = Math.max(0, (s.count || 0) - 1);
    });

    /**
     * ✅ DOWNLOAD
     * - thunk payload: string (pdf url)
     * - we use action.meta.arg to get { subleaseId, isCertificate }
     * - store URL on the entity so it persists in redux
     *
     * You are saving in component as: patch: { templateUrl: url }
     * so we also store that same key here.
     */
addAsyncCases<string>((subLeaseThunks as any).downloadSubLeaseAsync, (s, a) => {
  s.isLoading = false;
  s.error = undefined;

  const url = a?.payload;
  const arg = a?.meta?.arg as { subleaseId?: string; isCertificate?: boolean } | undefined;

  const subleaseId = arg?.subleaseId;
  const isCertificate = !!arg?.isCertificate;

  if (!subleaseId || !url) return;

  // ✅ ensure entity exists
  const cur = (s.entities[subleaseId] ||= { id: subleaseId } as any);

  if (isCertificate) {
    (cur as any).certificate_url = String(url);
    (cur as any).certificateUrl = String(url);
  } else {
    // ✅ store both keys so UI can use either snake_case or camelCase
    (cur as any).template_url = String(url);
    (cur as any).templateUrl = String(url);
  }

  cur.updatedAt = nowISO();

  const idx = s.ids.indexOf(subleaseId);
  if (idx !== -1) s.ids.splice(idx, 1);
  s.ids.unshift(subleaseId);
});

    // APPROVE (updates entity) ✅ only once
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).approveSubLeaseAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });

    // FINALIZE (updates entity)
    addAsyncCases<SubLeaseEntity>((subLeaseThunks as any).finalizeSubLeaseAsync, (s, a) => {
      s.isLoading = false;
      s.error = undefined;
      upsertOne(s, a.payload);
    });
  },
});

export const { patchSubLease, setStep, setStatus, appendAudit, clearError, resetSubLeaseState } =
  subLeaseSlice.actions;

export default subLeaseSlice.reducer;
