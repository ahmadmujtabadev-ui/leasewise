/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { RootState } from "@/redux/store";
import { FeatureKey, RecentDoc, StatCard, UserRole } from "@/types/dashboardstat";
import { fetchDashboardAsync } from "@/services/docStorage/asyncThunk";

export const FEATURE_REGISTRY: any[] = [
   {
    key: "feedbacks",
    label: "Feedbacks",
    viewAllRoute: "/dashboard/pages/feedbacks",
    createRoute: "/dashboard/pages/feedbacks",
    accent: "amber",
    roles: ["admin"],
  },
  {
    key: "evictions",
    label: "Evictions",
    viewAllRoute: "/dashboard/pages/eviction",
    createRoute: "/dashboard/pages/eviction",
    accent: "rose",
    roles: ["landlord"],
  },
  {
    key: "legal_notices",
    label: "Legal Notices",
    viewAllRoute: "/dashboard/pages/legalNotice",
    createRoute: "/dashboard/pages/legalNotice",
    accent: "amber",
    roles: ["landlord", "tenant"],
  },
  {
    key: "loi",
    label: "LOIs",
    viewAllRoute: "/dashboard/pages/loi/view",
    createRoute: "/dashboard/pages/createform",
    accent: "blue",
    roles: ["landlord", "tenant"],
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

export const ACTIVE_FEATURES = FEATURE_REGISTRY.filter((f) => f.roles.length > 0);
export const ACTIVE_KEYS = new Set(ACTIVE_FEATURES.map((f) => f.key));

export const useDocStorageDashboard = (opts?: {
  page?: number;
  pageSize?: number;
  autoFetch?: boolean;
  role?: UserRole;
}) => {
  const { page = 1, pageSize = 10, autoFetch = true, role = "landlord" } = opts ?? {};

  // data coming from fetch docs api
  const dispatch = useAppDispatch();
  const { data, isLoading, error } = useAppSelector(
    (s: RootState) => s.docStorage
  );

  //fetch docs api
  useEffect(() => {
    if (!autoFetch) return;
    dispatch(fetchDashboardAsync({ page, page_size: pageSize }));
  }, [dispatch, page, pageSize, autoFetch]);

  //filter current role from available feature registry role
  const roleFeatures = useMemo(
    () => FEATURE_REGISTRY.filter((f) => f.roles.includes(role)),
    [role]
  );
  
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
    dispatch(fetchDashboardAsync({ page: p ?? page, page_size: pageSize }));

  return {
    statCards,
    recentDocs,
    enabledTotal,
    totalDocuments: data?.summary?.total_documents ?? 0,
    pagination: data?.pagination ?? null,
    isLoading,
    error,
    refetch,
    roleFeatures,
  };
};