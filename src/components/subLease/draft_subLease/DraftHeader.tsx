"use client";

import React from "react";
import Stepper from "@/components/subLease/Stepper";
import StatusPill from "@/components/subLease/StatusPill";
import type { SubLeaseEntity } from "@/types/subLease";

type StepKey = "details" | "draft" | "signature" | "executed";

export default function SubLeaseHeader({
  entity,
  activeStep,
  subtitleRight,
}: {
  entity: SubLeaseEntity;
  activeStep: StepKey;
  subtitleRight?: string;
}) {
  return (
    <>
      <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="text-sm text-slate-500 break-words">{entity.title}</div>
          <div className="text-xs text-slate-400 break-words">
            Master tenant {entity.details.baseLeaseLabel || "Acme Retail LLC"} • Sub-lease{" "}
            {subtitleRight || entity.details.subLeaseLegalEntity || "—"}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusPill status={entity.status} />
        </div>
      </div>

      <Stepper active={activeStep} />
    </>
  );
}
