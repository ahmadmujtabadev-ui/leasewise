/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { SubLeaseEntity, SubLeaseStatus, SubLeaseStep } from "@/types/subLease";
import {
  getSubLeaseThunk,
  listSubLeasesThunk,
  upsertSubLeaseThunk,
  deleteSubLeaseThunk,
} from "@/services/subLease/asyncThunk";

type State = {
  isLoading: boolean;
  error?: string;

  entities: Record<string, SubLeaseEntity>;
  ids: string[];
};

const nowISO = () => new Date().toISOString();

const makeEmpty = (): any => {
  const id = nanoid();
  const createdAt = nowISO();

  return {
    id,
    title: "New Sub-lease",
    status: "Draft",
    step: "details",
    createdAt,
    updatedAt: createdAt,
    details: {
      baseLeaseId: "",
      landlordConsentRequired: true,
      subLeaseLegalEntity: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      suiteUnit: "",
      floor: "",
      squareFootage: "",
      subLeaseStart: "",
      subLeaseEnd: "",
      monthlyRent: "",
      securityDeposit: "",
      escalation: "",
      utilitiesAllocation: "",
      permittedUse: "",
      includeStandardInsuranceClause: true,
      additionalInsuredRequired: true,
    },
    draft: {
      templateVersion: 1,
      draftText: "",
      variables: {},
    },
    signature: {
      signers: [],
      remindersEnabled: true,
      reminderEveryDays: 3,
      envelopeStatus: "Not sent",
    },
    executed: {
      auditTrail: [],
    },
  };
};

const initialState: State = {
  isLoading: false,
  entities: {},
  ids: [],
};

const upsertOne = (state: State, entity: SubLeaseEntity) => {
  state.entities[entity.id] = entity;
  if (!state.ids.includes(entity.id)) state.ids.unshift(entity.id);
};

export const subLeaseSlice = createSlice({
  name: "subLease",
  initialState,
  reducers: {
    createLocalSubLease(state) {
      const entity = makeEmpty();
      upsertOne(state, entity);
    },

    patchSubLease(
      state,
      action: PayloadAction<{
        id: string;
        patch: Partial<SubLeaseEntity>;
      }>
    ) {
      const { id, patch } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;
      state.entities[id] = { ...cur, ...patch, updatedAt: nowISO() };
    },

    setStep(state, action: PayloadAction<{ id: string; step: SubLeaseStep }>) {
      const { id, step } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;
      cur.step = step;
      cur.updatedAt = nowISO();
    },

    setStatus(state, action: PayloadAction<{ id: string; status: SubLeaseStatus }>) {
      const { id, status } = action.payload;
      const cur = state.entities[id];
      if (!cur) return;
      cur.status = status;
      cur.updatedAt = nowISO();
    },

    appendAudit(state, action: PayloadAction<{ id: string; message: string }>) {
      const cur = state.entities[action.payload.id];
      if (!cur) return;
      cur.executed.auditTrail.unshift({ at: nowISO(), message: action.payload.message });
      cur.updatedAt = nowISO();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(listSubLeasesThunk.pending, (s) => {
        s.isLoading = true;
        s.error = undefined;
      })
      .addCase(listSubLeasesThunk.fulfilled, (s, a) => {
        s.isLoading = false;
        s.entities = {};
        s.ids = [];
        a.payload.forEach((x) => upsertOne(s, x));
      })
      .addCase(listSubLeasesThunk.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.error.message;
      })

      .addCase(getSubLeaseThunk.pending, (s) => {
        s.isLoading = true;
        s.error = undefined;
      })
      .addCase(getSubLeaseThunk.fulfilled, (s, a) => {
        s.isLoading = false;
        upsertOne(s, a.payload);
      })
      .addCase(getSubLeaseThunk.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.error.message;
      })

      .addCase(upsertSubLeaseThunk.pending, (s) => {
        s.isLoading = true;
        s.error = undefined;
      })
      .addCase(upsertSubLeaseThunk.fulfilled, (s, a) => {
        s.isLoading = false;
        upsertOne(s, a.payload);
      })
      .addCase(upsertSubLeaseThunk.rejected, (s, a) => {
        s.isLoading = false;
        s.error = a.error.message;
      })

      .addCase(deleteSubLeaseThunk.fulfilled, (s, a) => {
        const id = a.payload;
        delete s.entities[id];
        s.ids = s.ids.filter((x) => x !== id);
      });
  },
});

export const { createLocalSubLease, patchSubLease, setStep, setStatus, appendAudit } =
  subLeaseSlice.actions;

export default subLeaseSlice.reducer;
