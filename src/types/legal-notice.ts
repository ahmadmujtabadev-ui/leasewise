/* eslint-disable @typescript-eslint/no-explicit-any */

/* Shared types for Legal Notice feature */

export type WizardStep =
  | "idle"
  | "create"
  | "email"
  | "certified"
  | "preview"
  | "tracking"
  | "mailTypeSelector"
  | "executed";

export type MailType = "Email" | "Certified Mail" | "Return Receipt Request" | "Other";

/** Add strongly-typed issues (optional but recommended) */
export type LegalNoticeIssue =
  | "Non-Payment of Rent"
  | "Lease Default"
  | "Termination"
  | "Security Deposit Dispute"
  | "Lease Renewal"
  | "Other";

export interface GenerateNoticeFormValues {
  issue: LegalNoticeIssue; // was string

  baseLeaseId?: string;
  leaseFile?: File | null;
  doc_id?: string;

  tenantEmail: string;
  landlordEmail: string;

  /** Only when issue === "Lease Renewal" */
  new_term_start?: string; // yyyy-mm-dd
  new_term_end?: string;   // yyyy-mm-dd
  base_rent?: string;      // keep string for input
  escalation?: string;     // keep string for input

  /** Only when issue === "Other" (optional) */
  other_issue?: string;
}

export interface LeaseItem {
  _id: string;
  lease_id?: string; // ✅ important (you are using lease.lease_id in your modal)
  lease_title?: string; // ✅ you also use lease.lease_title in getLeaseLabel
  title?: string;
  premises_address?: string;
  property_address?: string;
  name_tenant?: string;
  [key: string]: any;
}
