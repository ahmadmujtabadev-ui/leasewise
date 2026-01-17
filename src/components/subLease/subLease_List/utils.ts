import type { SubLeaseEntity } from "@/types/subLease";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import { normalizeSubLeaseStatus } from "@/components/subLease/subLeaseStatus";

export const getViewRoute = (x: SubLeaseEntity) => {
  const id = x?.id;
  if (!id) return subLeaseRoutes.list();

  const uiStatus = normalizeSubLeaseStatus(x.status, x.step);

  switch (uiStatus) {
    case "Execute":
      return subLeaseRoutes.executed(id);
    case "Signature":
      return subLeaseRoutes.signature(id);
    case "Draft":
      return subLeaseRoutes.draft(id);
    case "Details":
    default:
      return subLeaseRoutes.new(id);
  }
};

export const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${min}:${ss}`;
};

export const dateStartMs = (ymd: string) => new Date(`${ymd}T00:00:00`).getTime();
export const dateEndMs = (ymd: string) => new Date(`${ymd}T23:59:59.999`).getTime();
