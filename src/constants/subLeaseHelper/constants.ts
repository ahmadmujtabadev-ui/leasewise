export const cardTitle = "text-sm font-semibold text-slate-900";
export const label = "text-[11px] font-semibold uppercase tracking-wide text-slate-500";

export const money = (v?: number | string) => {
  if (v === undefined || v === null || v === "") return "—";
  return `$${v}`;
};

export type Chip = { k: string; v: string };
