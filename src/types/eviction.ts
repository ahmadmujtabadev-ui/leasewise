
export interface Eviction {
  eviction_id?: string;
  _id?: string;
  id?: string;
  title?: string;
  property_address?: string;
  leaseData?: {
    property_address?: string;
    lease_title?: string;
  };
  base_lease_id?: string;
  reason_for_eviction?: string;
  status?: string;
  days_counter?: string;
  days?: number;
  updated_at?: string;
  tenant_name?: string;
  county?: string;
}