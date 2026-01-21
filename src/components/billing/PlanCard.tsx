// src/components/billing/PlanCard.tsx
"use client";

import React from "react";
import { CheckCircle2, Plus } from "lucide-react";
import type { BillingProduct } from "@/types/billing";
import { ProductIcon } from "./iconMap";

export const PlanCard: React.FC<{
  product: BillingProduct;
  onAdd: () => void;
}> = ({ product, onAdd }) => {
  const { name, description, price, included, isPopular } = product;

  return (
    <div
      className={[
        "relative rounded-2xl border bg-white p-6 shadow-sm",
        isPopular ? "border-blue-300 ring-1 ring-blue-200" : "border-gray-200",
      ].join(" ")}
    >
      {isPopular && (
        <span className="absolute right-5 top-5 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-semibold text-white">
          POPULAR
        </span>
      )}

      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
          <ProductIcon iconKey={product.iconKey} />
        </div>
      </div>

      <div className="text-lg font-semibold text-gray-900">{name}</div>
      <div className="mt-1 text-sm text-gray-500">{description}</div>

      <div className="mt-5 flex items-end gap-2">
        <div className="text-3xl font-bold text-blue-600">
          ${price.amount.toFixed(2)}
        </div>
        {price.suffix ? (
          <div className="pb-1 text-xs text-gray-400">{price.suffix}</div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D8EEF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#257ddf]"
      >
        <Plus className="h-4 w-4" />
        Add to Cart
      </button>

      <div className="mt-6 text-[11px] font-semibold tracking-wide text-gray-500">
        WHAT’S INCLUDED
      </div>

      <ul className="mt-3 space-y-2 text-sm text-gray-600">
        {included.map((x) => (
          <li key={x} className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
