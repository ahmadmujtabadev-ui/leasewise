/* eslint-disable @typescript-eslint/no-explicit-any */

import { FormValues } from "@/types/loi";
import { ClausesBlock, RiskLevel, ShapedClause, ShapedLoi } from "@/types/loi";

export type MaintKey = keyof typeof EMPTY_MAINT;
export type MaintenanceRowDTO = { landlord?: boolean; tenant?: boolean };
export type MaintenanceDTO = Partial<Record<MaintKey, MaintenanceRowDTO>>;

const CONT_LABELS: Record<string, string> = {
  financingApproval: "Financing Approval",
  environmentalAssessment: "Environmental Assessment",
  zoningCompliance: "Zoning Compliance",
  permitsLicenses: "Permits & Licenses",
  propertyInspection: "Property Inspection",
  insuranceApproval: "Insurance Approval",
};

function entryToShapedClause(
  id: string | number,
  name: string,
  entry: any
): ShapedClause {
  return {
    id,
    name,
    status: entry?.status || "Pending",
    risk: entry?.risk || "—",
    aiSuggestion: entry?.ai_suggested_clause_details || "",
    currentVersion: entry?.current_version || entry?.clause_details || "",
    commentsUnresolved: Array.isArray(entry?.comment) ? entry.comment.length : 0,
    confidencePct:
      typeof entry?.ai_confidence_score === "number"
        ? Math.round(entry.ai_confidence_score * 100)
        : null,
  };
}

export const nonEmpty = (s?: string | null) =>
  s && String(s).trim() !== "" ? String(s).trim() : undefined;

export const EMPTY_MAINT = {
  structural: { landlord: false, tenant: false },
  nonStructural: { landlord: false, tenant: false },
  hvac: { landlord: false, tenant: false },
  plumbing: { landlord: false, tenant: false },
  electrical: { landlord: false, tenant: false },
  commonAreas: { landlord: false, tenant: false },
  utilities: { landlord: false, tenant: false },
  specialEquipment: { landlord: false, tenant: false },
} as const;

export const UTIL_LABELS: Record<string, string> = {
  electricity: "Electricity",
  waterSewer: "Water/Sewer",
  naturalGas: "Natural Gas",
  internetCable: "Internet/Cable",
  hvac: "HVAC",
  securitySystem: "Security System",
  other: "Other",
};

const normalizeStringArray = (input: any): string[] => {
  if (!Array.isArray(input)) return [];
  return input
    .map((x) => String(x ?? "").trim())
    .filter(Boolean);
};

export const mapUtilitiesToLabels = (input?: any): string[] => {
  if (Array.isArray(input)) return normalizeStringArray(input);
  if (input && typeof input === "object") {
    return Object.entries(input)
      .filter(([, v]) => v === true)
      .map(([k]) => UTIL_LABELS[k] ?? k);
  }
  return [];
};

export const buildContingencies = (input?: any): string[] => {
  if (Array.isArray(input)) return normalizeStringArray(input);
  const flags = (input?.contingencies && typeof input.contingencies === "object") ? input.contingencies : input;
  if (!flags || typeof flags !== "object") return [];
  return Object.entries(CONT_LABELS)
    .filter(([key]) => flags?.[key] === true)
    .map(([, label]) => label);
};

export const buildMiscList = (v: any): string[] => {
  const list: string[] = [];
  const existingMisc: string[] = Array.isArray(v?.additionalDetails?.Miscellaneous_items)
    ? v.additionalDetails.Miscellaneous_items
    : [];

  if (
    v.rightOfFirstRefusal ||
    v.additionalDetails?.rightOfFirstRefusal ||
    existingMisc.includes("Right of First Refusal")
  ) {
    list.push("Right of First Refusal");
  }
  if (
    v.leaseToPurchase ||
    v.additionalDetails?.leaseToPurchase ||
    existingMisc.includes("Lease to Purchase")
  ) {
    list.push("Lease to Purchase");
  }
  return list;
};

export const mapMaintenanceToDTO = (m?: MaintenanceDTO): FormValues["maintenance"] => {
  console.log("Mapping maintenance data to DTO...", { m });
  const src: MaintenanceDTO = m ?? {};
  const result = (Object.keys(EMPTY_MAINT) as MaintKey[]).reduce((acc, k) => {
    const v = src[k] ?? {};
    acc[k] = {
      landlord: Boolean(v.landlord),
      tenant: Boolean(v.tenant),
    };
    return acc;
  }, {} as Record<MaintKey, { landlord: boolean; tenant: boolean }>);
  return result;
};

export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

export type UiStatus =
  | "AI Suggested"
  | "Edited"
  | "Approved"
  | "Needs Review"
  | "Pending"
  | "Suggested";

