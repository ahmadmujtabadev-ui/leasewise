
/* eslint-disable @typescript-eslint/no-explicit-any */

// import { LeaseFormValues } from "@/types/lease";
import { LEASE_INITIAL_VALUES } from "@/types/lease";

const toBool = (v: any) =>
  v === true ||
  v === 1 ||
  (typeof v === "string" && ["yes", "true", "1"].includes(v.toLowerCase()));

const toDateInput = (s?: string | null) =>
  s ? new Date(s).toISOString().slice(0, 10) : "";

export function mapLeaseApiToForm(api: any): any {
  const d = api?.lease_data ?? api ?? {};

  const bi = d.BASIC_INFORMATION ?? {};
  const pp = d.PREMISES_PROPERTY_DETAILS ?? {};
  const tt = d.TERM_TIMING_TRIGGERS ?? {};
  const re = d.RENT_ECONOMICS ?? {};
  const om = d.OPERATIONS_MAINTENANCE ?? {};
  const rc = d.RIGHTS_OPTIONS_CONDITIONS ?? {};
  const am = d.ADMIN_MISC ?? {};

  const insurance = om.insurance ?? {};
  const cgl = insurance.cgl ?? {};
  const workers = insurance.workers_comp ?? {};
  const liquor = insurance.liquor_liability ?? {};

  const apiOutdoorSize = Number(pp.outdoor_size ?? 0);

  const apiHasExtraSpace = (v: any) =>
    v === true ||
    v === 1 ||
    (typeof v === "string" && ["yes", "true", "1"].includes(v.toLowerCase()));

  const getParty = (obj: any) => obj?.label ?? obj?.party ?? "";

  const rawGuarantors = Array.isArray(bi?.guarantors) ? bi.guarantors : [];
  const guarantors = rawGuarantors
    .map((g: any) => ({
      name: String(g?.name ?? ""),
      address: String(g?.address ?? ""),
      ssn: String(g?.SSN ?? ""),
      email: String(g?.Email ?? ""),
      phone: String(g?.Phone ?? ""),
      driver_license_number: String(g?.Driver_license_number ?? ""),
      indiviual_name: String(g?.Individual_Name ?? ""),
      continuing_Guaranty: String(g?.Continuing_Guaranty ?? ""),
    }))
    .filter((g: any) => g.name.trim() || g.address.trim());

  return {
    ...LEASE_INITIAL_VALUES,

    guarantors: guarantors.length
      ? guarantors
      : LEASE_INITIAL_VALUES.guarantors ?? [],

    // BASIC INFORMATION
    title: bi.title ?? "",
    addFileNumber: toBool(bi.addFileNumber),
    lease_type: bi.lease_type ?? "",
    lease_type_other: bi.lease_type_other ?? "",
    tenant_trade_name: bi.tenant_trade_name ?? "",

    landlordId: "",
    landlordName: bi.landlord_legal_name ?? "",
    landlordEmail: bi.landlord_notice_email ?? "",
    tenantId: "",
    tenantName: bi.tenant_legal_name ?? "",
    tenantEmail: bi.tenant_notice_email ?? "",
    landlord_address_S1: bi.landlord_notice_address_1 ?? "",
    landlord_address_S2: bi.landlord_notice_address_2 ?? "",
    landlord_city: bi.landlord_city ?? "",
    landlord_state: bi.landlord_state ?? "",
    landlord_zip: String(bi.landlord_zip ?? ""),
    tenant_address_S1: bi.tenant_notice_address_1 ?? "",
    tenant_address_S2: bi.tenant_notice_address_2 ?? "",
    tenant_city: bi.tenant_city ?? "",
    tenant_state: bi.tenant_state ?? "",
    tenant_zip: String(bi.tenant_zip ?? ""),

    // PREMISES / PROPERTY
    premisses_property_address_S1: pp.property_address_line1 ?? "",
    premisses_property_address_S2: pp.property_address_line2 ?? "",
    premisses_property_city: pp.property_city ?? "",
    premisses_property_state: pp.property_state ?? "",
    premisses_property_zip: String(pp.property_zip ?? ""),
    rentable_sf: String(pp.rentable_sf ?? ""),
    property_size: String(pp.property_size ?? ""),

    hasExtraSpace: apiHasExtraSpace(pp.has_extra_space) || apiOutdoorSize > 0,
    outdoor_size: apiOutdoorSize ? String(apiOutdoorSize) : "",
    exclusive_parking_spaces: apiHasExtraSpace(pp.exclusive_parking_spaces),
    reserved_spaces: String(pp.reserved_spaces ?? ""),

    // TERM / TIMING
    initial_term_years: String(tt.initial_term_years ?? ""),
    delivery_condition: tt.delivery_condition ?? "",
    commencement_trigger: tt.commencement_trigger ?? "",
    commencement_date_certain: toDateInput(tt.commencement_date_certain),
    rent_commencement_offset_days: String(tt.rent_commencement_offset_days ?? ""),

    // RENT / ECONOMICS
    rent_type: re.rent_type ?? "",
    base_rent_schedule: String(re.base_rent_schedule ?? ""),
    monthly_rent: String(re.monthly_rent ?? ""),
    security_deposit: String(re.security_deposit ?? ""),
    prepaid_rent: String(re.prepaid_rent ?? ""),
    late_fee: String(re.late_fee ?? ""),
    grace_period: String(re.grace_period ?? ""),
    percentage_lease_percent: String(re.percentage_lease_percent ?? ""),
    schedule_basis:
      re.schedule_basis === "$/SF/month" || re.schedule_basis === "$/SF/yr"
        ? re.schedule_basis
        : "$/SF/month",
    base_rent_schedule_rows: Array.isArray(re.base_rent_schedule_rows)
      ? re.base_rent_schedule_rows.map((row: any) => ({
          period: row?.period ?? "",
          period_unit: row?.period_unit ?? "Years",
          period_from: String(row?.period_from ?? ""),
          period_to: String(row?.period_to ?? ""),
          monthly_rent: String(row?.monthly_rent ?? ""),
          rate_per_sf_month: String(row?.rate_per_sf_month ?? ""),
          rate_per_sf_year: String(row?.rate_per_sf_year ?? ""),
        }))
      : [],

    // OPERATIONS / MAINTENANCE
    lease_structure: om.lease_structure ?? "",
    gross_estimate_amount: String(om.gross_estimate_amount ?? ""),
    tenant_pro_rata_share: String(om.tenant_pro_rata_share ?? ""),

    isTaxes: toBool(om.isTaxes),
    taxes_per_sf: String(om.taxes_per_sf ?? ""),

    isCam: toBool(om.isCam),
    cam_per_sf: String(om.cam_per_sf ?? ""),

    isInsurance: toBool(om.isInsurance),
    insurance_per_sf: String(om.insurance_per_sf ?? ""),

    audit_right: toBool(om.audit_right),
    grease_trap: toBool(om.grease_trap),

    insurance_party_cgl: getParty(cgl),
    insurance_limit_cgl: cgl.limit ?? "1M/2M",

    insurance_party_workers_comp: getParty(workers),
    insurance_limit_workers_comp: workers.limit ?? "",

    insurance_party_liquor_liability: getParty(liquor),
    insurance_limit_liquor_liability: liquor.limit ?? "",

    maintenance_structural: om.maintenance_structural ?? "",
    maintenance_non_structural: om.maintenance_non_structural ?? "",
    maintenance_hvac: om.maintenance_hvac ?? "",
    maintenance_plumbing: om.maintenance_plumbing ?? "",
    maintenance_electrical: om.maintenance_electrical ?? "",
    maintenance_common_areas: om.maintenance_common_areas ?? "",
    maintenance_utilities: om.maintenance_utilities ?? "",
    maintenance_special_equipment: om.maintenance_special_equipment ?? "",

    hvac_contract_required: toBool(om.hvac_contract_required),
    hvac_contract_months: String(om.hvac_contract_months ?? ""),
    service_hours: om.service_hours ?? "",
    vent_hood: toBool(om.vent_hood),
    utilities: Array.isArray(om.utilities) ? om.utilities : [],
    utility_responsibility: om.utility_responsibility ?? "",

    // RIGHTS / OPTIONS / CONDITIONS
    permitted_use: rc.permitted_use ?? "",
    prohibited_custom: toBool(rc.prohibited_custom),
    prohibited_uses: rc.prohibited_uses ?? "",
    operating_hours: rc.operating_hours ?? "",
    exclusive_requested: rc.exclusive_requested ?? "",
    exclusive_description: rc.exclusive_description ?? "",
    cotenancy_applicable: toBool(rc.cotenancy_applicable),
    cotenancy_opening: rc.cotenancy_opening ?? "",
    cotenancy_ongoing: rc.cotenancy_ongoing ?? "",
    cotenancy_remedies: rc.cotenancy_remedies ?? "",

    rentEscalationType: "percent",
    rentEscalationPercent: "",

    includeRenewalOption: toBool(rc.include_renewal_option),
    renewalOptionsCount: String(rc.renewal_options_count ?? ""),
    renewalYears: String(rc.renewal_years ?? ""),

    rofr_yes: rc.rofr_yes ?? "",
    rofr_scope: String(rc.Right_of_first_refusal_term_window ?? ""),

    ltp_yes: toBool(rc.LeaseToPurchase) ? "Yes" : "No",
    ltp_terms_window_days: String(rc.Lease_to_purchase_term_window_months ?? ""),
    ltp_notes: rc.noteLeasetoPurchase ?? "",
    cure_period_days: String(rc.cure_period_days ?? ""),

    snda_required: toBool(rc.snda_required),

    // ADMIN / MISC
    exhibits: Array.isArray(am.exhibits) ? am.exhibits : [],
    confidentiality_required: Boolean(
      am.confidentiality_required ?? toBool(rc.confidentiality_lease_terms)
    ),
    exhibit_data_id: am.exhibit_data_id ?? "",
  };
}

