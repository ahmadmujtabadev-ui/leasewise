"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { cardTitle } from "@/constants/subLeaseHelper/constants";

export default function InsurancePanel({ entity }: { entity: SubLeaseEntity }) {
  const d = entity.details;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className={cardTitle}>Insurance Summary</div>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
        <li>Highlight minimum coverage and additional insured requirement</li>
        <li>
          Minimum liability:{" "}
          <span className="font-medium text-slate-900">{d.minimumLiability || "—"}</span>
        </li>
        <li>
          Additional insured required:{" "}
          <span className="font-medium text-slate-900">
            {d.additionalInsuredRequired ? "Yes" : "No"}
          </span>
        </li>
        <li>Waiver of subrogation included; standard language enabled.</li>
      </ul>
    </div>
  );
}
