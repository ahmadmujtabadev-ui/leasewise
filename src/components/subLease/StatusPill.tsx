import React from "react";
import { SubLeaseUIStatus } from "./subLeaseStatus";

const map: Record<SubLeaseUIStatus, string> = {
  Details: "bg-slate-100 text-slate-700 border-slate-200",
  Draft: "bg-blue-50 text-blue-700 border-blue-100",
  Signature: "bg-violet-50 text-violet-700 border-violet-100",
  Execute: "bg-emerald-50 text-emerald-700 border-emerald-100",
};

export default function StatusPill({ status }: { status: SubLeaseUIStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${map[status]}`}>
      {status}
    </span>
  );
}
