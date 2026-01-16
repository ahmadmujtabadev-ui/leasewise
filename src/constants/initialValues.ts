import type { AmendmentFormValues } from "../types/amendments";

export const createAmendmentInitialValues: AmendmentFormValues = {
  uploadAmendmentDocument: false,
  amendmentUploadFile: null,

  baseLeaseId: "",
  amendment_reason: "",
  other_reason: "",

  effectiveDate: "",
  description: "",

  tenantName: "",
  tenantEmail: "",
  landlordName: "",
  landlordEmail: "",
  jurisdiction: "",

  assignmentIncluded: false,
  assignmentStructure: { effectiveDate: "", securityDepositHandling: "" },

  assignorName: "",
  assignorEmail: "",
  assigneeName: "",
  assigneeEmail: "",
  assignmentDescription: "",
};
