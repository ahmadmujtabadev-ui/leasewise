/* eslint-disable @typescript-eslint/no-explicit-any */

// import { CustomInsurance } from "@/constants/formData";
// import { LeaseFormValues } from "@/types/lease";

// const safeStr = (v: any) => (v == null ? "" : String(v).trim());
// // const safeNumStr = (v: any) => (v == null ? "" : String(v));
// // const boolToYesNo = (v: any) => (v === true ? "Yes" : "No");

// const makeId = () => {
//   const g: any = globalThis as any;
//   if (g?.crypto?.randomUUID) return `custom_${g.crypto.randomUUID()}`;
//   return `custom_${Date.now()}_${Math.random().toString(16).slice(2)}`;
// };

// const normalizeCustomLimitForUI = (raw: string) => {
//   const v = safeStr(raw);

//   const allowed = new Set(["1M", "2M", "5M", "10M", "n/a", "custom"]);

//   if (allowed.has(v)) return { limit: v, customLimitValue: "" };

//   if (v) return { limit: "custom", customLimitValue: v };

//   return { limit: "", customLimitValue: "" };
// };

// export function getLeaseDataFromApi(input: any) {
//   return (
//     input?.data?.lease_data ??
//     input?.lease_data ??
//     input?.data ??
//     input ??
//     {}
//   );
// }

// export function hydrateCustomInsuranceFromApi(input: any): CustomInsurance[] {
//   const lease = getLeaseDataFromApi(input);

//   const apiCustom =
//     lease?.OPERATIONS_MAINTENANCE?.insurance?.custom ??
//     lease?.OPERATIONS_MAINTENANCE?.insurance_requirements?.custom ??
//     lease?.insurance?.custom ??
//     [];

//   if (!Array.isArray(apiCustom) || apiCustom.length === 0) return [];

//   return apiCustom
//     .map((row: any) => {
//       const label = safeStr(row?.label);
//       const rawLimit = safeStr(row?.limit);

//       if (!label || !rawLimit) return undefined;

//       const { limit, customLimitValue } = normalizeCustomLimitForUI(rawLimit);
//       return {
//         ...(row?.id ? { id: safeStr(row.id) } : { id: makeId() }),
//         label,
//         limit,
//         customLimitValue,
//       } as any;
//     })
//     .filter(Boolean) as any;
// }

// export function hydrateLeaseFormValuesFromApi(
//   apiResponse: any,
//   baseValues?: Partial<LeaseFormValues>
// ): LeaseFormValues {
//   const lease = getLeaseDataFromApi(apiResponse);

//   const basic = lease?.BASIC_INFORMATION ?? {};
//   const premises = lease?.PREMISES_PROPERTY_DETAILS ?? {};
//   const term = lease?.TERM_TIMING_TRIGGERS ?? {};
//   const rent = lease?.RENT_ECONOMICS ?? {};
//   const ops = lease?.OPERATIONS_MAINTENANCE ?? {};
//   const insurance = ops?.insurance ?? {};
//   const rights = lease?.RIGHTS_OPTIONS_CONDITIONS ?? {};
//   const admin = lease?.ADMIN_MISC ?? {};

//   const customInsurance = hydrateCustomInsuranceFromApi(apiResponse);

//   const hydrated: any = {
//     ...(baseValues ?? {}),

//     title: safeStr(basic.title),
//     addFileNumber: false, 
//     lease_type: safeStr(basic.lease_type),
//     lease_type_other: safeStr(basic.lease_type_other),
//     tenant_trade_name: safeStr(basic.tenant_trade_name),

//     landlordName: safeStr(basic.landlord_legal_name),
//     landlordEmail: safeStr(basic.landlord_notice_email),
//     landlord_address_S1: safeStr(basic.landlord_notice_address_1),
//     landlord_address_S2: safeStr(basic.landlord_notice_address_2),
//     landlord_city: safeStr(basic.landlord_city),
//     landlord_state: safeStr(basic.landlord_state),
//     landlord_zip: safeNumStr(basic.landlord_zip),

//     tenantName: safeStr(basic.tenant_legal_name),
//     tenantEmail: safeStr(basic.tenant_notice_email),
//     tenant_address_S1: safeStr(basic.tenant_notice_address_1),
//     tenant_address_S2: safeStr(basic.tenant_notice_address_2),
//     tenant_city: safeStr(basic.tenant_city),
//     tenant_state: safeStr(basic.tenant_state),
//     tenant_zip: safeNumStr(basic.tenant_zip),

//     // ---- PREMISES ----
//     premisses_property_address_S1: safeStr(premises.property_address_line1),
//     premisses_property_address_S2: safeStr(premises.property_address_line2),
//     premisses_property_city: safeStr(premises.property_city),
//     premisses_property_state: safeStr(premises.property_state),
//     premisses_property_zip: safeNumStr(premises.property_zip),

//     rentable_sf: safeNumStr(premises.rentable_sf),
//     property_size: premises.property_size ?? "",
//     hasExtraSpace: !!premises.has_extra_space,
//     outdoor_size: safeNumStr(premises.outdoor_size),

