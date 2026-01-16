import { UILeaseBriefRow } from "@/utils/mappers/leases";

export function getStringProp(obj: unknown, key: string): string | undefined {
  if (obj && typeof obj === "object") {
    const v = (obj as Record<string, unknown>)[key];
    return typeof v === "string" ? v : undefined;
  }
  return undefined;
}

export function getUpdatedMs(l: UILeaseBriefRow): number | undefined {
  const candidates = [
    getStringProp(l, "updatedAt"),
    getStringProp(l, "lastUpdatedAt"),
    getStringProp(l, "createdAt"),
    getStringProp(l, "lastUpdated"),
  ].filter((v): v is string => typeof v === "string" && v.length > 0);

  for (const c of candidates) {
    const t = Date.parse(c);
    if (!Number.isNaN(t)) return t;
  }
  return undefined;
}

export function dateInRange(ms: number, bucket: string): boolean {
  const now = new Date();
  const end = now.getTime();

  if (bucket === "Last 7 days") {
    const start = end - 7 * 24 * 60 * 60 * 1000;
    return ms >= start && ms <= end;
  }
  if (bucket === "Last 30 days") {
    const start = end - 30 * 24 * 60 * 60 * 1000;
    return ms >= start && ms <= end;
  }
  if (bucket === "This year") {
    const start = new Date(now.getFullYear(), 0, 1).getTime();
    return ms >= start && ms <= end;
  }
  if (bucket === "Last year") {
    const start = new Date(now.getFullYear() - 1, 0, 1).getTime();
    const stop = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999).getTime();
    return ms >= start && ms <= stop;
  }
  return true;
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-9 text-sm bg-white border border-gray-300 rounded-md pl-3 pr-8 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="__all">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.114l3.71-3.882a.75.75 0 111.08 1.04l-4.24 4.44a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" />
      </svg>
    </div>
  );
}