"use client";

import React from "react";
import type { SubLeaseStatus } from "@/types/subLease";

export default function StatusBadge({ status }: { status: SubLeaseStatus }) {
  const cls =
    status === "Executed"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Declined / Voided"
        ? "bg-red-50 text-red-700"
        : status === "Sent for signature"
          ? "bg-violet-50 text-violet-700"
          : status === "Ready for signature"
            ? "bg-blue-50 text-blue-700"
            : "bg-slate-100 text-slate-700";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
