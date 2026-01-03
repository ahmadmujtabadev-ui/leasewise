/* eslint-disable @typescript-eslint/no-explicit-any */
import * as Yup from "yup";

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

export const step0Schema = Yup.object({
  baseLeaseId: Yup.string().nullable(),
}).test("lease-or-upload", "Select a base lease or upload a lease", function () {
  // leaseFile is not in Formik values, so we validate it in code (see below)
  return true;
});

export const step1Schema = Yup.object({
  amendmentReason: Yup.string().trim().required("Amendment reason is required"),
  other_reason: Yup.string().when("amendmentReason", {
    is: "Other",
    then: (s) => s.trim().required("Reason is required"),
    otherwise: (s) => s.notRequired(),
  }),
  effectiveDate: Yup.string().required("Effective date is required"),

  landlordName: Yup.string().trim().required("Landlord name is required"),
  landlordEmail: Yup.string().trim().email("Invalid email").required("Landlord email is required"),
  tenantName: Yup.string().trim().required("Tenant name is required"),
  tenantEmail: Yup.string().trim().email("Invalid email").required("Tenant email is required"),

  jurisdiction: Yup.string().trim().required("Jurisdiction is required"),
});

export const step2Schema = Yup.object({
  // Optional step. If you want to validate file type/size, do it outside Formik (supportFile is in modal state)
});
