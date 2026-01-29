/* eslint-disable @typescript-eslint/no-explicit-any */

import { AssignmentFormValues } from "@/types/assignments";

export const validateStartStep = (values: AssignmentFormValues): string[] => {
  const errors: string[] = [];

  if (!values.meta.userRole) {
    errors.push("Please select your role (Assignor or Assignee)");
  }

  if (!values.baseLease.leaseId && !(values as any)?.baseLease?.uploadFile) {
    errors.push("Please select a base lease or upload a lease document");
  }

  if (values.meta.userRole) {
    if (!values.assignor.name?.trim()) {
      errors.push("Assignor name is required");
    }
    if (!values.assignor.email?.trim()) {
      errors.push("Assignor email is required");
    }
    if (!values.assignor.addressLine?.trim()) {
      errors.push("Assignor address is required");
    }
    if (!values.assignor.city?.trim()) {
      errors.push("Assignor city is required");
    }
    if (!values.assignor.state?.trim()) {
      errors.push("Assignor state is required");
    }
    if (!values.assignor.zipCode) {
      errors.push("Assignor zip code is required");
    }

    if (!values.assignee.legalName?.trim()) {
      errors.push("Assignee name is required");
    }
    if (!values.assignee.email?.trim()) {
      errors.push("Assignee email is required");
    }
    if (!values.assignee.addressLine?.trim()) {
      errors.push("Assignee address is required");
    }
    if (!values.assignee.city?.trim()) {
      errors.push("Assignee city is required");
    }
    if (!values.assignee.state?.trim()) {
      errors.push("Assignee state is required");
    }
    if (!values.assignee.zipCode) {
      errors.push("Assignee zip code is required");
    }

    if (values.meta.userRole && values.landlord) {
      if (!values.landlord.name?.trim()) {
        errors.push("Landlord name is required");
      }
      if (!values.landlord.email?.trim()) {
        errors.push("Landlord email is required");
      }
      if (!values.landlord.addressLine?.trim()) {
        errors.push("Landlord address is required");
      }
      if (!values.landlord.city?.trim()) {
        errors.push("Landlord city is required");
      }
      if (!values.landlord.state?.trim()) {
        errors.push("Landlord state is required");
      }
      if (!values.landlord.zipCode) {
        errors.push("Landlord zip code is required");
      }
    }

    if (values.meta.userRole && values.tenant) {
      if (!values.tenant.name?.trim()) {
        errors.push("Tenant name is required");
      }
      if (!values.tenant.email?.trim()) {
        errors.push("Tenant email is required");
      }
      if (!values.tenant.addressLine?.trim()) {
        errors.push("Tenant address is required");
      }
      if (!values.tenant.city?.trim()) {
        errors.push("Tenant city is required");
      }
      if (!values.tenant.state?.trim()) {
        errors.push("Tenant state is required");
      }
      if (!values.tenant.zipCode) {
        errors.push("Tenant zip code is required");
      }
    }

    if (!values.assignmentStructure.effectiveDate) {
      errors.push("Effective date is required");
    }
    if (!values.assignmentStructure.depositHandling) {
      errors.push("Security deposit handling is required");
    }

    if (values.amendmentIncluded) {
      if (!(values as any)?.amendmentDetails?.amendment_reason) {
        errors.push("Amendment reason is required");
      }
      if (!(values as any)?.amendmentDetails?.effectiveDate) {
        errors.push("Amendment effective date is required");
      }

      const reason = (values as any)?.amendmentDetails?.amendment_reason;
      if (
        (reason === "Other" || reason === "Miscellaneous") &&
        !(values as any)?.amendmentDetails?.other_reason?.trim()
      ) {
        errors.push("Please specify the other reason for amendment");
      }
    }
  }

  return errors;
};