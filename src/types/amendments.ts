/* eslint-disable @typescript-eslint/no-explicit-any */

export interface AmendmentFormValues {
  uploadAmendmentDocument?: boolean;
  amendmentUploadFile?: File | null;

  baseLeaseId: string;

  amendmentReason: string;
  other_reason: string;

  effectiveDate: string;
  description: string;

  tenantName: string;
  tenantEmail: string;
  landlordName: string;
  landlordEmail: string;
  jurisdiction: string;

  assignmentIncluded: boolean;
  assignmentStructure: {
    effectiveDate: string;
    securityDepositHandling: string;
  };
  assignorName: string;
  assignorEmail: string;
  assigneeName: string;
  assigneeEmail: string;
  assignmentDescription: string;
}

export type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: any) => void;
  onSuccess?: () => void;
};

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface AmendmentFormValues {
  uploadAmendmentDocument?: boolean;
  amendmentUploadFile?: File | null;

  baseLeaseId: string;

  amendmentReason: string;
  other_reason: string;

  effectiveDate: string;
  description: string;

  tenantName: string;
  tenantEmail: string;
  landlordName: string;
  landlordEmail: string;
  jurisdiction: string;

  assignmentIncluded: boolean;
  assignmentStructure: {
    effectiveDate: string;
    securityDepositHandling: string;
  };
  assignorName: string;
  assignorEmail: string;
  assigneeName: string;
  assigneeEmail: string;
  assignmentDescription: string;
}

export type CreateAmendmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: any) => void;
  onSuccess?: () => void;
};
