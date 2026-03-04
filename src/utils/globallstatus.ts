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

export function getStatusPill(value?: string): StatusPillResult {
  const raw = value ?? "";
  const s = norm(raw);

  if (!s) {
    return { label: "—", className: `${base} bg-gray-50 text-gray-700 ring-gray-200` };
  }

  // ── Eviction-specific ──────────────────────────────────────────────────────

  // Eligibility — blue (informational / first step)
  if (s.includes("eligibility")) {
    return { label: titleCase(raw), className: `${base} bg-blue-50 text-blue-700 ring-blue-200` };
  }

  // Vacate — amber (warning / action required)
  if (s.includes("vacate")) {
    return { label: titleCase(raw), className: `${base} bg-amber-50 text-amber-700 ring-amber-200` };
  }

  // Petition — red (escalated)
  if (s.includes("petition")) {
    return { label: titleCase(raw), className: `${base} bg-red-50 text-red-700 ring-red-200` };
  }

  // Writ — orange (enforcement)
  if (s.includes("writ")) {
    return { label: titleCase(raw), className: `${base} bg-orange-50 text-orange-700 ring-orange-200` };
  }

  // Judgment — purple (court ruling)
  if (s.includes("judgment") || s.includes("judgement")) {
    return { label: titleCase(raw), className: `${base} bg-purple-50 text-purple-700 ring-purple-200` };
  }

  // Hearing — indigo (scheduled event)
  if (s.includes("hearing")) {
    return { label: titleCase(raw), className: `${base} bg-indigo-50 text-indigo-700 ring-indigo-200` };
  }

  // Notice — cyan (legal notice sent)
  if (s.includes("notice")) {
    return { label: titleCase(raw), className: `${base} bg-cyan-50 text-cyan-700 ring-cyan-200` };
  }

  // Dismissed / Resolved / Closed — green
  if (s.includes("dismissed") || s.includes("resolved") || s.includes("closed")) {
    return { label: titleCase(raw), className: `${base} bg-emerald-50 text-emerald-700 ring-emerald-200` };
  }

  // Withdrawn — slate
  if (s.includes("withdrawn")) {
    return { label: titleCase(raw), className: `${base} bg-slate-50 text-slate-600 ring-slate-200` };
  }

  // ── Legal Notice-specific ──────────────────────────────────────────────────

  // Served — teal (notice delivered)
  if (s.includes("served")) {
    return { label: titleCase(raw), className: `${base} bg-teal-50 text-teal-700 ring-teal-200` };
  }

  // Expired — rose (deadline passed)
  if (s.includes("expired")) {
    return { label: titleCase(raw), className: `${base} bg-rose-50 text-rose-700 ring-rose-200` };
  }

  // ── Shared statuses ────────────────────────────────────────────────────────

  // Submitted
  if (s === "submitted") {
    return { label: titleCase(raw), className: `${base} bg-blue-50 text-blue-700 ring-blue-200` };
  }

  // Signature / Signing
  if (s.includes("signature") || s.includes("sign")) {
    return { label: titleCase(raw), className: `${base} bg-purple-50 text-purple-700 ring-purple-200` };
  }

  // Draft
  if (s.includes("draft")) {
    return { label: titleCase(raw), className: `${base} bg-gray-50 text-gray-700 ring-gray-200` };
  }

  // Review
  if (s.includes("review")) {
    return { label: titleCase(raw), className: `${base} bg-violet-50 text-violet-700 ring-violet-200` };
  }

  // Pending
  if (s === "pending") {
    return { label: titleCase(raw), className: `${base} bg-amber-50 text-amber-700 ring-amber-200` };
  }

  // In Progress
  if (s === "in progress" || s.includes("progress")) {
    return { label: titleCase(raw), className: `${base} bg-indigo-50 text-indigo-700 ring-indigo-200` };
  }

  // Approved / Active / Available / Completed
  if (s === "approved" || s === "active" || s === "available" || s === "completed") {
    return { label: titleCase(raw), className: `${base} bg-emerald-50 text-emerald-700 ring-emerald-200` };
  }

  // Sent
  if (s === "sent") {
    return { label: titleCase(raw), className: `${base} bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200` };
  }

  // Terminated / Rejected
  if (s.includes("terminated") || s.includes("rejected")) {
    return { label: titleCase(raw), className: `${base} bg-rose-50 text-rose-700 ring-rose-200` };
  }

  // Cancelled
  if (s.includes("cancelled") || s.includes("canceled")) {
    return { label: titleCase(raw), className: `${base} bg-rose-50 text-rose-600 ring-rose-200` };
  }

  // On Hold / Paused
  if (s.includes("hold") || s.includes("paused")) {
    return { label: titleCase(raw), className: `${base} bg-yellow-50 text-yellow-700 ring-yellow-200` };
  }

  // fallback
  return { label: titleCase(raw), className: `${base} bg-slate-50 text-slate-700 ring-slate-200` };
}