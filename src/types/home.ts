export interface AnalystCardProps {
  photoSrc: string;
  logoSrc: string;
  logoAlt: string;
  title: string;
  description?: string;
  showButton?: boolean;
  isActive?: boolean;
  isDimmed?: boolean;
  onEnter?: () => void;
}

export type View = 'list' | 'detail' | 'ai-detection' | 'signature' | 'final-signature';

import { DeliveryMethod } from "@/services/evicton/endpoints";

export type LegalNoticeServed = "yes" | "no" | "";

export interface Step2FormValues {
  landlord_name: string;
  tenant_name: string;
  landlord_email: string;
  tenant_email: string;
  property_address: string;
  service_address: string;

  delivery_method: DeliveryMethod[];

  rent_a_mailbox: boolean;
  days: number;

  court_venue: string;
  court_tel_no: string;
  court_govt_fee: number;

  verify_tel_court_number: boolean;
  verify_court_vanue: boolean;
  date: string;
  days_counter: string;
  Late_fee?: string;
  late_fee_percent?: string;
  Attorney_fee?: string;
  months_in_defected?: Record<
    string,
    number | { rent: number; paid_rent: number }
  >;
  paid_amounts_by_month?: Record<string, number>;
  email_proofs?: Array<File | string>;
  email_delivery_proofs?: Array<File | string>;
  certified_mail_proofs?: Array<File | string>;
  in_person_delivery_proofs?: Array<File | string>;
  posting_on_door_proofs?: Array<File | string>;
  paid: boolean;
  proof_of_service: File | null;
}

export type EvictionIdSource = { eviction_id?: string; _id?: string; id?: string };

export type EvictionRecord = Partial<
  Omit<Step2FormValues, "proof_of_service"> & {
    even_date?: string;
    leaseData?: Partial<Omit<Step2FormValues, "proof_of_service">>;
    evictions?: unknown;
    eviction?: unknown;
  }
>;
