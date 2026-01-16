import type { SubLeaseDetailsForm, SubLeaseEntity } from "@/types/subLease";

export const NEW_DRAFT_ID_KEY = "aiFair:subLease:newDraftId";

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
export const labelClass = "text-xs font-medium text-slate-600";
export const errorClass = "mt-1 text-xs font-medium text-red-600";

export const makeEmptyEntity = (id: string): SubLeaseEntity => {
  const now = new Date().toISOString();

  const details: SubLeaseDetailsForm = {
    baseLeaseId: "",
    baseLeaseLabel: "",
    propertyAddress: "123 Main Street Suite 400 Downtown",
    baseTermStart: "2022-03-01",
    baseTermEnd: "2027-02-27",
    baseRent: 8500,
    baseDeposit: 15000,
    subLeaseClause:
      "Tenant may sublet with landlord consent; consent shall not be unreasonably withheld for financially qualified sub-lease.",
    useRestrictions:
      "Use limited to retail showroom, office, and storage. Hazardous materials, restaurants, and medical uses prohibited.",

    landlordConsentRequired: true,
    subLeaseLegalEntity: "",

    uploadedLeaseName: "",

    contactName: "",
    contactEmail: "",
    contactPhone: "",

    suiteUnit: "",
    floor: "",
    squareFootage: "",
    floorPlanRef: "",

    subLeaseStart: "",
    subLeaseEnd: "",

    monthlyRent: "",
    escalation: "",

    camPassThrough: "",
    utilitiesAllocation: "",
    profitShare: "",
    permittedUse: "",

    includeStandardInsuranceClause: true,
    minimumLiability: "$2,000,000 combined single limit",
    additionalInsuredRequired: true,

    landlordConsentAttachment: null,
    additionalAttachmentName: "",
  };

  return {
    id,
    title: "Sub-lease • Suite 400 → BluePeak Logistics Inc.",
    status: "Draft",
    step: "details",
    createdAt: now,
    updatedAt: now,
    details,
    draft: { templateVersion: 1, draftText: "", variables: {} },
    signature: {
      signers: [],
      remindersEnabled: true,
      reminderEveryDays: 3,
      envelopeStatus: "Not sent",
    },
    executed: { auditTrail: [] },
    requester: { name: "BluePeak Logistics Inc.", email: "jamie@bluepeaklogistics.com" },
  };
};
