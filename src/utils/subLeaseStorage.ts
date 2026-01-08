import { SUBLEASE_INDEX_KEY, SUBLEASE_SCHEMA_VERSION, SUBLEASE_STORAGE_PREFIX } from "@/constants/subLease";
import type { SubLeaseEntity } from "@/types/subLease";

type StoredDoc = { v: number; data: SubLeaseEntity };

const canUseStorage = () => typeof window !== "undefined" && !!window.localStorage;

const safeParse = <T,>(raw: string | null): T | null => {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const subLeaseKey = (id: string) => `${SUBLEASE_STORAGE_PREFIX}:${id}`;

export const loadSubLeaseFromStorage = (id: string): SubLeaseEntity | null => {
  if (!canUseStorage()) return null;
  const doc = safeParse<StoredDoc>(localStorage.getItem(subLeaseKey(id)));
  if (!doc?.data) return null;

  // simple version gate (later you can migrate)
  if (doc.v !== SUBLEASE_SCHEMA_VERSION) return doc.data;
  return doc.data;
};

export const saveSubLeaseToStorage = (entity: SubLeaseEntity) => {
  if (!canUseStorage()) return;

  const doc: StoredDoc = { v: SUBLEASE_SCHEMA_VERSION, data: entity };
  localStorage.setItem(subLeaseKey(entity.id), JSON.stringify(doc));

  // maintain index
  const index = loadSubLeaseIndex();
  if (!index.includes(entity.id)) {
    index.unshift(entity.id);
    localStorage.setItem(SUBLEASE_INDEX_KEY, JSON.stringify(index));
  }
};

export const loadSubLeaseIndex = (): string[] => {
  if (!canUseStorage()) return [];
  return safeParse<string[]>(localStorage.getItem(SUBLEASE_INDEX_KEY)) ?? [];
};

export const deleteSubLeaseFromStorage = (id: string) => {
  if (!canUseStorage()) return;
  localStorage.removeItem(subLeaseKey(id));
  const index = loadSubLeaseIndex().filter((x) => x !== id);
  localStorage.setItem(SUBLEASE_INDEX_KEY, JSON.stringify(index));
};
