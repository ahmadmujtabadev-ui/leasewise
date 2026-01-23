"use client";

import React from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { closeGateModal } from "@/redux/slices/billingGateSlice";
import { getProductById } from "@/constants/pricingCatalog"; // adjust if your file location differs

export default function BillingGateModal() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const gate = useAppSelector((s) => s.billingGate);

  if (!gate?.open) return null;

  const product = gate.featureId ? getProductById(gate.featureId) : null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        onClick={() => dispatch(closeGateModal())}
        aria-label="Close"
      />

      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">{gate.title || "Upgrade Required"}</h2>

        <p className="mt-2 text-sm text-slate-600">{gate.message}</p>

        {product ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-semibold text-slate-900">{product.name}</div>
            <div className="mt-1 text-xs text-slate-600">{product.description}</div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
              ${product.price.amount}
              {product.price.suffix ? (
                <span className="ml-1 text-xs font-normal text-slate-600">{product.price.suffix}</span>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            onClick={() => dispatch(closeGateModal())}
          >
            Cancel
          </button>

          <button
            type="button"
            className="rounded-lg bg-[#2D8EEF] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            onClick={() => {
              const to = gate.redirectTo || "/dashboard/pages/billings";
              dispatch(closeGateModal());
              router.push(to);
            }}
          >
            Go to Billing
          </button>
        </div>
      </div>
    </div>
  );
}
