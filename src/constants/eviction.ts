/* eslint-disable @typescript-eslint/no-explicit-any */

import { DeliveryMethod } from "@/services/evicton/endpoints";
import { EvictionIdSource, EvictionRecord, Step2FormValues } from "@/types/home";

export const FILTER_ALL = "All";

export const STATUS_OPTIONS = [
  FILTER_ALL,
  "Eligibility",
  "Vacate",
  "Timer",
  "Petition",
  "Service",
  "Hearing-Judgment",
  "Post-Judgment",
];

export const ALLOWED_FILE_TYPES = ".pdf,.doc,.docx,.jpg,.png";

export const defaultValues: Step2FormValues = {
  landlord_name: "",
  tenant_name: "",
  landlord_email: "",
  tenant_email: "",
  property_address: "",
  service_address: "",
  delivery_method: [],
  // (File | string)[] — strings = existing S3 URLs, Files = new uploads
  certified_mail_proofs: [],
  in_person_delivery_proofs: [],
  posting_on_door_proofs: [],
  rent_a_mailbox: false,
  days: 3,
  court_venue: "",
  court_govt_fee: 0,
  court_tel_no: "",
  verify_tel_court_number: false,
  verify_court_vanue: false,
  date: "",
  proof_of_service: null,        // string URL | File | null
  eviction_citation_proof: null, // string URL | File | null
  paid: false,
};

export function getParam(v: unknown): string {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
}

export function getEvictionId(eviction: EvictionIdSource | null | undefined): string {
  return eviction?.eviction_id || eviction?._id || eviction?.id || "";
}

export function getPayloadEvictionIdSafe(payload: unknown): string {
  const p = payload as
    | { eviction_id?: string; _id?: string; id?: string; eviction?: { eviction_id?: string; _id?: string; id?: string } }
    | null
    | undefined;
  return (
    p?.eviction_id || p?._id || p?.id ||
    p?.eviction?.eviction_id || p?.eviction?._id || p?.eviction?.id || ""
  );
}

export function normalizeDeliveryMethods(raw: unknown): DeliveryMethod[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean) as DeliveryMethod[];
  if (typeof raw === "string") {
    if (raw.includes(",")) return raw.split(",").map((s) => s.trim()).filter(Boolean) as DeliveryMethod[];
    return [raw as DeliveryMethod];
  }
  return [];
}

/**
 * Converts { filename: url } record → string[] of URL values.
 * Stored in Formik so the thunk can send them back to the backend (to preserve existing files).
 * Also used by DeliveryMethodGroup to display "✓ Uploaded" rows.
 */
function urlRecordToArray(record: Record<string, string> | null | undefined): string[] {
  if (!record || typeof record !== "object") return [];
  return Object.values(record).filter(Boolean);
}

export function pickEvictionBase(currentEviction: unknown): EvictionRecord | null {
  const ce = currentEviction as any;
  return (ce?.evictions || ce?.eviction || ce) ?? null;
}

export function toDateInput(value: unknown): string {
  if (!value) return "";
  const s = String(value);
  return s.length >= 10 ? s.slice(0, 10) : "";
}

export function buildPrefilledValues(base: EvictionRecord): Step2FormValues {
  return {
    ...defaultValues,

    // ── names / emails ────────────────────────────────────────────────────────
    landlord_name: base.landlord_name || base.leaseData?.landlord_name || "",
    tenant_name: base.tenant_name || base.leaseData?.tenant_name || "",
    landlord_email: base.landlord_email || base.leaseData?.landlord_email || "",
    tenant_email: base.tenant_email || base.leaseData?.tenant_email || "",

    // ── addresses ─────────────────────────────────────────────────────────────
    property_address: base.property_address || base.leaseData?.property_address || "",
    service_address: base.service_address || "",

    // ── delivery ──────────────────────────────────────────────────────────────
    delivery_method: normalizeDeliveryMethods(base.delivery_method),

    // Pre-populate with existing S3 URL strings.
    // - UI (DeliveryMethodGroup) renders them as green "✓ Uploaded" rows
    // - Thunk sends them back so backend preserves existing files
    // - New File uploads are appended on top by the uploader
    certified_mail_proofs: urlRecordToArray((base as any).certified_mail_proofs),
    in_person_delivery_proofs: urlRecordToArray((base as any).in_person_delivery_proofs),
    posting_on_door_proofs: urlRecordToArray((base as any).posting_on_door_proofs),

    // ── single-file proofs ────────────────────────────────────────────────────
    proof_of_service: (base as any).proof_of_service ?? null,
    eviction_citation_proof: (base as any).eviction_citation_proof ?? null,

    // ── court ─────────────────────────────────────────────────────────────────
    court_venue: base.court_venue || "",
    court_tel_no: base.court_tel_no || "",
    court_govt_fee: base.court_govt_fee,
    paid: base.paid,

    // ── misc ──────────────────────────────────────────────────────────────────
    rent_a_mailbox: typeof base.rent_a_mailbox === "boolean" ? base.rent_a_mailbox : false,
    days: Number.isFinite(Number((base as any)?.days)) ? Number((base as any).days) : 3,
    verify_tel_court_number: typeof base.verify_tel_court_number === "boolean" ? base.verify_tel_court_number : false,
    verify_court_vanue: typeof base.verify_court_vanue === "boolean" ? base.verify_court_vanue : false,
    date: toDateInput((base as any)?.even_date),
  };
}