
/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo } from "react";

export type AuditItem = { at: string; message: string };

type SignerApi = {
  Name?: string;
  Email?: string;
  Contact_number?: string;
  Signature_date?: string | null;
  SignatureType?: string | null;
  Signature?: any;
  signed?: boolean;
};

type EntityLike = {
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
  signers?: {
    landlord?: SignerApi;
    tenant?: SignerApi;
    subtenant?: SignerApi;
  };
};

function fmt(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}


const badge = {
  yes: "inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700",
  no: "inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700",
};

export default function TimelineAuditCard({
  entity,
}: {
  audit: AuditItem[];
  onBack: () => void;
  entity?: EntityLike | null;
}) {
  const createdAtIso = (entity as any)?.created_at ?? (entity as any)?.createdAt ?? null;
  const updatedAtIso = (entity as any)?.updated_at ?? (entity as any)?.updatedAt ?? null;

  const signerRows = useMemo(() => {
    const s = (entity as any)?.signers || {};
    const mk = (role: string, x?: SignerApi) => ({
      role,
      name: x?.Name || "—",
      email: x?.Email || "—",
      signed: !!x?.signed,
      signedAt: x?.Signature_date ?? null,
    });

    return [
      mk("Landlord", s?.landlord),
      mk("Tenant", s?.tenant),
      mk("Sub-tenant", s?.subtenant),
    ];
  }, [entity]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Timeline & Audit</div>
      <div className="mt-1 text-xs text-slate-500">Key events for this sub-lease</div>

      {/* ✅ Created / Updated first */}
      <div className="mt-3 space-y-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[11px] text-slate-500">Created at</div>
          <div className="text-sm font-semibold text-slate-900">{fmt(createdAtIso)}</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
          <div className="text-[11px] text-slate-500">Last updated</div>
          <div className="text-sm font-semibold text-slate-900">{fmt(updatedAtIso)}</div>
        </div>
      </div>

      {/* ✅ Signers table */}
      <div className="mt-4">
        <div className="text-sm font-semibold text-slate-900">Signers</div>
        <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Role</th>
                <th className="px-3 py-2 text-left font-medium">Name</th>
                <th className="px-3 py-2 text-left font-medium">Email</th>
                <th className="px-3 py-2 text-left font-medium">Signed</th>
                <th className="px-3 py-2 text-left font-medium">Signed at</th>
              </tr>
            </thead>
            <tbody>
              {signerRows.map((r) => (
                <tr key={r.role} className="border-t border-slate-200">
                  <td className="px-3 py-2 text-slate-700">{r.role}</td>
                  <td className="px-3 py-2 font-medium text-slate-900">{r.name}</td>
                  <td className="px-3 py-2 text-slate-600">{r.email}</td>
                  <td className="px-3 py-2">
                    {r.signed ? <span className={badge.yes}>Yes</span> : <span className={badge.no}>No</span>}
                  </td>
                  <td className="px-3 py-2 text-slate-600">{r.signed ? fmt(r.signedAt) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Existing audit trail */}
      {/* <div className="mt-4">
        <div className="text-sm font-semibold text-slate-900">Activity</div>

        <div className="mt-2 space-y-2">
          {audit.length === 0 ? (
            <div className="text-sm text-slate-500">No activity yet.</div>
          ) : (
            audit.map((a, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                <div className="text-[11px] text-slate-500">{fmt(a.at)} • You</div>
                <div className="text-sm font-semibold text-slate-900">{a.message}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onBack}
          type="button"
        >
          Back
        </button>
      </div> */}
    </div>
  );
}
