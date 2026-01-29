/* eslint-disable @typescript-eslint/no-explicit-any */

/* ---------- helpers ---------- */

import { FormValues } from "@/types/loi";

export type MaintKey = keyof typeof EMPTY_MAINT;
export type MaintenanceRowDTO = { landlord?: boolean; tenant?: boolean };
export type MaintenanceDTO = Partial<Record<MaintKey, MaintenanceRowDTO>>;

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

/* eslint-disable @typescript-eslint/no-explicit-any */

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

// ✅ utilities can be: string[] OR { electricity: true, ... }
export const mapUtilitiesToLabels = (input?: any): string[] => {
  // already labels
  if (Array.isArray(input)) return normalizeStringArray(input);

  // flags object
  if (input && typeof input === "object") {
    return Object.entries(input)
      .filter(([, v]) => v === true)
      .map(([k]) => UTIL_LABELS[k] ?? k);
  }

  return [];
};

const CONT_LABELS: Record<string, string> = {
  financingApproval: "Financing Approval",
  environmentalAssessment: "Environmental Assessment",
  zoningCompliance: "Zoning Compliance",
  permitsLicenses: "Permits & Licenses",
  propertyInspection: "Property Inspection",
  insuranceApproval: "Insurance Approval",
};

// ✅ contingencies can be: string[] OR flags object
export const buildContingencies = (input?: any): string[] => {
  // already labels
  if (Array.isArray(input)) return normalizeStringArray(input);

  // flags may exist on input itself or nested at input.contingencies
  const flags = (input?.contingencies && typeof input.contingencies === "object") ? input.contingencies : input;

  if (!flags || typeof flags !== "object") return [];

  return Object.entries(CONT_LABELS)
    .filter(([key]) => flags?.[key] === true)
    .map(([, label]) => label);
};

export const buildMiscList = (v: any): string[] => {
  const list: string[] = [];

  if (v.rightOfFirstRefusal || v.additionalDetails?.rightOfFirstRefusal) {
    list.push("Right of First Refusal");
  }

  if (v.leaseToPurchase || v.additionalDetails?.leaseToPurchase) {
    list.push("Lease to Purchase");
  }

  return list;
};

export const mapMaintenanceToDTO = (m?: MaintenanceDTO): FormValues["maintenance"] => {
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
/* ---------- main mapper ---------- */