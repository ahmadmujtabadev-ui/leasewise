/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";

/**
 * Timeline item interface
 */
export interface TimelineItem {
  id: string;
  title: string;
  at: string;
  actor: string;
  detail?: string;
}

/**
 * Formats ISO date to YYYY-MM-DD
 */
export const formatDate = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d
    .toLocaleDateString(undefined, { year: "numeric", month: "2-digit", day: "2-digit" })
    .split("/")
    .reverse()
    .join("-");
};

/**
 * Formats ISO datetime to DD/MM/YYYY, HH:MM:SS
 */
export const formatDateTime = (iso?: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

/**
 * Opens a blob or URL in a new tab or downloads it
 */
export const openBlobOrUrl = (result: any, filename: string) => {
  // Handle URL string
  if (typeof result === "string") {
    window.open(result, "_blank", "noopener,noreferrer");
    return;
  }

  // Handle Blob
  if (result && typeof result === "object" && "size" in result && "type" in result) {
    const blob = result as Blob;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return;
  }

  console.error("Unexpected download format:", result);
};

/**
 * Maps signers from API details
 */
export const mapSignersFromApi = (details: any) => {
  const sd = details?.signers_details || details?.signature_details || {};
  const entries = Object.entries(sd || {});
  if (!entries.length) return [];

  return entries
    .map(([key, v]: any) => {
      const s = v && typeof v === "object" ? v : {};
      const role = s.role || key;
      return {
        id: s._id || s.id || role || key,
        role,
        name: s.name || "",
        email: s.email || "",
        addressLine: s.address_line || s.addressLine || "",
        city: s.city || "",
        state: s.state || "",
        zipCode: s.zip_code || s.zipCode || "",
        status: s.status || "",
        signed: Boolean(s.signed),
        assignment_generate_time: s.assignment_generate_time || s.generatedAt || "",
        assignment_deliver_time: s.assignment_deliver_time || s.sentAt || "",
        assignment_sign_time: s.assignment_sign_time || s.signedAt || "",
      };
    })
    .filter((x) => x.role);
};

/**
 * Builds timeline from assignment details
 */
export const buildTimeline = (details: any): TimelineItem[] => {
  const base: TimelineItem[] = [];

  // Add creation timestamp
  if (details?.created_at) {
    base.push({
      id: "created",
      title: "Assignment created",
      at: details.created_at,
      actor: "System",
    });
  }

  // Add update timestamp
  if (details?.updated_at && details?.updated_at !== details?.created_at) {
    base.push({
      id: "updated",
      title: "Assignment updated",
      at: details.updated_at,
      actor: "System",
    });
  }

  // Add signer events
  const signers = mapSignersFromApi(details);
  const signerEvents: TimelineItem[] = [];

  signers.forEach((s: any) => {
    const actor = s.name || s.role || "Signer";
    const rid = s.id || s.role;

    if (s.assignment_generate_time) {
      signerEvents.push({
        id: `${rid}-generated`,
        title: "Assignment generated",
        at: s.assignment_generate_time,
        actor,
        detail: `Signature link generated for ${s.role}`,
      });
    }

    if (s.assignment_deliver_time) {
      signerEvents.push({
        id: `${rid}-sent`,
        title: "Assignment delivered",
        at: s.assignment_deliver_time,
        actor,
        detail: `Signature request sent to ${s.role}`,
      });
    }

    if (s.assignment_sign_time) {
      signerEvents.push({
        id: `${rid}-signed`,
        title: "Assignment signed",
        at: s.assignment_sign_time,
        actor,
        detail: `Signed by ${s.role}`,
      });
    }
  });

  // Merge and deduplicate
  const all = [...base, ...signerEvents].filter((t) => t.at);
  const seen = new Map<string, TimelineItem>();

  all.forEach((t) => {
    const ts = new Date(t.at).toISOString().split(".")[0];
    const key = `${t.title}|${ts}`;
    if (!seen.has(key)) seen.set(key, t);
  });

  const deduped = Array.from(seen.values());
  deduped.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  return deduped;
};

/**
 * Custom hook for executed step utilities
 */
export const useExecutedUtilities = (details: any) => {
  // ---- Responsibility transfer date ----
  const responsibilityTransferDate = useMemo(() => {
    const d: any = details || {};
    return (
      d?.assignment_structure?.effective_date ||
      d?.responsibilityTransferDate ||
      d?.executed?.responsibilityTransferDate ||
      ""
    );
  }, [details]);

  // ---- Notice updated status ----
  const noticeUpdated = useMemo(() => {
    const d: any = details || {};
    return Boolean(d?.notice_addresses_updated ?? d?.executed?.noticeAddressesUpdated ?? false);
  }, [details]);

  // ---- Executed PDF URL ----
  const executedPdfUrl = useMemo(() => {
    const d: any = details || {};
    return d?.executed_pdf_url || d?.file_url || "";
  }, [details]);

  // ---- Certificate URL ----
  const certificateUrl = useMemo(() => {
    const d: any = details || {};
    return d?.completion_certificate_url || "";
  }, [details]);

  // ---- Timeline ----
  const timeline = useMemo(() => buildTimeline(details), [details]);

  return {
    responsibilityTransferDate,
    noticeUpdated,
    executedPdfUrl,
    certificateUrl,
    timeline,
    formatDate,
    formatDateTime,
    openBlobOrUrl,
    buildTimeline,
  };
};