"use client";

import React from "react";
import type { SubLeaseUIStatus } from "@/components/subLease/subLeaseStatus";

export default function StatusBadge({ status }: { status: SubLeaseUIStatus }) {
  const cls =
    status === "Execute"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Signature"
      ? "bg-violet-50 text-violet-700"
      : status === "Draft"
      ? "bg-blue-50 text-blue-700"
      : "bg-slate-100 text-slate-700";

  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{status}</span>;
}
