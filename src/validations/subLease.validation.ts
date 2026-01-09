/* eslint-disable @typescript-eslint/no-explicit-any */

import * as Yup from "yup";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isoToUtcMs(iso?: string) {
  if (!iso || !ISO_DATE.test(iso)) return NaN;
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export const subLeaseDetailsSchema = Yup.object({
  baseLeaseId: Yup.string().required("Base lease is required"),
  subLeaseLegalEntity: Yup.string().trim().required("Sub-lease legal entity is required"),

  landlordConsentRequired: Yup.boolean().required(),

  contactName: Yup.string().trim().required("Contact name is required"),
  contactEmail: Yup.string().trim().email("Invalid email").required("Contact email is required"),
  contactPhone: Yup.string().optional(),

  suiteUnit: Yup.string().trim().required("Suite / unit is required"),
  squareFootage: Yup.number()
    .typeError("Square footage must be a number")
    .required("Square footage is required")
    .min(1, "Square footage must be at least 1"),

  subLeaseStart: Yup.string()
    .required("Sub-lease start is required")
    .matches(ISO_DATE, "Start date must be in YYYY-MM-DD format")
    .test("start-within-base-term", "Start date must be within the base lease term", function (start) {
      const { baseTermStart, baseTermEnd } = this.parent as any;
      if (!start || !ISO_DATE.test(start)) return true;

      const s = isoToUtcMs(start);
      const bS = isoToUtcMs(baseTermStart);
      const bE = isoToUtcMs(baseTermEnd);

      if (!Number.isNaN(bS) && s < bS) return false;
      if (!Number.isNaN(bE) && s > bE) return false;
      return true;
    }),

  subLeaseEnd: Yup.string()
    .required("Sub-lease end is required")
    .matches(ISO_DATE, "End date must be in YYYY-MM-DD format")
    .test("end-after-start", "End date must be after start date", function (end) {
      const { subLeaseStart } = this.parent as any;
      if (!subLeaseStart || !end) return true;
      if (!ISO_DATE.test(subLeaseStart) || !ISO_DATE.test(end)) return true;

      return isoToUtcMs(end) >= isoToUtcMs(subLeaseStart);
    })
    .test("end-within-base-term", "End date must be within the base lease term", function (end) {
      const { baseTermStart, baseTermEnd } = this.parent as any;
      if (!end || !ISO_DATE.test(end)) return true;

      const e = isoToUtcMs(end);
      const bS = isoToUtcMs(baseTermStart);
      const bE = isoToUtcMs(baseTermEnd);

      if (!Number.isNaN(bS) && e < bS) return false;
      if (!Number.isNaN(bE) && e > bE) return false;
      return true;
    }),

  monthlyRent: Yup.number()
    .typeError("Monthly rent must be a number")
    .required("Monthly rent is required")
    .min(0, "Monthly rent cannot be negative"),

  escalation: Yup.string().optional(),
  floor: Yup.string().optional(),
  floorPlanRef: Yup.string().optional(),

  camPassThrough: Yup.string().optional(),
  utilitiesAllocation: Yup.string().optional(),
  profitShare: Yup.string().optional(),
  permittedUse: Yup.string().optional(),

  includeStandardInsuranceClause: Yup.boolean().required(),
  minimumLiability: Yup.string().when("includeStandardInsuranceClause", {
    is: true,
    then: (s) => s.trim().required("Minimum liability is required"),
    otherwise: (s) => s.optional(),
  }),

  additionalInsuredRequired: Yup.boolean().required(),

  landlordConsentAttachment: Yup.mixed().nullable().optional(),
  additionalAttachmentName: Yup.string().optional(),
});
