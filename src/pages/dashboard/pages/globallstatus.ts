 import { norm } from "@/utils/uiText";

export type StatusPillResult = {
  label: string;
  className: string;
};

const base =
  "inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full ring-1 ring-inset";

const titleCase = (raw?: string) => {
  const s = (raw ?? "").trim();
  if (!s) return "—";
  return s
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
};

// ✅ Single source of truth for ALL statuses (LOI + Lease + anything)
export function getStatusPill(value?: string): StatusPillResult {
  const raw = value ?? "";
  const s = norm(raw);

  // map both "submitted" and "pending" etc in one place
  if (!s) {
    return { label: "—", className: `${base} bg-gray-50 text-gray-700 ring-gray-200` };
  }

  // ✅ Submitted (Lease)
  if (s === "submitted") {
    return { label: titleCase(raw), className: `${base} bg-blue-50 text-blue-700 ring-blue-200` };
  }

  // ✅ Signature / Signing (Lease)
  if (s.includes("signature") || s.includes("sign")) {
    return { label: titleCase(raw), className: `${base} bg-purple-50 text-purple-700 ring-purple-200` };
  }

  // ✅ Draft
  if (s.includes("draft")) {
    return { label: titleCase(raw), className: `${base} bg-gray-50 text-gray-700 ring-gray-200` };
  }

  // ✅ Review
  if (s.includes("review")) {
    return { label: titleCase(raw), className: `${base} bg-violet-50 text-violet-700 ring-violet-200` };
  }

  // ✅ Pending (LOI)
  if (s === "pending") {
    return { label: titleCase(raw), className: `${base} bg-amber-50 text-amber-700 ring-amber-200` };
  }

  // ✅ In progress
  if (s === "in progress") {
    return { label: titleCase(raw), className: `${base} bg-indigo-50 text-indigo-700 ring-indigo-200` };
  }

  // ✅ Approved / Active / Available (green-ish)
  if (s === "approved" || s === "active" || s === "available") {
    return { label: titleCase(raw), className: `${base} bg-emerald-50 text-emerald-700 ring-emerald-200` };
  }

  // ✅ Sent
  if (s === "sent") {
    return { label: titleCase(raw), className: `${base} bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200` };
  }

  // ✅ Terminated / Rejected (red)
  if (s.includes("terminated") || s.includes("rejected")) {
    return { label: titleCase(raw), className: `${base} bg-rose-50 text-rose-700 ring-rose-200` };
  }

  // fallback
  return { label: titleCase(raw), className: `${base} bg-slate-50 text-slate-700 ring-slate-200` };
}