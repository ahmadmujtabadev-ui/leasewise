/* eslint-disable @typescript-eslint/no-explicit-any */

/* ---------------- Types ---------------- */
export interface ClauseComment {
  author?: string;
  text: string;
  resolved?: boolean;
  created_at?: string;
}

export interface Clause {
  id?: string;
  title?: string;
  name?: string;
  category?: string;
  clause_details?: string;
  status?: string;
  risk?: string;
  ai_confidence_score?: number;
  ai_suggested_clause_details?: string;
  comments?: ClauseComment[];
  comment?: ClauseComment[];
  current_version?: string;
  updated_at?: string | number | Date;
}

export interface LeaseData {
  _id?: string;
  id?: string;
  title?: string;
  lease_title?: string;
  propertyAddress?: string;
  property_address?: string;
  leaseType?: string;
  submitStatus?: string;
  submit_status?: string;
  squareFootage?: number;
  termDisplay?: string;
  startDate?: string | number | Date;
  endDate?: string | number | Date;
  rentAmount?: number;
  securityDeposit?: string;
  BASIC_INFORMATION?: {
    landlord_legal_name?: string;
    landlord_notice_email?: string;
    tenant_legal_name?: string;
    tenant_notice_email?: string;
    lease_type?: string;
    party_posture?: string;
    title?: string;
    guarantors?: Array<{
      name: string;
      address: string;
    }>;
  };
  PREMISES_PROPERTY_DETAILS?: {
    property_address_line1?: string;
    property_address_line2?: string;
    property_city?: string;
    property_state?: string;
    property_zip?: number;
    rentable_sf?: number;
    property_size?: number;
  };
  TERM_TIMING_TRIGGERS?: {
    initial_term_years?: number;
    commencement_date_certain?: string;
  };
  template_data?: {
    header?: {
      landlord_name?: string;
      tenant_name?: string;
    };
    premises?: {
      square_footage?: string;
      street_address?: string;
      city_state_zip?: string;
    };
    lease_terms?: {
      base_rent_monthly?: string;
      term_display?: string;
      rent_commencement_date?: string;
      termination_date?: string;
      security_deposit?: string;
    };
    clauses?: {
      data?: {
        [category: string]: {
          [key: string]: string;
        };
      };
    };
  };
  clauses?: Record<string, Clause> | Clause[];
}

export interface LeaseFormValues {
  title: string;
  addFileNumber: boolean;
  lease_type: string;
  lease_type_other: string;
  tenant_trade_name: string;

  landlordId: string;
  landlordName: string;
  landlordEmail: string;
  tenantId: string;
  tenantName: string;
  tenantEmail: string;

  landlord_address_S1: string;
  landlord_address_S2: string;
  landlord_city: string;
  landlord_state: string;
  landlord_zip: string;
  audit_right: boolean;
  tenant_address_S1: string;
  tenant_address_S2: string;
  tenant_city: string;
  tenant_state: string;
  tenant_zip: string;

  // ✅ NEW: Guarantors field
  guarantors: Array<{
    name: string;
    address: string;
  }>;

  premisses_property_address_S1: string;
  premisses_property_address_S2: string;
  premisses_property_city: string;
  premisses_property_state: string;
  premisses_property_zip: string;

  rentable_sf: number | string;
  property_size: string;

  hasExtraSpace: boolean;
  outdoor_size: number | string;

  exclusive_parking_spaces: boolean;
  reserved_spaces: number | string;

  initial_term_years: number | string;
  delivery_condition: string;
  commencement_trigger: string;
  commencement_date_certain: string;
  rent_commencement_offset_days: number | string;

  rent_type: string;
  monthly_rent: number | string;
  security_deposit: number | string;
  prepaid_rent: number | string;
  late_fee: number | string;
  grace_period: number | string;
  percentage_lease_percent: number | string;
  base_rent_schedule: string;
  schedule_basis: string;
  base_rent_schedule_rows: Array<{
    period: string;
    monthly_rent: number | string;
    rate_per_sf_year: number | string;
  }>;

  lease_structure: string;
  gross_estimate_amount: number;

  cam_covers_taxes_insurance: string;

  est_cam_per_sf: number | string;
  est_taxes_per_sf: number | string;
  nnn_est_annual: number | string;

  insurance_party_cgl: string;
  insurance_limit_cgl: string;
  insurance_party_workers_comp: string;
  insurance_limit_workers_comp: string;
  insurance_party_liquor_liability: string;
  insurance_limit_liquor_liability: string;

  maintenance_structural: "landlord" | "tenant" | "";
  maintenance_non_structural: "landlord" | "tenant" | "";
  maintenance_hvac: "landlord" | "tenant" | "";
  maintenance_plumbing: "landlord" | "tenant" | "";
  maintenance_electrical: "landlord" | "tenant" | "";
  maintenance_common_areas: "landlord" | "tenant" | "";
  maintenance_utilities: "landlord" | "tenant" | "";
  maintenance_special_equipment: "landlord" | "tenant" | "";

  hvac_contract_required: boolean;
  hvac_contract_months: number | string;

  service_hours: string;
  vent_hood: boolean;
  grease_trap: boolean;
  utilities: string[];
  utility_responsibility: string;

