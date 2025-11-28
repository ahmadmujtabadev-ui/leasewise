export type AssignmentStatus =
  | "Draft"
  | "In Internal Review"
  | "Signature Pending"
  | "Executed"
  | "Rejected";

export type ClauseStatus = "pending" | "approved" | "rejected";
export type SignerStatus = "pending" | "sent" | "signed";
export type DepositHandlingOption = "transfer" | "topup" | "return";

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

export interface Signer {
  id: string;
  name: string;
  email: string;
  role: "assignor" | "assignee" | "landlord" | "tenant" | "cc";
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

export interface AssignmentFormValues {
  assignmentId:string,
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
    status: "in_internal_review" | "approved";
    clauses: Array<{
      id: string;
      title: string;
      originalText?: string;
      original?: string
      dueAt?: string;
      status: ClauseStatus;
    }>;
  };
  signature: {
    state: "waiting_on_landlord" | "in_progress" | "ready";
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

export interface AssignmentApi {
  _id?: string;
  [key: string]: unknown;
}

export interface ApiResponse<T = unknown> {
  success?: boolean;
  status?: number;
  message?: string;
  data?: T;
  [key: string]: unknown;
}

export interface AssignmentThunkReturn {
  form: AssignmentFormValues;
  assignmentId?: string;
  message?: string;
}

export interface SubmitPayload {
  body: unknown;
  file?: File | null;
}

export interface AssignmentState {
  isLoading: boolean;
  error: string;
  current: AssignmentFormValues;
  lastCreatedId?: string;
  list: AssignmentRow[];
  listLoading: boolean;
  listError: string;
  details: AssignmentApi | null;
  detailsLoading: boolean;
  detailsError: string;
}

export type ClauseApprovalApiStatus = "Approved" | "Rejected";

export interface UpdateClauseStatusPayload {
  id: string;
  clauseName: string;
  status: ClauseApprovalApiStatus;
}

export interface SignerDetailsApi {
  name?: string;
  email?: string;
  address_line?: string;
  city?: string;
  zip_code?: string | number;
  state?: string;
}

export interface SignersDetailsUpdateBody {
  signers_details: {
    landlord?: SignerDetailsApi;
    tenant?: SignerDetailsApi;
    assignee?: SignerDetailsApi;
    assignor?: SignerDetailsApi;
  };
}

export interface UpdateUsersDetailsPayload {
  id: string;
  signersDetails: SignersDetailsUpdateBody["signers_details"];
}

export interface AssignmentDetailsResult {
  assignment: AssignmentApi | null;
  message?: string;
}

export type UpdateClauseTextPayload = {
  id: string;
  clauseName: string;
  text: string;
};
