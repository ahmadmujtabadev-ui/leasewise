export const money = (v?: number | string) => {
  if (v === undefined || v === null || v === "") return "—";
  return `$${v}`;
};
