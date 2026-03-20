/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useAppSelector } from "@/hooks/hooks";
import type { Purchase } from "@/types/billing";

function StatusPill({ status }: { status: Purchase["status"] }) {
  if (status === "paid") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
        Paid
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
        <Clock className="mr-1 h-3.5 w-3.5" />
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-800">
      <XCircle className="mr-1 h-3.5 w-3.5" />
      Failed
    </span>
  );
}

function fmtMoney(n: number) {
  return `$${Number(n || 0).toFixed(2)}`;
}

function fmtDate(raw: string) {
  try {
    return new Date(raw).toLocaleString();
  } catch {
    return raw;
  }
}

function orderTitle(p: Purchase) {
  const names = (p.items || []).map((x) => x.name).filter(Boolean);
  const head = names.slice(0, 2).join(", ");
  return names.length > 2 ? `${head} +${names.length - 2} more` : head || "Purchase";
}

export const HistoryTab: React.FC = () => {
  const purchases = useAppSelector((s) => s.billingSubscription.purchases);
  const total = useAppSelector((s) => s.billingSubscription.purchasesTotal);
  const loading = useAppSelector((s) => s.billingSubscription.loading.purchases);
  const error = useAppSelector((s) => s.billingSubscription.error);

  const rows = useMemo(() => purchases || [], [purchases]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-semibold text-gray-900">Purchase History</div>
          <div className="mt-1 text-sm text-gray-500">
            Your past Stripe purchases. Total records: <span className="font-semibold">{total}</span>
          </div>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-700">
            Loading…
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[860px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Date</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Order</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Amount</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Status</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Stripe</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                  No purchases yet.
                </td>
              </tr>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 text-sm text-gray-900">{fmtDate(p.created_at)}</td>
                  <td className="py-3 text-sm text-gray-700">
                    <div className="font-semibold text-slate-900">{orderTitle(p)}</div>
                    <div className="mt-1 text-xs text-gray-500">
                      Items: {(p.items || []).reduce((sum: number, x: any) => sum + (x.quantity || 0), 0)}                    </div>
                  </td>
                  <td className="py-3 text-sm font-semibold text-gray-900">{fmtMoney(p.total_amount)}</td>
                  <td className="py-3">
                    <StatusPill status={p.status} />
                  </td>
                  <td className="py-3 text-xs text-gray-500">
                    <div className="truncate">Session: {p.stripe_session_id || "—"}</div>
                    <div className="truncate">PI: {p.stripe_payment_intent_id || "—"}</div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