// /* eslint-disable @typescript-eslint/no-explicit-any */

// // import { LeaseFormValues } from "@/types/lease";
// import { LEASE_INITIAL_VALUES } from "@/types/lease";

// const toBool = (v: any) =>
//   v === true ||
//   v === 1 ||
//   (typeof v === "string" && ["yes", "true", "1"].includes(v.toLowerCase()));

// const toDateInput = (s?: string | null) =>
//   s ? new Date(s).toISOString().slice(0, 10) : "";

// export function mapLeaseApiToForm(api: any): any {
//   // ✅ FIX 1: payload can be { lease_data: {...} } OR directly the lease object
//   const d = api?.lease_data ?? api ?? {};

//   const bi = d.BASIC_INFORMATION ?? {};
//   const pp = d.PREMISES_PROPERTY_DETAILS ?? {};
//   const tt = d.TERM_TIMING_TRIGGERS ?? {};
//   const re = d.RENT_ECONOMICS ?? {};
//   const om = d.OPERATIONS_MAINTENANCE ?? {};
//   const rc = d.RIGHTS_OPTIONS_CONDITIONS ?? {};
//   const am = d.ADMIN_MISC ?? {};

//   const insurance = om.insurance ?? {};
//   const cgl = insurance.cgl ?? {};
//   const workers = insurance.workers_comp ?? {};
//   const liquor = insurance.liquor_liability ?? {};

