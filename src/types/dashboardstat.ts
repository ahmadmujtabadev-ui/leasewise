export type UserRole = "landlord" | "tenant";

export type FeatureKey =
  | "evictions"
  | "legal_notices"
  | "amendments"
  | "assignments"
  | "estoppels"
  | "subleases"
  | "leases"
  | "loi";

export interface FeatureConfig {
  key: FeatureKey;
  label: string;
  viewAllRoute: string;
  createRoute: string;
  accent: string;
  roles: UserRole[];   
}

export interface StatCard {
  key: FeatureKey;
  label: string;
  count: number;
  accent: string;
  viewAllRoute: string;
  createRoute: string;
}

export interface RecentDoc {
  id: string;
  doc_type: FeatureKey;
  featureLabel: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
}