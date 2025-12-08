/* eslint-disable @typescript-eslint/no-explicit-any */

/* Shared types for Legal Notice feature */

export type WizardStep = "idle" | "create" | "email" | "certified" | "preview" | "tracking" |"mailTypeSelector" | "executed";

export type MailType = "Email" | "Certified Mail" | "Return Receipt Request" | "Other";

export interface GenerateNoticeFormValues {
  issue: string;
  baseLeaseId?: string;
  leaseFile?: File | null;
  tenantEmail: string;
  landlordEmail: string;
}

export interface LeaseItem {
  _id: string;
  title?: string;
  premises_address?: string;
  property_address?: string;
  name_tenant?: string;
  [key: string]: any;
}
