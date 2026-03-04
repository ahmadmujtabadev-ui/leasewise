/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { fetchDocStorageAsync } from "@/services/docStorage/asyncThunk";
import { RootState } from "@/redux/store";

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
  /** Which roles can see this feature. Empty array = nobody. */
  roles: UserRole[];
}

export const FEATURE_REGISTRY: FeatureConfig[] = [
  {
    key: "evictions",
    label: "Evictions",
    viewAllRoute: "/dashboard/pages/evictions",
    createRoute: "/dashboard/pages/evictions/new",
    accent: "rose",
    roles: ["landlord"],             // landlord only
  },
  {
    key: "legal_notices",
    label: "Legal Notices",
    viewAllRoute: "/dashboard/pages/legalNotice",
    createRoute: "/dashboard/pages/legalNotice/new",
    accent: "amber",
    roles: ["landlord"],             // landlord only
  },
  {
    key: "loi",
    label: "LOIs",
    viewAllRoute: "/dashboard/pages/loi/view",
    createRoute: "/dashboard/pages/createform",
    accent: "blue",
    roles: [],                       // disabled for now
  },
  {
    key: "leases",
    label: "Leases",
    viewAllRoute: "/dashboard/pages/lease/view",
    createRoute: "/dashboard/pages/uploadLeaseform",
    accent: "emerald",
    roles: [],
  },
  {
    key: "assignments",
    label: "Assignments",
    viewAllRoute: "/dashboard/pages/assignments",
    createRoute: "/dashboard/pages/assignments/new",
    accent: "violet",
    roles: [],
  },
  {
    key: "amendments",
    label: "Amendments",
    viewAllRoute: "/dashboard/pages/amendments",
    createRoute: "/dashboard/pages/amendments/new",
    accent: "sky",
    roles: [],
  },
  {
    key: "subleases",
    label: "Subleases",
    viewAllRoute: "/dashboard/pages/subleases",
    createRoute: "/dashboard/pages/subleases/new",
    accent: "teal",
    roles: [],
  },
  {
    key: "estoppels",
    label: "Estoppels",
    viewAllRoute: "/dashboard/pages/estoppels",
    createRoute: "/dashboard/pages/estoppels/new",
    accent: "orange",
    roles: [],
  },
];

/** Returns features visible to a given role */
export const getFeaturesForRole = (role: UserRole): FeatureConfig[] =>
  FEATURE_REGISTRY.filter((f) => f.roles.includes(role));

// ── Legacy helpers (kept for any existing imports) ──────────────────────────
export const ACTIVE_FEATURES = FEATURE_REGISTRY.filter((f) => f.roles.length > 0);
export const ACTIVE_KEYS = new Set(ACTIVE_FEATURES.map((f) => f.key));

// ── Derived types ────────────────────────────────────────────────────────────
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

// ── Hook ─────────────────────────────────────────────────────────────────────
export const useDocStorageDashboard = (opts?: {
  page?: number;
  pageSize?: number;
  autoFetch?: boolean;
  role?: UserRole;          // ← NEW
}) => {
  const { page = 1, pageSize = 10, autoFetch = true, role = "landlord" } = opts ?? {};

  const dispatch = useAppDispatch();
  const { data, isLoading, error } = useAppSelector(
    (s: RootState) => s.docStorage
  );

  useEffect(() => {
    if (!autoFetch) return;
    dispatch(fetchDocStorageAsync({ page, page_size: pageSize }));
  }, [dispatch, page, pageSize, autoFetch]);

  /** Features visible to this role */
  const roleFeatures = useMemo(() => getFeaturesForRole(role), [role]);

  const statCards: StatCard[] = useMemo(() => {
    const counts = data?.summary?.counts_by_type ?? {};
    return roleFeatures.map((f) => ({
      key: f.key,
      label: f.label,
      count: (counts as any)[f.key] ?? 0,
      accent: f.accent,
      viewAllRoute: f.viewAllRoute,
      createRoute: f.createRoute,
    }));
  }, [data, roleFeatures]);

  const enabledTotal = useMemo(
    () => statCards.reduce((acc, s) => acc + s.count, 0),
    [statCards]
  );

  const recentDocs: RecentDoc[] = useMemo(() => {
    if (!data?.items) return [];
    const featureMap = new Map(roleFeatures.map((f) => [f.key, f.label]));
    return data.items
      .filter((item) => featureMap.has(item.doc_type as FeatureKey))
      .map((item) => ({
        id: item.id,
        doc_type: item.doc_type as FeatureKey,
        featureLabel: featureMap.get(item.doc_type as FeatureKey)!,
        title: item.title ?? "Untitled",
        status: item.status ?? "",
        created_at: item.created_at,
        updated_at: item.updated_at,
      }));
  }, [data, roleFeatures]);

  const refetch = (p?: number) =>
    dispatch(fetchDocStorageAsync({ page: p ?? page, page_size: pageSize }));

  return {
    statCards,
    recentDocs,
    enabledTotal,
    totalDocuments: data?.summary?.total_documents ?? 0,
    pagination: data?.pagination ?? null,
    isLoading,
    error,
    refetch,
    /** Expose so components can render role-specific UI without re-computing */
    roleFeatures,
  };
};