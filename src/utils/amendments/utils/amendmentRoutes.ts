import { AmendmentRow } from "@/services/ammendment/endpoint";
import { AmendmentStatus } from "./amendmentStatus";

const statusRouteMap: Partial<Record<AmendmentStatus, (id: string) => string>> = {
  Draft: (id) => `/dashboard/pages/ammendments/${id}`,
  "In Review": (id) => `/dashboard/pages/ammendments/${id}`,
  Signature: (id) => `/dashboard/pages/ammendments/review/${id}`,
  Executed: (id) => `/dashboard/pages/ammendments/execute/${id}`,
};

export const getRouteForStatus = (id: string, status: AmendmentRow["status"]) =>
  statusRouteMap[status as AmendmentStatus]?.(id) ?? `/dashboard/pages/ammendments/${id}`;
