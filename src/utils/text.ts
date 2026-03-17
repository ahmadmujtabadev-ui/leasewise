export function clampText(
  value: unknown,
  max = 40,
  suffix = "…"
): string {
  const s = String(value ?? "").trim();
  if (!s) return "—";
  if (s.length <= max) return s;
  return s.slice(0, Math.max(0, max - suffix.length)) + suffix;
}
