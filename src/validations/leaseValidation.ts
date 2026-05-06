import * as Yup from "yup";

/** Helpers: coerce numbers and allow empty "" => undefined **/
const asNumber = () =>
  Yup.number()
    .transform((v, orig) => (orig === "" || orig == null ? undefined : v))
    .typeError("Must be a number");

const positiveNumber = () => asNumber().moreThan(0, "Must be positive");
const wholeNumber = () => asNumber().integer("Must be a whole number");

/* =========================
   Step 1: Basic Information
   ========================= */
const step1Schema = Yup.object({
  title: Yup.string().required("Lease title is required"),
  lease_type: Yup.string().required("Lease type is required"),

  landlordName: Yup.string().required("Landlord name is required"),
  // landlordEmail: Yup.string().email("Invalid email").required("Landlord email is required"),
  landlord_address_S1: Yup.string().required("Landlord address is required"),
  landlord_city: Yup.string().required("Landlord city is required"),
  landlord_state: Yup.string().required("Landlord state is required"),
  landlord_zip: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format")
    .required("Landlord ZIP is required"),

  tenantName: Yup.string().required("Tenant name is required"),
  // tenantEmail: Yup.string().email("Invalid email").required("Tenant email is required"),
  tenant_address_S1: Yup.string().required("Tenant address is required"),
  tenant_city: Yup.string().required("Tenant city is required"),
  tenant_state: Yup.string().required("Tenant state is required"),
  tenant_zip: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format")
    .required("Tenant ZIP is required"),
});

/* ==================================
   Step 2: Premises & Property Details
   ================================== */
const step2Schema = Yup.object({
  premisses_property_address_S1: Yup.string().required("Property address is required"),
  premisses_property_city: Yup.string().required("Property city is required"),
  premisses_property_state: Yup.string().required("Property state is required"),
  premisses_property_zip: Yup.string()
    .matches(/^\d{5}(-\d{4})?$/, "Invalid ZIP code format")
    .required("Property ZIP is required"),

  rentable_sf: positiveNumber().optional(),
  hasExtraSpace: Yup.boolean(),
  outdoor_size: positiveNumber().when("hasExtraSpace", {
    is: true,
    then: (s) => s.required("Outdoor space size is required"),
    otherwise: (s) => s.optional(),
  }),
  exclusive_parking_spaces: Yup.boolean(),
  reserved_spaces: wholeNumber().when("exclusive_parking_spaces", {
    is: true,
    then: (s) => s.required("Parking spaces count is required").moreThan(0, "Must be positive"),
    otherwise: (s) => s.optional(),
  }),
});

/* =================================
   Step 3: Term, Timing & Triggers
   ================================= */
const step3Schema = Yup.object({
  initial_term_years: wholeNumber()
    .required("Initial term is required"),

  commencement_trigger: Yup.string(),

  commencement_date_certain: Yup.string().when("commencement_trigger", {
    is: "Date certain",
    then: (s) => s.required("Commencement date is required"),
    otherwise: (s) => s.optional(),
  }),

  includeRenewalOption: Yup.boolean(),
  renewalOptionsCount: wholeNumber().when("includeRenewalOption", {
    is: true,
    then: (s) => s.required("Number of renewal options is required").moreThan(0, "Must be positive"),
    otherwise: (s) => s.optional(),
  }),
  renewalYears: wholeNumber().when("includeRenewalOption", {
    is: true,
    then: (s) => s.required("Renewal years is required").moreThan(0, "Must be positive"),
    otherwise: (s) => s.optional(),
  }),
});

/* ===========================================================
   Step 4: Rent & Economics (+ Operating Expenses/NNN here!)
   ===========================================================

   IMPORTANT:
   - Your UI shows Operating Expenses / NNN fields on Step 4.
   - Put their validation here so "Next" won’t advance when missing.
*/
const step4Schema = Yup.object({
  // Base Rent
  rent_type: Yup.string().required("Rent type is required"),

  // NOTE: your app uses "Percent" (not "Percentage")
  // monthly_rent: positiveNumber().when("rent_type", {
  //   is: (val: string) => val !== "Percent",
  //   then: (s) => s.required("Base rent is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  percentage_lease_percent: positiveNumber().max(100, "Cannot exceed 100%").when("rent_type", {
    is: "Percent",
    then: (s) => s.required("Percentage rent is required"),
    otherwise: (s) => s.optional(),
  }),

  // security_deposit: positiveNumber().optional(),
  // prepaid_rent: positiveNumber().optional(),
  late_fee: asNumber().min(0, "Late fee cannot be negative").optional(),
  grace_period: wholeNumber().min(0, "Late fee start day cannot be negative").optional(),
  schedule_basis: Yup.string().optional(),

  // Operating Expenses / NNN Structure
  lease_structure: Yup.string().required("Lease structure is required"),

  // cam_include_exclude: Yup.string().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("CAM Include/Exclude is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // management_fee_cap_percent: positiveNumber().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("Management fee cap is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // capital_amortization_rules: Yup.string().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("Capital amortization rules are required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // est_cam_per_sf: positiveNumber().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("Estimated CAM per SF is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // est_taxes_per_sf: positiveNumber().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("Estimated Taxes per SF is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // est_insurance_per_sf: positiveNumber().when("lease_structure", {
  //   is: (v: string) => v === "Modified Gross" || v === "Triple Net",
  //   then: (s) => s.required("Estimated Insurance per SF is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  // Only for Triple Net, require annual estimate too
  // nnn_est_annual: positiveNumber().when("lease_structure", {
  //   is: "Triple Net",
  //   then: (s) => s.required("Estimated NNN (Annual) is required"),
  //   otherwise: (s) => s.optional(),
  // }),
  base_rent_schedule: Yup.string().required("Base rent is required"),
  // base_rent_schedule_rows is allowed to be empty; if you need rows, add a .min(1)
  base_rent_schedule_rows: Yup.array()
    .of(
      Yup.object({
        period: Yup.string().optional(),
        monthly_rent: asNumber().optional(),
        rate_per_sf_year: asNumber().optional(),
      })
    )
    .optional(),
});

