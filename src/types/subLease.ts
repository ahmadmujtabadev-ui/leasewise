/* eslint-disable @typescript-eslint/no-explicit-any */

export type SubLeaseStatus =
  | "Draft"
  | "In Review"
  | "Waiting on landlord"
  | "Waiting on counterparty"
  | "Ready for signature"
  | "Sent for signature"
  | "Executed"
  | "Declined / Voided";

export type SubLeaseStep = "details" | "draft" | "signature" | "executed";

export interface FileMeta {
  name: string;
  size: number; // bytes
}

export interface SubLeaseDetailsForm {
  // Lease context (snapshot - for UI)
  baseLeaseId: string;
  baseLeaseLabel?: string;

  propertyAddress?: string;
  baseTermStart?: string;
  baseTermEnd?: string;
  baseRent?: number | "";
  baseDeposit?: number | "";

  subLeaseClause?: string;
  useRestrictions?: string;

  // Consent / parties
  landlordConsentRequired: boolean;
  subLeaseLegalEntity: string;

  // Upload lease (optional)
  uploadedLeaseName?: string;

  // Contact
  contactName: string;
  contactEmail: string;
  contactPhone?: string;

  // Scope
  suiteUnit: string;
  floor?: string;
  squareFootage: number | "";
  floorPlanRef?: string;

  // Dates
  subLeaseStart: string;
  subLeaseEnd: string;

  // Economics
  monthlyRent: number | "";
  escalation?: string;

  camPassThrough?: string;
  utilitiesAllocation?: string;
  profitShare?: string;
  permittedUse?: string;

  // Insurance clause (bottom block)
  includeStandardInsuranceClause: boolean;
  minimumLiability?: string; // e.g. "$2,000,000 combined single limit"
  additionalInsuredRequired: boolean;

  // Attachments (metadata only for localStorage test)
  landlordConsentAttachment?: FileMeta | null;
  additionalAttachmentName?: string;
}

export interface SubLeaseDraftState {
  templateVersion: number;
  draftText: string;
  variables: Record<string, string | number | boolean>;
  lastGeneratedAt?: string;
}

export interface SubLeaseSigner {
  id: string;
  name: string;
  email: string;
  role: "Tenant" | "Sub-tenant" | "Landlord";
}

export interface SubLeaseSignatureState {
  signers: SubLeaseSigner[];
  remindersEnabled: boolean;
  reminderEveryDays: number; // default 3
  envelopeStatus?: "Not sent" | "Sent" | "Completed";
}

export interface SubLeaseExecutedState {
  executedAt?: string;
  executedPdfUrl?: string; // later from API
  certificateUrl?: string; // later from API
  auditTrail: Array<{ at: string; message: string }>;
}

export interface SubLeaseEntity {
  id: string;

  title: string; // computed or editable
  status: SubLeaseStatus;
  step: SubLeaseStep;

  createdAt: string;
  updatedAt: string;

  details: SubLeaseDetailsForm;
  draft: SubLeaseDraftState;
  signature: SubLeaseSignatureState;
  executed: SubLeaseExecutedState;

  requester?: { name?: string; email?: string };
}

export interface SubLeaseListFilters {
  q: string;
  status: "All Status" | SubLeaseStatus;
  from?: string; // ISO date
  to?: string;   // ISO date
}
