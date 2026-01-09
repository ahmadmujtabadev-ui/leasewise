import type { SubLeaseEntity } from "@/types/subLease";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";

// DD/MM/YYYY, HH:mm:ss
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

// YYYY-MM-DD → ms
export const dateStartMs = (ymd: string) => new Date(`${ymd}T00:00:00`).getTime();
export const dateEndMs = (ymd: string) => new Date(`${ymd}T23:59:59.999`).getTime();

export function getViewRoute(x: SubLeaseEntity) {
  if (x.status === "Executed") return subLeaseRoutes.executed(x.id);
  if (x.step === "signature") return subLeaseRoutes.signature(x.id);
  return subLeaseRoutes.draft(x.id);
}
