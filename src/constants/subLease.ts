import type { SubLeaseStatus } from "@/types/subLease";

export const SUBLEASE_STATUSES: Array<SubLeaseStatus> = [
  "Draft",
  "In Review",
  "Waiting on landlord",
  "Waiting on counterparty",
  "Ready for signature",
  "Sent for signature",
  "Executed",
  "Declined / Voided",
];

export const SUBLEASE_STORAGE_PREFIX = "aiFair:subLease";
export const SUBLEASE_INDEX_KEY = `${SUBLEASE_STORAGE_PREFIX}:index`;
export const SUBLEASE_SCHEMA_VERSION = 1;
