// components/subLease/new_subLease/ConsentPill.tsx
"use client";

import React from "react";

export function ConsentPill({
  required,
  hasUpload,
  analysis,
  requiredText = "Landlord consent required",
  notRequiredText = "Consent not required",
  verifiedText = "Consent verified",
  failedText = "Consent verification failed",
  pendingText = "Consent uploaded (verification pending)",
}: {
  required: boolean;
  hasUpload: boolean;
  analysis?: boolean | null; // meaningful only when hasUpload===true
  requiredText?: string;
  notRequiredText?: string;
  verifiedText?: string;
  failedText?: string;
  pendingText?: string;
}) {
  const state:
    | "NOT_REQUIRED"
    | "REQUIRED_WAITING_UPLOAD"
    | "UPLOADED_PENDING"
    | "VERIFIED"
    | "FAILED" =
    !required
      ? "NOT_REQUIRED"
      : !hasUpload
      ? "REQUIRED_WAITING_UPLOAD"
      : analysis === true
      ? "VERIFIED"
      : analysis === false
      ? "FAILED"
      : "UPLOADED_PENDING";

  const ui =
    state === "NOT_REQUIRED"
      ? { text: notRequiredText, wrap: "bg-slate-50 text-slate-700 ring-1 ring-slate-200", dot: "bg-slate-400" }
      : state === "REQUIRED_WAITING_UPLOAD"
      ? { text: requiredText, wrap: "bg-amber-50 text-amber-800 ring-1 ring-amber-200", dot: "bg-amber-500" }
      : state === "UPLOADED_PENDING"
      ? { text: pendingText, wrap: "bg-blue-50 text-blue-700 ring-1 ring-blue-200", dot: "bg-blue-500" }
      : state === "VERIFIED"
      ? { text: verifiedText, wrap: "bg-green-50 text-green-700 ring-1 ring-green-200", dot: "bg-green-500" }
      : { text: failedText, wrap: "bg-red-50 text-red-700 ring-1 ring-red-200", dot: "bg-red-500" };

  return (
    <div
      className={[
        "mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
        ui.wrap,
      ].join(" ")}
      aria-label={ui.text}
    >
      <span className={["h-2 w-2 rounded-full", ui.dot].join(" ")} />
      <span>{ui.text}</span>
    </div>
  );
}