export const toUiStatus = (raw?: string): UiStatus => {
  const s = (raw ?? "").toLowerCase().replace(/[_-]/g, " ").replace(/\s+/g, " ").trim();
  switch (s) {
    case "ai suggested": return "AI Suggested";
    case "edited":
    case "manual":
    case "manual edit": return "Edited";
    case "approved":
    case "accepted": return "Approved";
    case "needs review":
    case "in review":
    case "rejected": return "Needs Review";
    case "suggested":
    case "suggestion": return "Suggested";
    default: return "Pending";
  }
};

export const toRisk = (raw?: string): RiskLevel => {
  const s = (raw ?? "").trim().toLowerCase();
  if (s === "low") return "Low";
  if (s === "medium" || s === "med") return "Medium";
  if (s === "high") return "High";
  return "Medium";
};

export function normalizeLoiResponse(response: unknown): any {
  const maybe = isRecord(response) ? (response as { data?: any }) : undefined;
  const normalized = maybe?.data ?? response;
  if (!isRecord(normalized)) throw new Error("Malformed LOI data from server");
  return normalized;
}

export function shapeClauses(block?: ClausesBlock) {
  const history = block?.history;
  if (!history) return undefined;
  const list: ShapedClause[] = Object.entries(history).map(([key, v], idx) =>
    entryToShapedClause(idx, key, v)
  );
  return { list, map: history as Record<string, any> };
}

export function shapeExhibitClauses(exhibits: any[] | undefined) {
  const list: ShapedClause[] = [];
  const map: Record<string, any> = {};
  if (!Array.isArray(exhibits) || !exhibits.length) return { list, map };

  exhibits.forEach((exRaw: any, exIdx: number) => {
    const ex = exRaw as any;
    const exKey = String(ex?.exhibit_key ?? `EX-${exIdx}`);
    const exTitle = String(ex?.title ?? "Untitled Exhibit");
    const historyObj =
      ex?.history && typeof ex.history === "object" ? ex.history : null;

    const keys = historyObj ? Object.keys(historyObj) : [];
    const orderedKeys = historyObj
      ? [...keys.filter((k) => k === "Content"), ...keys.filter((k) => k !== "Content")]
      : ["Content"];

    orderedKeys.forEach((historyKey, idx) => {
      const entry =
        historyObj?.[historyKey] ??
        (historyKey === "Content"
          ? {
            status: "pending",
            clause_details: ex?.content ?? "",
            current_version: ex?.content ?? "",
            ai_confidence_score: 0,
            risk: "Low",
            comment: [],
          }
          : {});

      const clauseKey =
        historyKey === "Content"
          ? `EXHIBIT ${exKey} • ${exTitle}`
          : `EXHIBIT ${exKey} • ${exTitle} • ${historyKey}`;

      list.push(entryToShapedClause(`${exKey}:${historyKey || idx}`, clauseKey, entry));
      map[clauseKey] = entry;
    });
  });

  return { list, map };
}

export function shapeLOI(raw: unknown): ShapedLoi | null {
  if (!raw) return null;
  const container = isRecord(raw) && "data" in raw ? (raw as { data: unknown }).data : raw;
  if (!isRecord(container)) return null;
  const data = container as any;

  const clausesBlock: ClausesBlock | undefined = data?.Clauses ?? data?.clauses;
  const shaped = shapeClauses(clausesBlock);
  const exhibitShaped = shapeExhibitClauses(data?.ADMIN_MISC?.exhibits);

  const address = [
    data?.property_address_S1,
    data?.property_address_S2,
    data?.property_city,
    data?.property_state,
    data?.property_zip,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    id: String(data?.id ?? data?._id ?? ""),
    title: String(data?.title ?? "Untitled LOI"),
    address,
    status: String(data?.submit_status ?? data?.status ?? "—"),
    addFileNumber: data?.addFileNumber,
    created: data?.created_at ?? null,
    updated: data?.updated_at ?? null,
    url: data?.url,

    shapedClauses: [...(shaped?.list ?? []), ...(exhibitShaped.list ?? [])],
    rawClausesMap: { ...(shaped?.map ?? {}), ...(exhibitShaped.map ?? {}) },
    clauseDocId: data?.Clauses_id || data?.Clauses?._id || data?.clauses?._id,

    property_address_S1: data.property_address_S1,
    property_address_S2: data.property_address_S2,
    property_city: data.property_city,
    property_state: data.property_state,
    property_zip: data.property_zip,
    partyInfo: data.partyInfo,
    leaseTerms: data.leaseTerms,
    propertyDetails: data.propertyDetails,
    additionalDetails: data.additionalDetails,
  };
}

export function parseClauseMeta(clauseName: string): any {
  if (!clauseName.startsWith("EXHIBIT")) return {};

  const parts = clauseName.split("•").map((p) => p.trim());
  // parts[0] = "EXHIBIT B"
  // parts[1] = "Work Letter"       → section
  // parts[2] = "15. Sprinkler:"    → actual clause_key (may be undefined for Content-only exhibits)
  return {
    type: "Exhibits",
    section: parts[1] ?? undefined,
    clause_key_override: parts[2] ?? undefined, // undefined if it's a top-level exhibit (no sub-key)
  };
}