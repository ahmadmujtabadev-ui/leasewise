/* eslint-disable @typescript-eslint/no-explicit-any */

export type SubLeaseUIStatus = "Details" | "Draft" | "Signature" | "Execute";
export type SubLeaseUIStep = "details" | "draft" | "signature" | "executed";

const norm = (v: any) => String(v ?? "").trim().toLowerCase();

export const normalizeSubLeaseStatus = (rawStatus?: any, rawStep?: any): SubLeaseUIStatus => {
  const s = norm(rawStatus);
  const step = norm(rawStep);

  if (s === "execute" || s === "executed" || step === "execute" || step === "executed") return "Execute";

  if (
    s === "signature" ||
    step === "signature" ||
    s.includes("signature") ||
    s.includes("sent for signature") ||
    s.includes("ready for signature")
  ) {
    return "Signature";
  }

  if (s === "draft" || step === "draft" || s.includes("draft") || s.includes("review")) return "Draft";

  return "Details";
};

export const statusToStep = (status: SubLeaseUIStatus): SubLeaseUIStep => {
  switch (status) {
    case "Details":
      return "details";
    case "Draft":
      return "draft";
    case "Signature":
      return "signature";
    case "Execute":
      return "executed";
  }
};
