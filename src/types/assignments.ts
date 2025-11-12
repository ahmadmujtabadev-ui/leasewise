// types/assignments.ts
export type DepositHandlingOption = 'transfer' | 'topup' | 'return';
export type ClauseStatus = 'pending' | 'approved';

export interface AssignmentFormValues {
    baseLease: {
        leaseId: string;
        uploadFile: File | null;
    };
    assignee: {
        legalName: string;
        primaryContact: string;
        email: string;
        phone: string;
    };
    assignmentStructure: {
        effectiveDate: string; // ISO date
        depositHandling: DepositHandlingOption;
    };
    requiresLandlordConsent: boolean;
    landlordConsentRequired: boolean;
    attachments: {
        list: string;
        files: File[];
    };
    draftText: '',
    variables: { noticesAddress: '' },
    context: {
        property: '',
        term: '',
        rent: '',
        deposit: '',
        assignmentClause: '',
        reminders: [],
        riskFlags: [],
    },
    internalReview?: {
        status?: 'in_internal_review' | 'approved';
        clauses: Array<{
            id: string;
            title: string;           // "Clause #1"
            dueAt?: string;          // ISO string
            status: ClauseStatus;    // 'pending' | 'approved'
        }>;
    };
}

// types/assignments.ts
export type SignerRole = 'assignor' | 'assignee' | 'landlord' | 'cc';
export type SignerStatus = 'pending' | 'sent' | 'signed';

export interface Signer {
    id: string;
    name: string;
    email: string;
    role: SignerRole;
    status: SignerStatus;
    sentAt?: string;
    signedAt?: string;
}

export interface AssignmentFormValues {
    // ...existing...p
    signature?: {
        state?: 'idle' | 'waiting_on_landlord' | 'in_progress' | 'ready';
        signers: Signer[];
        documentUrl?: string;
    };
}

// types/assignments.ts
export interface TimelineEvent {
  id: string;
  title: string;      // e.g., "Assignment.Esign.Executed"
  at: string;         // ISO datetime
  actor: 'System' | 'You' | string;
  detail?: string;    // optional description
}

export interface AssignmentFormValues {
  // ...existing...
  executed?: {
    pdfUrl?: string;
    certificateUrl?: string;
    responsibilityTransferDate?: string; // ISO date, e.g. "2026-01-01"
    noticesUpdated?: boolean;
    timeline: TimelineEvent[];
  };
}