//   const apiOutdoorSize = Number(pp.outdoor_size ?? 0);
//   const apiHasExtraSpace = (v: any) =>
//     v === true ||
//     v === 1 ||
//     (typeof v === "string" && ["yes", "true", "1"].includes(v.toLowerCase()));

//   const getParty = (obj: any) => obj?.label ?? obj?.party ?? "";

//   // ✅ FIX 2: Map guarantors into Formik field "guarantors"
//   const rawGuarantors = Array.isArray(bi?.guarantors) ? bi.guarantors : [];
//   const guarantors = rawGuarantors
//     .map((g: any) => ({
//       name: String(g?.name ?? ""),
//       address: String(g?.address ?? ""),
//       ssn: String(g?.SSN),
//       email: String(g?.Email),
//       phone: String(g?.Phone),
//       driver_license_number: String(g?.Driver_license_number),
//       indiviual_name: String(g?.Individual_Name),
//       continuing_Guaranty:String(g?.Continuing_Guaranty)
//     }))
//     .filter((g: any) => g.name.trim() || g.address.trim());

//   return {
//     ...LEASE_INITIAL_VALUES,

//     // ✅ IMPORTANT: set guarantors here
//     guarantors: guarantors.length ? guarantors : LEASE_INITIAL_VALUES.guarantors ?? [],