//     exclusive_parking_spaces: !!premises.exclusive_parking_spaces,
//     reserved_spaces: safeNumStr(premises.reserved_spaces),

//     // ---- TERM ----
//     initial_term_years: safeNumStr(term.initial_term_years),
//     delivery_condition: safeStr(term.delivery_condition),
//     commencement_trigger: safeStr(term.commencement_trigger),
//     commencement_date_certain: safeStr(term.commencement_date_certain),
//     rent_commencement_offset_days: safeNumStr(term.rent_commencement_offset_days),

//     // ---- RENT ----
//     base_rent_schedule: safeStr(rent.base_rent_schedule),
//     schedule_basis: safeStr(rent.schedule_basis),
//     rent_type: safeStr(rent.rent_type),
//     monthly_rent: safeNumStr(rent.monthly_rent),
//     percentage_lease_percent: safeNumStr(rent.percentage_lease_percent),
//     security_deposit: safeNumStr(rent.security_deposit),
//     prepaid_rent: safeNumStr(rent.prepaid_rent),
//     base_rent_schedule_rows: Array.isArray(rent.base_rent_schedule_rows)
//       ? rent.base_rent_schedule_rows
//       : [],

//     // ---- OPS ----
//     lease_structure: safeStr(ops.lease_structure),
//     gross_estimate_amount: safeStr(ops.gross_estimate_amount),
//     audit_right: !!ops.audit_right,

//     cam_covers_taxes_insurance:
//       typeof ops.cam_covers_taxes_insurance === "boolean"
//         ? boolToYesNo(ops.cam_covers_taxes_insurance)
//         : safeStr(ops.cam_covers_taxes_insurance),

//     est_cam_per_sf: safeNumStr(ops.est_cam_per_sf),
//     est_taxes_per_sf: safeNumStr(ops.est_taxes_per_sf),
//     nnn_est_annual: safeNumStr(ops.nnn_est_annual),

//     // Maintenance
//     maintenance_structural: safeStr(ops.maintenance_structural),
//     maintenance_non_structural: safeStr(ops.maintenance_non_structural),
//     maintenance_hvac: safeStr(ops.maintenance_hvac),
//     maintenance_plumbing: safeStr(ops.maintenance_plumbing),
//     maintenance_electrical: safeStr(ops.maintenance_electrical),
//     maintenance_common_areas: safeStr(ops.maintenance_common_areas),
//     maintenance_utilities: safeStr(ops.maintenance_utilities),
//     maintenance_special_equipment: safeStr(ops.maintenance_special_equipment),

//     hvac_contract_required: !!ops.hvac_contract_required,
//     hvac_contract_months: safeNumStr(ops.hvac_contract_months),

//     service_hours: safeStr(ops.service_hours),
//     vent_hood: !!ops.vent_hood,
//     grease_trap: !!ops.grease_trap,
//     utilities: Array.isArray(ops.utilities) ? ops.utilities : [],
//     utility_responsibility: safeStr(ops.utility_responsibility),

//     // ---- ✅ Insurance FLAT fields (these drive your InsuranceRow components) ----
//     insurance_limit_cgl: safeStr(insurance?.cgl?.limit),
//     insurance_limit_workers_comp: safeStr(insurance?.workers_comp?.limit),
//     insurance_limit_liquor_liability: safeStr(insurance?.liquor_liability?.limit),
//     insurance_limit_property_insurance: safeStr(insurance?.property_insurance?.limit),
//     insurance_limit_umbrella: safeStr(insurance?.umbrella?.limit),

//     insurance_party_cgl: safeStr(insurance?.cgl?.party),
//     insurance_party_workers_comp: safeStr(insurance?.workers_comp?.party),
//     insurance_party_liquor_liability: safeStr(insurance?.liquor_liability?.party),
//     insurance_party_property_insurance: safeStr(insurance?.property_insurance?.party),
//     insurance_party_umbrella: safeStr(insurance?.umbrella?.party),

//     // ---- ✅ THIS is what your custom UI must render ----
//     customInsurance,

//     // ---- RIGHTS ----
//     permitted_use: safeStr(rights.permitted_use),
//     prohibited_custom: !!rights.prohibited_custom,
//     prohibited_uses: safeStr(rights.prohibited_uses),
//     operating_hours: safeStr(rights.operating_hours),
//     exclusive_requested: safeStr(rights.exclusive_requested),
//     exclusive_description: safeStr(rights.exclusive_description),

//     cotenancy_applicable: !!rights.cotenancy_applicable,
//     cotenancy_opening: safeStr(rights.cotenancy_opening),
//     cotenancy_ongoing: safeStr(rights.cotenancy_ongoing),
//     cotenancy_remedies: safeStr(rights.cotenancy_remedies),

//     includeRenewalOption: !!rights.include_renewal_option,
//     renewalOptionsCount: safeNumStr(rights.renewal_options_count),
//     renewalYears: safeNumStr(rights.renewal_years),

//     rofr_yes: safeStr(rights.rofr_yes),
//     rofr_scope: safeStr(rights.Right_of_first_refusal_term_window),

