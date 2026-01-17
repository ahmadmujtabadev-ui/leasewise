"use client";

import React from "react";
import type { SubLeaseSigner } from "@/types/subLease";

export default function SignersList({
  signers,
  onRemove,
}: {
  signers: SubLeaseSigner[];
  onRemove: (id: string) => Promise<void> | void;
}) {
  if (signers.length === 0) {
    return (
      <div className="mt-4 rounded-lg border border-slate-200 px-3 py-8 text-center text-sm text-slate-500">
        No signers added
      </div>
    );
  }

  return (
    <div className="mt-4">
      {/* Mobile cards */}
      <div className="grid gap-3 md:hidden">
        {signers.map((s) => (
          <div key={s.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-slate-900 break-words">{s.name}</div>
                <div className="text-sm text-slate-600 break-words">{s.email}</div>
                <div className="mt-1 text-sm text-slate-600">{s.role}</div>
              </div>

              <button
                type="button"
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs hover:bg-slate-50"
                onClick={() => onRemove(s.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Name</th>
              <th className="px-3 py-2 text-left font-medium">Email</th>
              <th className="px-3 py-2 text-left font-medium">Role</th>
              <th className="px-3 py-2 text-right font-medium">Action</th>
            </tr>
          </thead>

          <tbody>
            {signers.map((s) => (
              <tr key={s.id} className="border-t border-slate-200">
                <td className="px-3 py-2 font-medium text-slate-900">{s.name}</td>
                <td className="px-3 py-2 text-slate-600">{s.email}</td>
                <td className="px-3 py-2 text-slate-600">{s.role}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs hover:bg-slate-50"
                    onClick={() => onRemove(s.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
