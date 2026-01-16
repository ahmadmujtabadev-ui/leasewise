/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useState } from "react";
import type { SubLeaseSigner } from "@/types/subLease";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

export default function AddSignerRow({
  disabled,
  onAdd,
}: {
  disabled?: boolean;
  onAdd: (payload: { name: string; email: string; role: SubLeaseSigner["role"] }) => Promise<void> | void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<SubLeaseSigner["role"]>("Tenant");

  const canAdd = !!name.trim() && !!email.trim() && !disabled;

  return (
    <div className="mt-4 grid gap-3 md:grid-cols-4">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Signer name"
        className={inputClass}
      />

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Signer email"
        className={inputClass}
      />

      <select value={role} onChange={(e) => setRole(e.target.value as any)} className={inputClass}>
        <option value="Tenant">Tenant</option>
        <option value="Sub-tenant">Sub-tenant</option>
        <option value="Landlord">Landlord</option>
      </select>

      <button
        type="button"
        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        disabled={!canAdd}
        onClick={async () => {
          await onAdd({ name: name.trim(), email: email.trim(), role });
          setName("");
          setEmail("");
          setRole("Tenant");
        }}
      >
        Add signer
      </button>
    </div>
  );
}