//     ltp_yes: rights.LeaseToPurchase ? "Yes" : "No",
//     ltp_terms_window_days: safeNumStr(rights.Lease_to_purchase_term_window_months),
//     ltp_notes: safeStr(rights.noteLeasetoPurchase),

//     snda_required: !!rights.snda_required,

//     // ---- ADMIN ----
//     confidentiality_required: !!admin.confidentiality_required,
//     exhibits: Array.isArray(admin.exhibits) ? admin.exhibits : [],
//   };

//   return hydrated as LeaseFormValues;
// }

// type MiscRow = { label?: any; value?: any };

// // accepts either array (new UI) or object (old / server)
// const normalizeMiscToObject = (misc: any) => {
// // if already object like { "item 1": "x" }
// if (misc && typeof misc === "object" && !Array.isArray(misc)) {
// const cleaned: Record<string, string> = {};
// for (const [k, v] of Object.entries(misc)) {
// const key = String(k ?? "").trim();
// const val = String(v ?? "").trim();
// if (!key || !val) continue;
// cleaned[key] = val;
// }
// return Object.keys(cleaned).length ? cleaned : undefined;
// }


// // array like [{label,value}]
// if (!Array.isArray(misc)) return undefined;


// const out: Record<string, string> = {};
// misc.forEach((row: MiscRow, idx: number) => {
// const labelRaw = row?.label ?? `item ${idx + 1}`;
// const key = String(labelRaw ?? "").trim();
// const val = String(row?.value ?? "").trim();
// if (!key || !val) return;
// out[key] = val; // if duplicate labels, later one overwrites
// });


// return Object.keys(out).length ? out : undefined;
// };
// // normalizeLease.ts
// export function normalizeLease(values: any, id?: string) {
//   const n = (v: any) =>
//     v === "" || v == null ? undefined : isNaN(Number(v)) ? undefined : Number(v);

//   const s = (v: any) => {
//     const str = v === "" || v == null ? undefined : String(v).trim();
//     return str ? str : undefined;
//   };

//   const b = (v: any) => v === true || v === "true" || v === "Yes";

//   const miscObj = normalizeMiscToObject((values as any).miscellaneous);
//   const arr = (v: any) =>
//     Array.isArray(v) ? v.filter((x) => x !== "" && x != null) : undefined;

//   const capitalize = (str: string | undefined) =>
//     !str ? undefined : str.charAt(0).toUpperCase() + str.slice(1);

//   const isModGross = values.lease_structure === "Modified Gross";
//   const isNNN = values.lease_structure === "Triple Net";
//   const showPassThrough = isModGross || isNNN;

//   type InsuranceKey =
//     | "cgl"
//     | "workers_comp"
//     | "liquor_liability"
//     | "property_insurance"
//     | "umbrella";

//   const insuranceLimitField: Record<InsuranceKey, string> = {
//     cgl: "insurance_limit_cgl",
//     workers_comp: "insurance_limit_workers_comp",
//     liquor_liability: "insurance_limit_liquor_liability",
//     property_insurance: "insurance_limit_property_insurance",
//     umbrella: "insurance_limit_umbrella",
//   };

//   const insuranceCustomField: Record<InsuranceKey, string> = {
//     cgl: "insurance_custom_limit_cgl",
//     workers_comp: "insurance_custom_limit_workers_comp",
//     liquor_liability: "insurance_custom_limit_liquor_liability",
//     property_insurance: "insurance_custom_limit_property_insurance",
//     umbrella: "insurance_custom_limit_umbrella",
//   };

//   const insurancePartyField: Record<InsuranceKey, string> = {
//     cgl: "insurance_party_cgl",
//     workers_comp: "insurance_party_workers_comp",
//     liquor_liability: "insurance_party_liquor_liability",
//     property_insurance: "insurance_party_property_insurance",
//     umbrella: "insurance_party_umbrella",
//   };

//   const getInsLimit = (k: InsuranceKey) => {
//     const base = s((values as any)[insuranceLimitField[k]]);
//     if (!base || base === "n/a") return undefined;
//     if (base === "custom") return s((values as any)[insuranceCustomField[k]]) || undefined;
//     return base;
//   };

//   const getInsParty = (k: InsuranceKey) => s((values as any)[insurancePartyField[k]]) || undefined;

//   const insuranceObj: any = {};
//   const cglLimit = getInsLimit("cgl");
//   if (cglLimit) insuranceObj.cgl = { limit: cglLimit, party: getInsParty("cgl") };

//   const wcLimit = getInsLimit("workers_comp");
//   if (wcLimit) insuranceObj.workers_comp = { limit: wcLimit, party: getInsParty("workers_comp") };

//   const liquorLimit = getInsLimit("liquor_liability");
//   if (liquorLimit) insuranceObj.liquor_liability = { limit: liquorLimit, party: getInsParty("liquor_liability") };

//   const propLimit = getInsLimit("property_insurance");
//   if (propLimit) insuranceObj.property_insurance = { limit: propLimit, party: getInsParty("property_insurance") };

//   const umbLimit = getInsLimit("umbrella");
//   if (umbLimit) insuranceObj.umbrella = { limit: umbLimit, party: getInsParty("umbrella") };

