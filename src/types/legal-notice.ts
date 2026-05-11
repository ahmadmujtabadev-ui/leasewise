/* eslint-disable @typescript-eslint/no-explicit-any */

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

export type LegalNoticeIssue =
  | "Non-Payment of Rent"
  | "Lease Default"
  | "Termination"
  | "Security Deposit Dispute"
  | "Lease Renewal"
  | "Other";

export interface GenerateNoticeFormValues {
  issue: string;
  baseLeaseId?: string;
  leaseFile?: File | null;
  tenantEmail: string;
  landlordEmail: string;
  doc_id?: string;
  legal_notice_id?: string;
  additional_note?: string;
  new_term_start?: string;
  new_term_end?: string;
  base_rent?: string;
  escalation?: string;
  other_issue?: string;
  early_for_rent?: number;
  months_in_defected?: Record<string, number>;

  supporting_documents?: File[];
}

export interface LeaseItem {
  _id: string;
  lease_id?: string;
  lease_title?: string;
  title?: string;
  premises_address?: string;
  property_address?: string;
  name_tenant?: string;
  [key: string]: any;
}

export interface NoticeItem {
  legal: any;
  tracking: any;
}

export interface StatusInfo {
  label: string;
  color: string;
  rawStatus: string;
}