  permitted_use: string;
  prohibited_custom: boolean;
  prohibited_uses: string;
  operating_hours: string;
  exclusive_requested: string;
  exclusive_description: string;

  cotenancy_applicable: boolean;
  cotenancy_opening: string;
  cotenancy_ongoing: string;
  cotenancy_remedies: string;

  rentEscalationType: "percent" | "fmv";
  rentEscalationPercent: number | string;
  includeRenewalOption: boolean;
  renewalOptionsCount: number | string;
  renewalYears: number | string;

  rofr_yes: string;
  rofr_scope: string;
  ltp_yes: string;
  ltp_terms_window_days: number | string;
  ltp_notes: string;
  cure_period_days: number | string;

  snda_required: boolean;
  exhibits: Array<{
    title: string;
    notes?: string;
    file?: File | null;
    previewUrl?: string;
  }>;

  confidentiality_required: boolean;
}

export const LEASE_INITIAL_VALUES: any = {
  exhibit_data_id: "",
  title: "",
  addFileNumber: false,
  lease_type: "",
  tenant_trade_name: "",
  landlordId: "",
  landlordName: "",
  landlordEmail: "",
  tenantId: "",
  tenantName: "",
  tenantEmail: "",
  landlord_address_S1: "",
  landlord_address_S2: "",
  landlord_city: "",
  landlord_state: "",
  landlord_zip: "",
  tenant_address_S1: "",
  tenant_address_S2: "",
  tenant_city: "",
  tenant_state: "",
  tenant_zip: "",
  lease_type_other: "",

  guarantors: [],

  premisses_property_address_S1: "",
  premisses_property_address_S2: "",
  premisses_property_city: "",
  premisses_property_state: "",
  premisses_property_zip: "",
  rentable_sf: "",
  property_size: "",
  hasExtraSpace: false,
  outdoor_size: "",
  exclusive_parking_spaces: false,
  reserved_spaces: "",
  base_rent_schedule: "",

  initial_term_years: "",
  delivery_condition: "",
  commencement_trigger: "",
  commencement_date_certain: "",
  rent_commencement_offset_days: "",

  rent_type: "",
  monthly_rent: "",
  security_deposit: "",
  prepaid_rent: "",
  late_fee: "",
  grace_period: "",
  percentage_lease_percent: "",
  schedule_basis: "$/SF/month",
  base_rent_schedule_rows: [],

  lease_structure: "",
  gross_estimate_amount: "",

  // NEW fields
  // tenant_pro_rata_share: "",
  isTaxes: false,
  taxes_per_sf: "",
  isCam: false,
  cam_per_sf: "",
  isInsurance: false,
  insurance_per_sf: "",

  audit_right: false,

  insurance_party_cgl: "",
  insurance_limit_cgl: "1M/2M",
  insurance_party_workers_comp: "",
  insurance_limit_workers_comp: "",
  insurance_party_liquor_liability: "",
  insurance_limit_liquor_liability: "",

  maintenance_structural: "",
  maintenance_non_structural: "",
  maintenance_hvac: "",
  maintenance_plumbing: "",
  maintenance_electrical: "",
  maintenance_common_areas: "",
  maintenance_utilities: "",
  maintenance_special_equipment: "",

  hvac_contract_required: false,
  hvac_contract_months: "",
  service_hours: "",
  vent_hood: false,
  grease_trap: false,
  utilities: [],
  utility_responsibility: "",

  permitted_use: "",
  prohibited_custom: false,
  prohibited_uses: "",
  operating_hours: "",
  exclusive_requested: "",
  exclusive_description: "",
  cotenancy_applicable: false,
  cotenancy_opening: "",
  cotenancy_ongoing: "",
  cotenancy_remedies: "",
  rentEscalationType: "percent",
  rentEscalationPercent: "",
  includeRenewalOption: false,
  renewalOptionsCount: "",
  renewalYears: "",
  rofr_yes: "",
  rofr_scope: "",
  ltp_yes: "",
  ltp_terms_window_days: "",
  ltp_notes: "",
  cure_period_days: "",
  snda_required: false,
  exhibits: [],
  confidentiality_required: false,
  miscellaneous: [
    { label: "", value: "" },
    { label: "", value: "" },
    { label: "", value: "" },
  ],
};

/* ---------- types ---------- */
export type ClauseBlock = { status?: string };

export type Lease = {
  updated_at?: string;
  id?: string;
  _id?: string;
  lease_title?: string;
  title?: string;

  submit_status?: string;

  property_address?: string;
  propertyAddress?: string;
  relatedUser?: string;
  status?: string;

  clauses?: Record<string, ClauseBlock>;
  updatedAt?: string;
  lastUpdate?: string;

  BASIC_INFORMATION?: { title?: string };
  PREMISES_PROPERTY_DETAILS?: { property_address_line2?: string };
};

export interface LeaseTableProps {
  leases: Lease[] | null;
  isLoading?: boolean;
  error?: string | null;
  onViewAll?: () => void;
  onAddNew?: () => void;
  onClearError?: () => void;
  onDelete?: (id: string) => void;
  onSendForSign?: (id: string) => void;
  page?: number;
  limit?: number;
}