//   // Custom insurance rows
//   const customIns = (values as any).customInsurance as any[] | undefined;
//   if (Array.isArray(customIns) && customIns.length) {
//     const normalizedCustom = customIns
//       .map((ci) => {
//         const label = s(ci?.label);
//         if (!label) return undefined;

//         const baseLimit = s(ci?.limit);
//         if (!baseLimit || baseLimit === "n/a") return undefined;

//         const limit = baseLimit === "custom" ? s(ci?.customLimitValue) || undefined : baseLimit;
//         if (!limit) return undefined;

//         return { label, limit };
//       })
//       .filter(Boolean);

//     if (normalizedCustom.length) insuranceObj.custom = normalizedCustom;
//   }

//   // -------------------- GUARANTORS NORMALIZATION (ENHANCED) --------------------
//   const rawGuarantors = (values as any).guarantors as Array<{
//     name?: any;
//     address?: any;
//     ssn?: any;
//     email?: any;
//     phone?: any;
//     driver_license_number?: any;
//     individual_name?: any;
//     continuing_guaranty?: any;
//   }> | undefined;

//   const normalizedGuarantors =
//   Array.isArray(rawGuarantors) && rawGuarantors.length
//     ? rawGuarantors
//         .map((g) => {
//           const name = s(g?.name);
//           const address = s(g?.address);
//           const ssn = s(g?.ssn);
//           const email = s(g?.email);
//           const phone = s(g?.phone);
//           const driver_license_number = s(g?.driver_license_number);
//           const individual_name = s(g?.individual_name);
//           const continuing_guaranty = b(g?.continuing_guaranty);

//           // Ignore fully empty row
//           if (
//             !name &&
//             !address &&
//             !ssn &&
//             !email &&
//             !phone &&
//             !driver_license_number &&
//             !individual_name &&
//             !continuing_guaranty
//           ) {
//             return undefined;
//           }

//           return {
//             ...(name ? { name } : {}),
//             ...(address ? { address } : {}),
//             ...(ssn ? { SSN: ssn } : {}),
//             ...(email ? { Email: email } : {}),
//             ...(phone ? { Phone: phone } : {}),
//             ...(driver_license_number
//               ? { Driver_license_number: driver_license_number }
//               : {}),
//             ...(individual_name ? { Individual_Name: individual_name } : {}),
//             ...(continuing_guaranty ? { Continuing_Guaranty: continuing_guaranty } : {}),
//           };
//         })
//         .filter(Boolean)
//     : undefined;
//   // ---------------------------------------------------------------------------

//   const effectiveDocId = id;

//   return {
//     submit_status: "Submitted",
//     ...(effectiveDocId ? { doc_id: effectiveDocId } : {}),

//     BASIC_INFORMATION: {
//       title: s(values.title),
//       addFileNumber: b(values.addFileNumber),
//       lease_type: s(values.lease_type),
//       lease_type_other: s(values.lease_type_other),
//       tenant_trade_name: s(values.tenant_trade_name),

//       landlord_legal_name: s((values as any).landlordName) || s((values as any).landlord_legal_name),
//       landlord_notice_email: s((values as any).landlordEmail) || s((values as any).landlord_notice_email),
//       landlord_notice_address_1: s((values as any).landlord_address_S1),
//       landlord_notice_address_2: s((values as any).landlord_address_S2),
//       landlord_city: s((values as any).landlord_city),
//       landlord_state: s((values as any).landlord_state),
//       landlord_zip: s((values as any).landlord_zip),

//       tenant_legal_name: s((values as any).tenantName) || s((values as any).tenant_legal_name),
//       tenant_notice_email: s((values as any).tenantEmail) || s((values as any).tenant_notice_email),
//       tenant_notice_address_1: s((values as any).tenant_address_S1),
//       tenant_notice_address_2: s((values as any).tenant_address_S2),
//       tenant_city: s((values as any).tenant_city),
//       tenant_state: s((values as any).tenant_state),
//       tenant_zip: s((values as any).tenant_zip),

//       ...(normalizedGuarantors && normalizedGuarantors.length ? { guarantors: normalizedGuarantors } : {}),
//     },

//     PREMISES_PROPERTY_DETAILS: {
//       property_address_line1: s((values as any).premisses_property_address_S1),
//       property_address_line2: s((values as any).premisses_property_address_S2),
//       property_city: s((values as any).premisses_property_city),
//       property_state: s((values as any).premisses_property_state),
//       property_zip: s((values as any).premisses_property_zip),

//       rentable_sf: n((values as any).rentable_sf),
//       property_size: n((values as any).property_size),

//       has_extra_space: b((values as any).hasExtraSpace),
//       outdoor_size: b((values as any).hasExtraSpace) ? n((values as any).outdoor_size) : undefined,

//       exclusive_parking_spaces: b((values as any).exclusive_parking_spaces),
//       reserved_spaces: b((values as any).exclusive_parking_spaces)
//         ? n((values as any).reserved_spaces)
//         : undefined,
//     },

