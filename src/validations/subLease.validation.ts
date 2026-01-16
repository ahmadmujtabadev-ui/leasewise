/* eslint-disable @typescript-eslint/no-explicit-any */
import * as Yup from "yup";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isoToUtcMs(iso?: string) {
  if (!iso || !ISO_DATE.test(iso)) return NaN;
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

const isPdfFile = (file: any) => {
  if (!file) return true;
  const name = (file?.name || "").toLowerCase();
  const type = (file?.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

const numOptional = () =>
  Yup.number()
    .transform((val, orig) => (orig === "" || orig === null ? undefined : val))
    .optional();

const numRequired = (msg: string) =>
  Yup.number()
    .transform((val, orig) => (orig === "" || orig === null ? NaN : val))
    .typeError(msg);

const contactSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  email: Yup.string().trim().email("Invalid email").required("Email is required"),
  phone: Yup.string().trim().optional(),
});

const miscRowSchema = Yup.object({
  item: Yup.string().trim().optional(),
  value: Yup.string().trim().optional(),
}).test("item-value-pair", "Both item and value are required", function (row) {
  const item = (row?.item || "").trim();
  const value = (row?.value || "").trim();
  if (!item && !value) return true; // allow empty row
  return Boolean(item && value);
});

export const subLeaseDetailsSchema = Yup.object({
  // IMPORTANT: if your flow allows uploading a PDF without selecting a base lease,
  // do NOT hard-require baseLeaseId here.
  baseLeaseId: Yup.string().trim().optional(),

  subLeaseLegalEntity: Yup.string().trim().required("Sub-lease legal entity is required"),
  landlordConsentRequired: Yup.boolean().required(),

  contacts: Yup.object({
    tenant: contactSchema.required(),
    landlord: contactSchema.required(),
    subTenant: contactSchema.required(),
  })
    .required()
    .test("unique-emails", "Each contact email must be unique", function (contacts: any) {
      const emails = [
        contacts?.tenant?.email,
        contacts?.landlord?.email,
        contacts?.subTenant?.email,
      ]
        .map((e) => String(e || "").trim().toLowerCase())
        .filter(Boolean);

      return new Set(emails).size === emails.length;
    }),

  suiteUnit: Yup.string().trim().required("Suite / unit is required"),

  squareFootage: numRequired("Square footage must be a number")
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

  monthlyRent: numRequired("Monthly rent must be a number")
    .required("Monthly rent is required")
    .min(0, "Monthly rent cannot be negative"),

  escalation: numOptional(),
  floor: Yup.string().trim().optional(),

  camPassThrough: Yup.string().trim().optional(),
  utilitiesAllocation: Yup.string().trim().optional(),
  profitShare: Yup.string().trim().optional(),
  permittedUse: Yup.string().trim().optional(),

  includeStandardInsuranceClause: Yup.boolean().required(),
  minimumLiability: Yup.string().when("includeStandardInsuranceClause", {
    is: true,
    then: (s) => s.trim().required("Minimum liability is required"),
    otherwise: (s) => s.optional(),
  }),
  additionalInsuredRequired: Yup.boolean().required(),

  floorPlanFile: Yup.mixed().nullable().test("pdf-only", "Floor plan must be a PDF", (v) => isPdfFile(v)),

  miscellaneousItems: Yup.array().of(miscRowSchema).optional(),
});
