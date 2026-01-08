export const subLeaseRoutes = {
  list: () => "/dashboard/pages/subLease",
  new: () => "/dashboard/pages/subLease/new",

  // ✅ details/edit page for existing records
  details: (id: string) => `/dashboard/pages/subLease/${id}/details`,

  draft: (id: string) => `/dashboard/pages/subLease/${id}/draft`,
  signature: (id: string) => `/dashboard/pages/subLease/${id}/signature`,
  executed: (id: string) => `/dashboard/pages/subLease/${id}/executed`,
};
