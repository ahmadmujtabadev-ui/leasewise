/* eslint-disable @typescript-eslint/no-explicit-any */
import * as Yup from "yup";

export interface AmendmentFormValues {
  uploadAmendmentDocument?: boolean;
  amendmentUploadFile?: File | null;

  baseLeaseId: string;

  amendment_reason?: string;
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
  amendment_reason: Yup.string().trim().required("Amendment reason is required"),

  other_reason: Yup.string().when("amendment_reason", {
    is: (v: string) => v === "Other",
    then: (s) => s.trim().required("Reason is required"),
    otherwise: (s) => s.notRequired().nullable(),
  }),

  effectiveDate: Yup.string().required("Effective date is required"),

  landlordName: Yup.string().trim().required("Landlord name is required"),
  // landlordEmail: Yup.string()
  //   .trim()
  //   .email("Invalid email")
  //   .required("Landlord email is required"),

  tenantName: Yup.string().trim().required("Tenant name is required"),
  // tenantEmail: Yup.string()
  //   .trim()
  //   .email("Invalid email")
  //   .required("Tenant email is required"),

  jurisdiction: Yup.string().trim().required("Jurisdiction is required"),

  // checkbox
  assignmentIncluded: Yup.boolean().default(false),

  // CONDITIONAL REQUIRED FIELDS (only if assignmentIncluded === true)
  // assignmentEffectiveDate: Yup.string().when("assignmentIncluded", {
  //   is: true,
  //   then: (s) => s.required("Assignment effective date is required"),
  //   otherwise: (s) => s.notRequired().nullable(),
  // }),

  // securityDepositHandling: Yup.string().when("assignmentIncluded", {
  //   is: true,
  //   then: (s) => s.required("Security deposit handling is required"),
  //   otherwise: (s) => s.notRequired().nullable(),
  // }),

  assignorName: Yup.string().when("assignmentIncluded", {
    is: true,
    then: (s) => s.trim().required("Assignor name is required"),
    otherwise: (s) => s.notRequired().nullable(),
  }),

  assignorEmail: Yup.string().when("assignmentIncluded", {
    is: true,
    then: (s) => s.trim().email("Invalid email").required("Assignor email is required"),
    otherwise: (s) => s.notRequired().nullable(),
  }),

  assigneeName: Yup.string().when("assignmentIncluded", {
    is: true,
    then: (s) => s.trim().required("Assignee name is required"),
    otherwise: (s) => s.notRequired().nullable(),
  }),

  assigneeEmail: Yup.string().when("assignmentIncluded", {
    is: true,
    then: (s) => s.trim().email("Invalid email").required("Assignee email is required"),
    otherwise: (s) => s.notRequired().nullable(),
  }),

  // Optional always
  assignmentDescription: Yup.string().nullable(),
});

export const step2Schema = Yup.object({
  // Optional step. If you want to validate file type/size, do it outside Formik (supportFile is in modal state)
});

export function yupToFormikErrors(err: any) {
  const errors: Record<string, string> = {};
  if (err?.inner?.length) {
    err.inner.forEach((e: any) => {
      if (e.path && !errors[e.path]) errors[e.path] = e.message;
    });
  } else if (err?.path) {
    errors[err.path] = err.message;
  }
  return errors;
}

export const getSchemaForStep = (step: number) => {
  if (step === 0) return step0Schema;
  if (step === 1) return step1Schema;
  return step2Schema;
};