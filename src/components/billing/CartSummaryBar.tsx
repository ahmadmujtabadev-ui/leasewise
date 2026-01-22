// src/components/billing/CartSummaryBar.tsx
"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { CartItem } from "@/types/billing";
import { getProductById } from "@/constants/pricingCatalog";

export const CartSummaryBar: React.FC<{ items: CartItem[] }> = ({ items }) => {
  const { count, total } = useMemo(() => {
    let c = 0;
    let t = 0;
    for (const it of items) {
      const p = getProductById(it.productId);
      if (!p) continue;
      c += it.qty;
      t += p.price.amount * it.qty;
    }
    return { count: c, total: t };
  }, [items]);

  if (count === 0) return null;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 px-4">
      <div className="mx-auto flex max-w-[980px] items-center justify-between rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gray-100 p-2">
            <ShoppingCart className="h-5 w-5 text-slate-900" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              {count} item{count > 1 ? "s" : ""} in cart
            </div>
            <div className="text-xs text-gray-500">Total: ${total.toFixed(2)}</div>
          </div>
        </div>

        <Link
          href="/dashboard/pages/cart"
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
};