//     TERM_TIMING_TRIGGERS: {
//       initial_term_years: n((values as any).initial_term_years),
//       delivery_condition: s((values as any).delivery_condition),
//       commencement_trigger: s((values as any).commencement_trigger),
//       commencement_date_certain:
//         (values as any).commencement_trigger === "Date certain"
//           ? s((values as any).commencement_date_certain)
//           : undefined,
//       rent_commencement_offset_days: n((values as any).rent_commencement_offset_days),
//     },

//     RENT_ECONOMICS: {
//       base_rent_schedule: s((values as any).base_rent_schedule),
//       rent_type: s((values as any).rent_type),
//       percentage_lease_percent:
//         (values as any).rent_type === "Percent" ? n((values as any).percentage_lease_percent) : undefined,
//       security_deposit: n((values as any).security_deposit),
//       prepaid_rent: n((values as any).prepaid_rent),

//       base_rent_schedule_rows: ((values as any).base_rent_schedule_rows ?? []).map((r: any) => ({
//         period: r.period ?? "",
//         rate_per_sf_month: String(
//           (values as any).schedule_basis === "$/SF/month" && r.rate_per_sf_month == null
//             ? r.monthly_rent ?? ""
//             : r.rate_per_sf_month ?? ""
//         ),
//         rate_per_sf_year: String(r.rate_per_sf_year ?? ""),
//       })),
//       schedule_basis:
//         (values as any).schedule_basis === "Monthly" || !(values as any).schedule_basis
//           ? "$/SF/month"
//           : (values as any).schedule_basis,
//     },

//     OPERATIONS_MAINTENANCE: {
//       lease_structure: s((values as any).lease_structure),
//       audit_right: s((values as any).audit_right),
//       gross_estimate_amount: s((values as any).gross_estimate_amount),
//       cam_covers_taxes_insurance: s((values as any).cam_covers_taxes_insurance),

//       est_cam_per_sf: showPassThrough ? n((values as any).est_cam_per_sf) : undefined,
//       est_taxes_per_sf: showPassThrough ? n((values as any).est_taxes_per_sf) : undefined,
//       nnn_est_annual: isNNN ? n((values as any).nnn_est_annual) : undefined,

//       ...(Object.keys(insuranceObj).length ? { insurance: insuranceObj } : {}),

//       maintenance_structural: capitalize(s((values as any).maintenance_structural)),
//       maintenance_non_structural: capitalize(s((values as any).maintenance_non_structural)),
//       maintenance_hvac: capitalize(s((values as any).maintenance_hvac)),
//       maintenance_plumbing: capitalize(s((values as any).maintenance_plumbing)),
//       maintenance_electrical: capitalize(s((values as any).maintenance_electrical)),
//       maintenance_common_areas: capitalize(s((values as any).maintenance_common_areas)),
//       maintenance_utilities: capitalize(s((values as any).maintenance_utilities)),
//       maintenance_special_equipment: capitalize(s((values as any).maintenance_special_equipment)),

//       hvac_contract_required: b((values as any).hvac_contract_required),
//       hvac_contract_months: b((values as any).hvac_contract_required)
//         ? n((values as any).hvac_contract_months)
//         : undefined,

//       service_hours: s((values as any).service_hours),
//       vent_hood: b((values as any).vent_hood),
//       grease_trap: b((values as any).grease_trap),
//       utilities: arr((values as any).utilities),
//       utility_responsibility: s((values as any).utility_responsibility),
//     },

//     RIGHTS_OPTIONS_CONDITIONS: {
//       permitted_use: s((values as any).permitted_use),
//       prohibited_custom: b((values as any).prohibited_custom),
//       prohibited_uses: b((values as any).prohibited_custom) ? s((values as any).prohibited_uses) : undefined,
//       operating_hours: s((values as any).operating_hours),
//       exclusive_requested: s((values as any).exclusive_requested),
//       exclusive_description:
//         (values as any).exclusive_requested === "Yes" ? s((values as any).exclusive_description) : undefined,

//       cotenancy_applicable: b((values as any).cotenancy_applicable),
//       cotenancy_opening: b((values as any).cotenancy_applicable) ? s((values as any).cotenancy_opening) : undefined,
//       cotenancy_ongoing: b((values as any).cotenancy_applicable) ? s((values as any).cotenancy_ongoing) : undefined,
//       cotenancy_remedies: b((values as any).cotenancy_applicable) ? s((values as any).cotenancy_remedies) : undefined,

//       rentEscalationPercent:
//         (values as any).rentEscalationType === "percent" ? n((values as any).rentEscalationPercent) : undefined,

//       include_renewal_option: b((values as any).includeRenewalOption),
//       renewal_options_count: b((values as any).includeRenewalOption) ? n((values as any).renewalOptionsCount) : undefined,
//       renewal_years: b((values as any).includeRenewalOption) ? n((values as any).renewalYears) : undefined,

//       rofr_yes: s((values as any).rofr_yes),
//       Right_of_first_refusal_term_window: (values as any).rofr_yes === "Yes" ? s((values as any).rofr_scope) : undefined,

//       LeaseToPurchase: s((values as any).ltp_yes),
//       Lease_to_purchase_term_window_months:
//         (values as any).ltp_yes === "Yes" ? n((values as any).ltp_terms_window_days) : undefined,

