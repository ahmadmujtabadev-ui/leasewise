export type AssignmentStatus = 
  | 'Draft'
  | 'In Internal Review'
  | 'Signature Pending'
  | 'Executed'
  | 'Rejected';

export type ClauseStatus = 'pending' | 'approved' | 'rejected';
export type SignerStatus = 'pending' | 'sent' | 'signed';
export type DepositHandlingOption = 'transfer' | 'topup' | 'return';

export interface AssignorDetails {
  name: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface AssigneeDetails {
  legalName: string;
  primaryContact: string;
  email: string;
  phone: string;
  addressLine?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface LandlordDetails {
  name: string;
  email: string;
  addressLine?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface AssignmentFormValues {
  baseLease: {
    leaseId: string;
    uploadFile: File | null;
  };
  assignor: AssignorDetails;
  assignee: AssigneeDetails;
  landlord?: LandlordDetails;
  assignmentStructure: {
    effectiveDate: string;
    depositHandling: DepositHandlingOption;
  };
  requiresLandlordConsent: boolean;
  landlordConsentRequired: boolean;
  attachments: {
    list: string;
    files: File[];
  };
  draftText: string;
  variables: {
    noticesAddress: string;
  };
  context: {
    property: string;
    term: string;
    rent: string;
    deposit: string;
    assignmentClause: string;
    reminders: string[];
    riskFlags: string[];
  };
  clauses: Array<{ id: string; text: string }>;
  internalReview: {
    status: 'in_internal_review' | 'approved';
    clauses: Array<{
      id: string;
      title: string;
      dueAt?: string;
      status: ClauseStatus;
    }>;
  };
  signature: {
    state: 'waiting_on_landlord' | 'in_progress' | 'ready';
    documentUrl: string;
    signers: Signer[];
  };
  executed: {
    pdfUrl: string;
    certificateUrl: string;
    responsibilityTransferDate: string;
    noticesUpdated: boolean;
    timeline: TimelineEvent[];
  };
}

export interface Signer {
  id: string;
  name: string;
  email: string;
  role: 'assignor' | 'assignee' | 'landlord' | 'tenant' | 'cc';
  status: SignerStatus;
  signedAt?: string;
  sentAt?: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  at: string;
  actor: string;
  detail?: string;
}

export interface AssignmentRow {
  id: string;
  title: string;
  baseLeaseTitle: string;
  baseLeaseSub: string;
  assigneeName: string;
  assigneeEmail: string;
  status: AssignmentStatus;
  updatedAt: string;
}