/* ==================================
   Step 5: Operations & Maintenance
   ==================================
   (Only the *maintenance responsibility* radios live here.)
*/
const step5Schema = Yup.object({
  maintenance_structural: Yup.string().required("Structural maintenance responsibility is required"),
  maintenance_non_structural: Yup.string().required("Non-structural maintenance responsibility is required"),
  maintenance_hvac: Yup.string().required("HVAC maintenance responsibility is required"),
  maintenance_plumbing: Yup.string().required("Plumbing maintenance responsibility is required"),
  maintenance_electrical: Yup.string().required("Electrical maintenance responsibility is required"),
  maintenance_common_areas: Yup.string().required("Common areas maintenance responsibility is required"),
  maintenance_utilities: Yup.string().required("Utilities maintenance responsibility is required"),
  maintenance_special_equipment: Yup.string().required("Special equipment maintenance responsibility is required"),
});

/* ============================================
   Step 6: Rights, Options & Conditions
   ============================================ */
const step6Schema = Yup.object({
  permitted_use: Yup.string().required("Permitted use is required"),

  prohibited_custom: Yup.boolean(),
  prohibited_uses: Yup.string().when("prohibited_custom", {
    is: true,
    then: (s) => s.required("Prohibited uses are required when custom option is selected"),
    otherwise: (s) => s.optional(),
  }),

  exclusive_requested: Yup.string(),
  exclusive_description: Yup.string().when("exclusive_requested", {
    is: "Yes",
    then: (s) => s.required("Exclusive description is required"),
    otherwise: (s) => s.optional(),
  }),

  cotenancy_applicable: Yup.boolean(),
  cotenancy_opening: Yup.string().when("cotenancy_applicable", {
    is: true,
    then: (s) => s.required("Opening co-tenancy is required"),
    otherwise: (s) => s.optional(),
  }),
  cotenancy_ongoing: Yup.string().when("cotenancy_applicable", {
    is: true,
    then: (s) => s.required("Ongoing co-tenancy is required"),
    otherwise: (s) => s.optional(),
  }),
  cotenancy_remedies: Yup.string().when("cotenancy_applicable", {
    is: true,
    then: (s) => s.required("Co-tenancy remedies are required"),
    otherwise: (s) => s.optional(),
  }),

  rofr_yes: Yup.string(),
  // rofr_scope: Yup.string().when("rofr_yes", {
  //   is: "Yes",
  //   then: (s) => s.required("ROFR scope is required"),
  //   otherwise: (s) => s.optional(),
  // }),

  ltp_yes: Yup.string(),
  ltp_terms_window_days: wholeNumber().when("ltp_yes", {
    is: "Yes",
    then: (s) =>
      s
        .required("Please enter how many days the tenant has to exercise the lease-to-purchase option")
        .moreThan(0, "Lease-to-purchase option days must be greater than 0"),
    otherwise: (s) => s.optional(),
  }),
  cure_period_days: wholeNumber().min(0, "Eviction cure period cannot be negative").optional(),

  non_disturbance_required: Yup.string(),
  nondisturbance_condition: Yup.string().when("non_disturbance_required", {
    is: "Yes",
    then: (s) => s.required("Non-disturbance condition is required"),
    otherwise: (s) => s.optional(),
  }),
});

/* ==============================
   Export by step
   ============================== */
export const LEASE_VALIDATION_SCHEMAS = {
  1: step1Schema,
  2: step2Schema,
  3: step3Schema,
  4: step4Schema, // includes Operating Expenses/NNN validations
  5: step5Schema,
  6: step6Schema,
  7: Yup.object(), // Review step has no validation
};