//     // BASIC INFORMATION
//     title: bi.title ?? "",
//     addFileNumber: toBool(bi.addFileNumber),
//     lease_type: bi.lease_type ?? "",
//     lease_type_other: bi.lease_type_other ?? "",
//     tenant_trade_name: bi.tenant_trade_name ?? "",

//     landlordId: "",
//     landlordName: bi.landlord_legal_name ?? "",
//     landlordEmail: bi.landlord_notice_email ?? "",
//     tenantId: "",
//     tenantName: bi.tenant_legal_name ?? "",
//     tenantEmail: bi.tenant_notice_email ?? "",
//     landlord_address_S1: bi.landlord_notice_address_1 ?? "",
//     landlord_address_S2: bi.landlord_notice_address_2 ?? "",
//     landlord_city: bi.landlord_city ?? "",
//     landlord_state: bi.landlord_state ?? "",
//     landlord_zip: String(bi.landlord_zip ?? ""),
//     tenant_address_S1: bi.tenant_notice_address_1 ?? "",
//     tenant_address_S2: bi.tenant_notice_address_2 ?? "",
//     tenant_city: bi.tenant_city ?? "",
//     tenant_state: bi.tenant_state ?? "",
//     tenant_zip: String(bi.tenant_zip ?? ""),

//     // PREMISES / PROPERTY
//     premisses_property_address_S1: pp.property_address_line1 ?? "",
//     premisses_property_address_S2: pp.property_address_line2 ?? "",
//     premisses_property_city: pp.property_city ?? "",
//     premisses_property_state: pp.property_state ?? "",
//     premisses_property_zip: String(pp.property_zip ?? ""),
//     rentable_sf: String(pp.rentable_sf ?? ""),
//     property_size: pp.property_size ?? "",

//     hasExtraSpace: apiHasExtraSpace(pp.has_extra_space) || apiOutdoorSize > 0,
//     outdoor_size: apiOutdoorSize ? String(apiOutdoorSize) : "",
//     exclusive_parking_spaces: apiHasExtraSpace(pp.exclusive_parking_spaces),
//     reserved_spaces: String(pp.reserved_spaces ?? ""),

//     // TERM / TIMING
//     initial_term_years: String(tt.initial_term_years ?? ""),
//     delivery_condition: tt.delivery_condition ?? "",
//     commencement_trigger: tt.commencement_trigger ?? "",
//     commencement_date_certain: toDateInput(tt.commencement_date_certain),
//     rent_commencement_offset_days: String(tt.rent_commencement_offset_days ?? ""),

//     // RENT / ECONOMICS
//     rent_type: re.rent_type ?? "",
//     base_rent_schedule: String(re.base_rent_schedule ?? ""),
//     monthly_rent: String(re.monthly_rent ?? ""),
//     security_deposit: String(re.security_deposit ?? ""),
//     prepaid_rent: String(re.prepaid_rent ?? ""),
//     percentage_lease_percent: String(re.percentage_lease_percent ?? ""),
//     schedule_basis: re.schedule_basis ?? "Monthly",
//     base_rent_schedule_rows: re.base_rent_schedule_rows ?? [],

