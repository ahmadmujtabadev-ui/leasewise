/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo, useState } from "react";

export function useEstoppelFilters(rows: any[]) {
  const [value, setValue] = useState({
    search: "",
    status: "All Status",
    from: "",
    to: "",
  });

  const statusOptions = useMemo(() => {
    const s = new Set<string>();
    s.add("All Status");
    (rows || []).forEach((r) => s.add(r?.status || "Draft"));
    return Array.from(s);
  }, [rows]);

  const filtered = useMemo(() => {
    const q = value.search.trim().toLowerCase();
    const status = value.status;

    return (rows || []).filter((r) => {
      const title = `${r?.title ?? ""}`.toLowerCase();
      const base = `${r?.baseLease?.name ?? r?.base_lease_title ?? ""}`.toLowerCase();
      const okSearch = !q || title.includes(q) || base.includes(q);

      const st = r?.status || "Draft";
      const okStatus = status === "All Status" ? true : st === status;

      // date range UI is present; backend params unknown, so keep it visual-only for now.
      return okSearch && okStatus;
    });
  }, [rows, value.search, value.status]);

  return { value, setValue, filtered, statusOptions };
}