//       snda_required: b((values as any).snda_required),
//     },

//     ADMIN_MISC: {
//       exhibit_data_id: s((values as any)?.exhibit_data_id) || undefined,
//       confidentiality_required: b((values as any)?.confidentiality_required),
//       ...(miscObj ? { miscellaneous: miscObj } : {}),
//     },
//   };
// }

type MiscRow = { label?: any; value?: any };

// accepts either array (new UI) or object (old / server)
const normalizeMiscToObject = (misc: any) => {
  if (misc && typeof misc === "object" && !Array.isArray(misc)) {
    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(misc)) {
      const key = String(k ?? "").trim();
      const val = String(v ?? "").trim();
      if (!key || !val) continue;
      cleaned[key] = val;
    }
    return Object.keys(cleaned).length ? cleaned : undefined;
  }

  if (!Array.isArray(misc)) return undefined;

  const out: Record<string, string> = {};
  misc.forEach((row: MiscRow, idx: number) => {
    const labelRaw = row?.label ?? `item ${idx + 1}`;
    const key = String(labelRaw ?? "").trim();
    const val = String(row?.value ?? "").trim();
    if (!key || !val) return;
    out[key] = val;
  });

  return Object.keys(out).length ? out : undefined;
};

export function normalizeLease(values: any, id?: string) {
  const n = (v: any) =>
    v === "" || v == null ? undefined : isNaN(Number(v)) ? undefined : Number(v);

  const s = (v: any) => {
    const str = v === "" || v == null ? undefined : String(v).trim();
    return str ? str : undefined;
  };

  const b = (v: any) => v === true || v === "true" || v === "Yes";

  const miscObj = normalizeMiscToObject((values as any).miscellaneous);
  const arr = (v: any) =>
    Array.isArray(v) ? v.filter((x) => x !== "" && x != null) : undefined;

  const capitalize = (str: string | undefined) =>
    !str ? undefined : str.charAt(0).toUpperCase() + str.slice(1);

  // const shouldSendExpenseFields = true;

  type InsuranceKey =
    | "cgl"
    | "workers_comp"
    | "liquor_liability"
    | "property_insurance"
    | "umbrella";

  const insuranceLimitField: Record<InsuranceKey, string> = {
    cgl: "insurance_limit_cgl",
    workers_comp: "insurance_limit_workers_comp",
    liquor_liability: "insurance_limit_liquor_liability",
    property_insurance: "insurance_limit_property_insurance",
    umbrella: "insurance_limit_umbrella",
  };

  const insuranceCustomField: Record<InsuranceKey, string> = {
    cgl: "insurance_custom_limit_cgl",
    workers_comp: "insurance_custom_limit_workers_comp",
    liquor_liability: "insurance_custom_limit_liquor_liability",
    property_insurance: "insurance_custom_limit_property_insurance",
    umbrella: "insurance_custom_limit_umbrella",
  };

  const insurancePartyField: Record<InsuranceKey, string> = {
    cgl: "insurance_party_cgl",
    workers_comp: "insurance_party_workers_comp",
    liquor_liability: "insurance_party_liquor_liability",
    property_insurance: "insurance_party_property_insurance",
    umbrella: "insurance_party_umbrella",
  };

  const getInsLimit = (k: InsuranceKey) => {
    const base = s((values as any)[insuranceLimitField[k]]);
    if (!base || base === "n/a") return undefined;
    if (base === "custom") {
      return s((values as any)[insuranceCustomField[k]]) || undefined;
    }
    return base;
  };

  const getInsParty = (k: InsuranceKey) =>
    s((values as any)[insurancePartyField[k]]) || undefined;

  const insuranceObj: any = {};

  const cglLimit = getInsLimit("cgl");
  if (cglLimit) insuranceObj.cgl = { limit: cglLimit, party: getInsParty("cgl") };

  const wcLimit = getInsLimit("workers_comp");
  if (wcLimit) {
    insuranceObj.workers_comp = {
      limit: wcLimit,
      party: getInsParty("workers_comp"),
    };
  }

  const liquorLimit = getInsLimit("liquor_liability");
  if (liquorLimit) {
    insuranceObj.liquor_liability = {
      limit: liquorLimit,
      party: getInsParty("liquor_liability"),
    };
  }

  const propLimit = getInsLimit("property_insurance");
  if (propLimit) {
    insuranceObj.property_insurance = {
      limit: propLimit,
      party: getInsParty("property_insurance"),
    };
  }

  const umbLimit = getInsLimit("umbrella");
  if (umbLimit) insuranceObj.umbrella = { limit: umbLimit, party: getInsParty("umbrella") };

  const customIns = (values as any).customInsurance as any[] | undefined;
  if (Array.isArray(customIns) && customIns.length) {
    const normalizedCustom = customIns
      .map((ci) => {
        const label = s(ci?.label);
        if (!label) return undefined;

        const baseLimit = s(ci?.limit);
        if (!baseLimit || baseLimit === "n/a") return undefined;

        const limit =
          baseLimit === "custom"
            ? s(ci?.customLimitValue) || undefined
            : baseLimit;

        if (!limit) return undefined;

        return { label, limit };
      })
      .filter(Boolean);

    if (normalizedCustom.length) insuranceObj.custom = normalizedCustom;
  }

  const rawGuarantors = (values as any).guarantors as
    | Array<{
      name?: any;
      address?: any;
      ssn?: any;
      email?: any;
      phone?: any;
      driver_license_number?: any;
      individual_name?: any;
      continuing_guaranty?: any;
    }>
    | undefined;

  const normalizedGuarantors =
    Array.isArray(rawGuarantors) && rawGuarantors.length
      ? rawGuarantors
        .map((g) => {
          const name = s(g?.name);
          const address = s(g?.address);
          const ssn = s(g?.ssn);
          const email = s(g?.email);
          const phone = s(g?.phone);
          const driver_license_number = s(g?.driver_license_number);
          const individual_name = s(g?.individual_name);
          const continuing_guaranty = b(g?.continuing_guaranty);

          if (
            !name &&
            !address &&
            !ssn &&
            !email &&
            !phone &&
            !driver_license_number &&
            !individual_name &&
            !continuing_guaranty
          ) {
            return undefined;
          }

          return {
            ...(name ? { name } : {}),
            ...(address ? { address } : {}),
            ...(ssn ? { SSN: ssn } : {}),
            ...(email ? { Email: email } : {}),
            ...(phone ? { Phone: phone } : {}),
            ...(driver_license_number
              ? { Driver_license_number: driver_license_number }
              : {}),
            ...(individual_name ? { Individual_Name: individual_name } : {}),
            ...(continuing_guaranty
              ? { Continuing_Guaranty: continuing_guaranty }
              : {}),
          };
        })
        .filter(Boolean)
      : undefined;

  const effectiveDocId = id;

  return {
    submit_status: "Submitted",
    ...(effectiveDocId ? { doc_id: effectiveDocId } : {}),

    BASIC_INFORMATION: {
      title: s(values.title),
      addFileNumber: b(values.addFileNumber),
      lease_type: s(values.lease_type),
      lease_type_other: s(values.lease_type_other),
      tenant_trade_name: s(values.tenant_trade_name),

      landlord_legal_name:
        s((values as any).landlordName) || s((values as any).landlord_legal_name),
      landlord_notice_email:
        s((values as any).landlordEmail) || s((values as any).landlord_notice_email),
      landlord_notice_address_1: s((values as any).landlord_address_S1),
      landlord_notice_address_2: s((values as any).landlord_address_S2),
      landlord_city: s((values as any).landlord_city),
      landlord_state: s((values as any).landlord_state),
      landlord_zip: s((values as any).landlord_zip),

      tenant_legal_name:
        s((values as any).tenantName) || s((values as any).tenant_legal_name),
      tenant_notice_email:
        s((values as any).tenantEmail) || s((values as any).tenant_notice_email),
      tenant_notice_address_1: s((values as any).tenant_address_S1),
      tenant_notice_address_2: s((values as any).tenant_address_S2),
      tenant_city: s((values as any).tenant_city),
      tenant_state: s((values as any).tenant_state),
      tenant_zip: s((values as any).tenant_zip),

      ...(normalizedGuarantors && normalizedGuarantors.length
        ? { guarantors: normalizedGuarantors }
        : {}),
    },

    PREMISES_PROPERTY_DETAILS: {
      property_address_line1: s((values as any).premisses_property_address_S1),
      property_address_line2: s((values as any).premisses_property_address_S2),
      property_city: s((values as any).premisses_property_city),
      property_state: s((values as any).premisses_property_state),
      property_zip: s((values as any).premisses_property_zip),

      rentable_sf: n((values as any).rentable_sf),
      property_size: n((values as any).property_size),

      has_extra_space: b((values as any).hasExtraSpace),
      outdoor_size: b((values as any).hasExtraSpace)
        ? n((values as any).outdoor_size)
        : undefined,

      exclusive_parking_spaces: b((values as any).exclusive_parking_spaces),
      reserved_spaces: b((values as any).exclusive_parking_spaces)
        ? n((values as any).reserved_spaces)
        : undefined,
    },

    TERM_TIMING_TRIGGERS: {
      initial_term_years: n((values as any).initial_term_years),
      delivery_condition: s((values as any).delivery_condition),
      commencement_trigger: s((values as any).commencement_trigger),
      commencement_date_certain:
        (values as any).commencement_trigger === "Date certain"
          ? s((values as any).commencement_date_certain)
          : undefined,
      rent_commencement_offset_days: n((values as any).rent_commencement_offset_days),
    },

    RENT_ECONOMICS: {
      base_rent_schedule: s((values as any).base_rent_schedule),
      rent_type: s((values as any).rent_type),
      percentage_lease_percent:
        (values as any).rent_type === "Percent"
          ? n((values as any).percentage_lease_percent)
          : undefined,
      security_deposit: n((values as any).security_deposit),
      prepaid_rent: n((values as any).prepaid_rent),
      late_fee: n((values as any).late_fee),
      grace_period: n((values as any).grace_period),

      base_rent_schedule_rows: ((values as any).base_rent_schedule_rows ?? []).map((r: any) => ({
        period: r.period ?? "",
        rate_per_sf_month: String(
          (values as any).schedule_basis === "$/SF/month" && r.rate_per_sf_month == null
            ? r.monthly_rent ?? ""
            : r.rate_per_sf_month ?? ""
        ),
        rate_per_sf_year: String(r.rate_per_sf_year ?? ""),
      })),
      schedule_basis:
        (values as any).schedule_basis === "Monthly" || !(values as any).schedule_basis
          ? "$/SF/month"
          : (values as any).schedule_basis,
    },

    OPERATIONS_MAINTENANCE: {
      lease_structure: s((values as any).lease_structure),
      gross_estimate_amount: s((values as any).gross_estimate_amount),

      tenant_pro_rata_share: n((values as any).tenant_pro_rata_share) ?? 0,

      isTaxes: b((values as any).isTaxes),
      taxes_per_sf: b((values as any).isTaxes)
        ? n((values as any).taxes_per_sf)
        : undefined,

      isCam: b((values as any).isCam),
      cam_per_sf: b((values as any).isCam)
        ? n((values as any).cam_per_sf)
        : undefined,

      isInsurance: b((values as any).isInsurance),
      insurance_per_sf: b((values as any).isInsurance)
        ? n((values as any).insurance_per_sf)
        : undefined,

      audit_right: b((values as any).audit_right),

      ...(Object.keys(insuranceObj).length ? { insurance: insuranceObj } : {}),

      maintenance_structural: capitalize(s((values as any).maintenance_structural)),
      maintenance_non_structural: capitalize(s((values as any).maintenance_non_structural)),
      maintenance_hvac: capitalize(s((values as any).maintenance_hvac)),
      maintenance_plumbing: capitalize(s((values as any).maintenance_plumbing)),
      maintenance_electrical: capitalize(s((values as any).maintenance_electrical)),
      maintenance_common_areas: capitalize(s((values as any).maintenance_common_areas)),
      maintenance_utilities: capitalize(s((values as any).maintenance_utilities)),
      maintenance_special_equipment: capitalize(s((values as any).maintenance_special_equipment)),

      hvac_contract_required: b((values as any).hvac_contract_required),
      hvac_contract_months: b((values as any).hvac_contract_required)
        ? n((values as any).hvac_contract_months)
        : undefined,

      service_hours: s((values as any).service_hours),
      vent_hood: b((values as any).vent_hood),
      grease_trap: b((values as any).grease_trap),
      utilities: arr((values as any).utilities),
      utility_responsibility: s((values as any).utility_responsibility),
    },

    RIGHTS_OPTIONS_CONDITIONS: {
      permitted_use: s((values as any).permitted_use),
      prohibited_custom: b((values as any).prohibited_custom),
      prohibited_uses: b((values as any).prohibited_custom)
        ? s((values as any).prohibited_uses)
        : undefined,
      operating_hours: s((values as any).operating_hours),
      exclusive_requested: s((values as any).exclusive_requested),
      exclusive_description:
        (values as any).exclusive_requested === "Yes"
          ? s((values as any).exclusive_description)
          : undefined,

      cotenancy_applicable: b((values as any).cotenancy_applicable),
      cotenancy_opening: b((values as any).cotenancy_applicable)
        ? s((values as any).cotenancy_opening)
        : undefined,
      cotenancy_ongoing: b((values as any).cotenancy_applicable)
        ? s((values as any).cotenancy_ongoing)
        : undefined,
      cotenancy_remedies: b((values as any).cotenancy_applicable)
        ? s((values as any).cotenancy_remedies)
        : undefined,

      rentEscalationPercent:
        (values as any).rentEscalationType === "percent"
          ? n((values as any).rentEscalationPercent)
          : undefined,

      include_renewal_option: b((values as any).includeRenewalOption),
      renewal_options_count: b((values as any).includeRenewalOption)
        ? n((values as any).renewalOptionsCount)
        : undefined,
      renewal_years: b((values as any).includeRenewalOption)
        ? n((values as any).renewalYears)
        : undefined,

      rofr_yes: s((values as any).rofr_yes),
      Right_of_first_refusal_term_window:
        (values as any).rofr_yes === "Yes"
          ? s((values as any).rofr_scope)
          : undefined,

      LeaseToPurchase: s((values as any).ltp_yes),
      Lease_to_purchase_term_window_months:
        (values as any).ltp_yes === "Yes"
          ? n((values as any).ltp_terms_window_days)
          : undefined,
      noteLeasetoPurchase:
        (values as any).ltp_yes === "Yes"
          ? s((values as any).ltp_notes)
          : undefined,

      cure_period_days: n((values as any).cure_period_days),

      snda_required: b((values as any).snda_required),
    },

    ADMIN_MISC: {
      exhibit_data_id: s((values as any)?.exhibit_data_id) || undefined,
      confidentiality_required: b((values as any)?.confidentiality_required),
      ...(miscObj ? { miscellaneous: miscObj } : {}),
    },
  };
}