//     // OPERATIONS / MAINTENANCE
//     lease_structure: om.lease_structure ?? "",
//     gross_estimate_amount: Number(om.gross_estimate_amount ?? 0),

//     cam_covers_taxes_insurance:
//       om.cam_covers_taxes_insurance === true
//         ? "Yes"
//         : om.cam_covers_taxes_insurance === false
//           ? "No"
//           : "",

//     est_cam_per_sf: String(om.est_cam_per_sf ?? ""),
//     est_taxes_per_sf: String(om.est_taxes_per_sf ?? ""),
//     nnn_est_annual: String(om.nnn_est_annual ?? ""),
//     audit_right: toBool(om.audit_right),

//     grease_trap: toBool(om.grease_trap),

//     insurance_party_cgl: getParty(cgl),
//     insurance_limit_cgl: cgl.limit ?? "",

//     insurance_party_workers_comp: getParty(workers),
//     insurance_limit_workers_comp: workers.limit ?? "",

//     insurance_party_liquor_liability: getParty(liquor),
//     insurance_limit_liquor_liability: liquor.limit ?? "",

//     maintenance_structural: om.maintenance_structural ?? "",
//     maintenance_non_structural: om.maintenance_non_structural ?? "",
//     maintenance_hvac: om.maintenance_hvac ?? "",
//     maintenance_plumbing: om.maintenance_plumbing ?? "",
//     maintenance_electrical: om.maintenance_electrical ?? "",
//     maintenance_common_areas: om.maintenance_common_areas ?? "",
//     maintenance_utilities: om.maintenance_utilities ?? "",
//     maintenance_special_equipment: om.maintenance_special_equipment ?? "",

//     hvac_contract_required: toBool(om.hvac_contract_required),
//     hvac_contract_months: String(om.hvac_contract_months ?? ""),
//     service_hours: om.service_hours ?? "",
//     vent_hood: toBool(om.vent_hood),
//     utilities: om.utilities ?? [],
//     utility_responsibility: om.utility_responsibility ?? "",

//     // RIGHTS / OPTIONS / CONDITIONS
//     permitted_use: rc.permitted_use ?? "",
//     prohibited_custom: toBool(rc.prohibited_custom),
//     prohibited_uses: rc.prohibited_uses ?? "",
//     operating_hours: rc.operating_hours ?? "",
//     exclusive_requested: rc.exclusive_requested ?? "",
//     exclusive_description: rc.exclusive_description ?? "",
//     cotenancy_applicable: toBool(rc.cotenancy_applicable),
//     cotenancy_opening: rc.cotenancy_opening ?? "",
//     cotenancy_ongoing: rc.cotenancy_ongoing ?? "",
//     cotenancy_remedies: rc.cotenancy_remedies ?? "",

//     rentEscalationType: "percent",
//     rentEscalationPercent: "",

//     includeRenewalOption: toBool(rc.include_renewal_option),
//     renewalOptionsCount: String(rc.renewal_options_count ?? ""),
//     renewalYears: String(rc.renewal_years ?? ""),

//     rofr_yes: rc.rofr_yes ?? "",

//     // NOTE: your payload uses Right_of_first_refusal_term_window
//     rofr_scope: String(rc.Right_of_first_refusal_term_window ?? ""),

//     ltp_yes: toBool(rc.LeaseToPurchase) ? "Yes" : "No",
//     ltp_terms_window_days: String(rc.Lease_to_purchase_term_window_months ?? ""),
//     ltp_notes: rc.noteLeasetoPurchase ?? "",

//     snda_required: toBool(rc.snda_required),

//     // ADMIN / MISC
//     exhibits: am.exhibits ?? [],
//     confidentiality_required: Boolean(am.confidentiality_required ?? toBool(rc.confidentiality_lease_terms)),
//     exhibit_data_id: am.exhibit_data_id ?? "",
//   };
// }
