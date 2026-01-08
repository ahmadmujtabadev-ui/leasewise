// later you can point these to real APIs
export const SUBLEASE_ENDPOINTS = {
  list: "/sub-lease",
  get: (id: string) => `/sub-lease/${id}`,
  create: "/sub-lease",
  update: (id: string) => `/sub-lease/${id}`,
};
