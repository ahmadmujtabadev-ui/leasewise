import { createAsyncThunk } from "@reduxjs/toolkit";
import type { SubLeaseEntity } from "@/types/subLease";
import {
  deleteSubLeaseFromStorage,
  loadSubLeaseFromStorage,
  loadSubLeaseIndex,
  saveSubLeaseToStorage,
} from "@/utils/subLeaseStorage";

export const listSubLeasesThunk = createAsyncThunk<SubLeaseEntity[]>(
  "subLease/list",
  async () => {
    const ids = loadSubLeaseIndex();
    const rows: SubLeaseEntity[] = [];
    for (const id of ids) {
      const doc = loadSubLeaseFromStorage(id);
      if (doc) rows.push(doc);
    }
    return rows;
  }
);

export const getSubLeaseThunk = createAsyncThunk<SubLeaseEntity, { id: string }>(
  "subLease/get",
  async ({ id }) => {
    const doc = loadSubLeaseFromStorage(id);
    if (!doc) throw new Error("Sub-lease not found in localStorage.");
    return doc;
  }
);

export const upsertSubLeaseThunk = createAsyncThunk<SubLeaseEntity, { entity: SubLeaseEntity }>(
  "subLease/upsert",
  async ({ entity }) => {
    saveSubLeaseToStorage(entity);
    return entity;
  }
);

export const deleteSubLeaseThunk = createAsyncThunk<string, { id: string }>(
  "subLease/delete",
  async ({ id }) => {
    deleteSubLeaseFromStorage(id);
    return id;
  }
);
