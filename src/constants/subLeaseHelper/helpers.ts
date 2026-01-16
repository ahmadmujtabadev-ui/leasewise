/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SubLeaseEntity } from "@/types/subLease";
import type { Chip } from "./constants";

export function toStringVars(vars: Record<string, any> | undefined) {
  return Object.fromEntries(Object.entries(vars || {}).map(([k, v]) => [k, String(v ?? "")]));
}

export function fromStringVars(vars: Record<string, string>) {
  return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v]));
}

export function buildChips(entity?: SubLeaseEntity): Chip[] {
  const keys = [
    "SUBTENANTLEGALNAME",
    "PREMISESSUITE",
    "CAMSHARE",
    "PREMISESAREA",
    "SUBLEASETERM",
    "SUBRENT",
    "INSURANCEMINIMUM",
  ];

  const vars = entity?.draft?.variables || {};

  return keys
    .map((k) => {
      if (k === "SUBLEASETERM") {
        const start = entity?.details?.subLeaseStart;
        const end = entity?.details?.subLeaseEnd;
        return { k, v: start && end ? `${start} → ${end}` : "—" };
      }
      const v = vars[k];
      return { k, v: v === undefined || v === null ? "" : String(v) };
    })
    .filter((x) => x.v !== "");
}
