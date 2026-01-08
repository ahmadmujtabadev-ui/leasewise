export interface SetupValue {
  base_lease_id: string;
  lease_file: File | null;
  existing_estoppel_file: File | null;
  title: string;
  requested_by: "Landlord" | "Tenant" | "Lender" | "Other";
  requester_name: string;
  requester_email: string;
  requester_title: string;
  requester_company: string;
  send_copies_to: string; // allow list
  purpose: string;
  attachments_note: string;
  signer_name: string;
  signer_email: string;
  signer_title: string;
  signer_company: string;
  cc_recipients: string; // allow list
}

export interface Lease {
  _id?: string;
  id?: string;
  lease_id?: string;
  lease_title?: string;
  title?: string;
  tenant_name?: string;
  company_name?: string;
  property_address?: string;
  address?: string;
  property?: { address?: string };
}

export interface User {
  name?: string;
  full_name?: string;
  email?: string;
  company?: string;
  company_name?: string;
  title?: string;
  role?: string;
}

export type Props = {
  value: any;
  onChange: (next: SetupValue) => void;
  onContinue: (() => void) | ((values: SetupValue) => void);
  loading: boolean;
  leases: Lease[];
  leaseLoading?: boolean;
  user?: User;
};
