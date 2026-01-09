import React from "react";
import type { SubLeaseStatus } from "@/types/subLease";

const map: Record<SubLeaseStatus, string> = {
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  "In Review": "bg-indigo-50 text-indigo-700 border-indigo-100",
  "Waiting on landlord": "bg-amber-50 text-amber-700 border-amber-100",
  "Waiting on counterparty": "bg-amber-50 text-amber-700 border-amber-100",
  "Ready for signature": "bg-blue-50 text-blue-700 border-blue-100",
  "Sent for signature": "bg-violet-50 text-violet-700 border-violet-100",
  Executed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  "Declined / Voided": "bg-red-50 text-red-700 border-red-100",
};

export default function StatusPill({ status }: { status: SubLeaseStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${map[status]}`}>
      {status}
    </span>
  );
}
