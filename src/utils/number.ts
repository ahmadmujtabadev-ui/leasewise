export function toIntOrUndefined(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined;

  const digits = String(value).replace(/\D/g, "").trim();
  if (!digits) return undefined;

  const n = Number(digits);
  if (!Number.isFinite(n)) return undefined;

  return n;
}
