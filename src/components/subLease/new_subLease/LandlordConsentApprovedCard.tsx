// components/subLease/new_subLease/LandlordConsentApprovedCard.tsx
"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function LandlordConsentApprovedCard({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
      <div className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 text-emerald-700" size={18} />
        <div className="min-w-0">
          <div className="text-sm font-semibold text-emerald-900">Landlord consent verified</div>
          <div className="mt-0.5 text-xs text-emerald-800">Approved — you can continue to Draft.</div>
        </div>
      </div>
    </div>
  );
}
