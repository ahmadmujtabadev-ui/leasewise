export const subLeaseRoutes = {
  list: () => "/dashboard/pages/subLease",

  // ✅ step-1 (Details). If id exists, keep it in query params.
  new: (id?: string) =>
    id ? `/dashboard/pages/subLease/new?id=${encodeURIComponent(id)}` : "/dashboard/pages/subLease/new",

  // step-2
  draft: (id: string) => `/dashboard/pages/subLease/${encodeURIComponent(id)}/draft`,

  // step-3
  signature: (id: string) => `/dashboard/pages/subLease/${encodeURIComponent(id)}/signature`,

  // step-4
  executed: (id: string) => `/dashboard/pages/subLease/${encodeURIComponent(id)}/executed`,
};
