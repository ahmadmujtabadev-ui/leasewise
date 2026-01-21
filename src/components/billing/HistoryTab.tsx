// src/features/billing/components/HistoryTab.tsx
"use client";

import React from "react";
import { Download, CheckCircle2 } from "lucide-react";
import { useAppSelector } from "@/hooks/hooks";

export const HistoryTab: React.FC = () => {
  const orders = useAppSelector((s) => s.billingSubscription.history);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="text-lg font-semibold text-gray-900">Subscription History</div>
      <div className="mt-1 text-sm text-gray-500">Your past purchases and invoices.</div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Date</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Order</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Amount</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Status</th>
              <th className="py-3 text-left text-sm font-semibold text-gray-600">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                  No purchases yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 text-sm text-gray-900">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-sm text-gray-700">
                    {o.items.slice(0, 2).map((it) => it.name).join(", ")}
                    {o.items.length > 2 ? ` +${o.items.length - 2} more` : ""}
                  </td>
                  <td className="py-3 text-sm text-gray-900">${o.total.toFixed(2)}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      {o.status === "paid" ? "Paid" : o.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      className="flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700"
                      onClick={() => alert("TODO: download invoice PDF")}
                    >
                      <Download className="mr-1 h-4 w-4" />
                      Download PDF
                    </button>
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
