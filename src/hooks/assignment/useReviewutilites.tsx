/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { ClauseStatus } from "@/types/assignments";

/**
 * Extracts assignment data from various API response formats
 */
export const pickAssignment = (details: any) => {
  if (!details) return null;
  const d =
    details?.data ??
    details?.result ??
    details?.assignment ??
    details?.item ??
    details?.payload ??
    details;
  return d?.data ?? d?.assignment ?? d;
};

/**
 * Converts string status to typed ClauseStatus
 */
export const toClauseStatus = (s: any): ClauseStatus => {
  const v = String(s || "").toLowerCase();
  if (v === "approved") return "approved" as ClauseStatus;
  if (v === "rejected") return "rejected" as ClauseStatus;
  if (v === "pending") return "pending" as ClauseStatus;
  return (v || "pending") as ClauseStatus;
};

/**
 * Generates a slug ID from clause title
 */
export const slugId = (title: string): string =>
  String(title || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `clause-${Math.random().toString(16).slice(2)}`;

/**
 * Sets a value in an object by path (immutably)
 */
export const setByPath = (obj: any, path: string, value: any) => {
  const keys = path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);

  const cloned = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  let cur: any = cloned;

  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const nextK = keys[i + 1];
    const nextIsIndex = /^\d+$/.test(nextK);

    if (cur[k] == null) {
      cur[k] = nextIsIndex ? [] : {};
    } else {
      cur[k] = Array.isArray(cur[k]) ? [...cur[k]] : { ...cur[k] };
    }
    cur = cur[k];
  }

  cur[keys[keys.length - 1]] = value;
  return cloned;
};

/**
 * Normalizes API clauses to internal format
 */
export const normalizeApiClauses = (clausesRaw: any) => {
  if (!clausesRaw || typeof clausesRaw !== "object") return [];

  return Object.entries(clausesRaw).map(([title, val]: any) => {
    const id = slugId(title);
    const current = val?.current_version ?? "";
    const original = val?.clause_details ?? val?.original ?? current;

    return {
      id,
      title,
      text: current,
      original,
      status: toClauseStatus(val?.status),
    };
  });
};

/**
 * Custom hook for review utilities
 */
export const useReviewUtilities = (rawDetails: any) => {
  // ---- Process assignment data ----
  const assignment = useMemo(() => pickAssignment(rawDetails), [rawDetails]);

  // ---- Normalize clauses ----
  const normalizedClauses = useMemo(() => {
    if (!assignment) return [];

    const clausesRaw =
      assignment?.clauses ??
      assignment?.form?.clauses ??
      assignment?.template_data?.clauses ??
      assignment?.data?.clauses ??
      null;

    return normalizeApiClauses(clausesRaw);
  }, [assignment]);

  return {
    assignment,
    normalizedClauses,
    pickAssignment,
    toClauseStatus,
    slugId,
    setByPath,
    normalizeApiClauses,
  };
};