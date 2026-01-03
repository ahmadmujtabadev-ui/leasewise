import type { AmendmentFormValues } from "../pages/dashboard/pages/ammendments/types";

export const createAmendmentInitialValues: AmendmentFormValues = {
  uploadAmendmentDocument: false,
  amendmentUploadFile: null,

  baseLeaseId: "",
  amendmentReason: "",
  other_reason: "",

  effectiveDate: "",
  description: "",

  tenantName: "",
  tenantEmail: "",
  landlordName: "",
  landlordEmail: "",
  jurisdiction: "California",

  assignmentIncluded: false,
  assignmentStructure: { effectiveDate: "", securityDepositHandling: "" },

  assignorName: "",
  assignorEmail: "",
  assigneeName: "",
  assigneeEmail: "",
  assignmentDescription: "",
};
