// src/features/billing/components/PlansTab.tsx
"use client";

import React, { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addToCart } from "@/redux/slices/billingCartSlice";
import { PlanCard } from "./PlanCard";
import { CartSummaryBar } from "./CartSummaryBar";
import { PRICING_CATALOG } from "@/constants/pricingCatalog";

export const PlansTab: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.billingCart.items);

  const core = useMemo(
    () => PRICING_CATALOG.filter((p) => p.kind === "plan"),
    []
  );
  const services = useMemo(
    () => PRICING_CATALOG.filter((p) => p.kind === "service"),
    []
  );
  const addons = useMemo(
    () => PRICING_CATALOG.filter((p) => p.kind === "addon"),
    []
  );

  return (
    <div className="space-y-10">
      <div className="text-center">
        <div className="text-xl font-bold text-slate-900">Choose the plan that fits your needs</div>
        <div className="mt-1 text-sm text-gray-500">
          All plans include core features with flexible add-ons available.
        </div>
      </div>

      {/* Top plans */}
      <div className="grid gap-6 md:grid-cols-3">
        {core.map((p) => (
          <PlanCard
            key={p.id}
            product={p}
            onAdd={() => dispatch(addToCart({ productId: p.id }))}
          />
        ))}
      </div>

      {/* Services */}
      <div className="grid gap-6 md:grid-cols-2">
        {services.map((p) => (
          <PlanCard
            key={p.id}
            product={p}
            onAdd={() => dispatch(addToCart({ productId: p.id }))}
          />
        ))}
      </div>

      {/* Add-ons */}
      {/* <div className="text-center">
        <div className="text-2xl font-bold text-slate-900">Optional Add-ons</div>
        <div className="mt-1 text-sm text-gray-500">Enhance your plan with these premium features</div>
      </div> */}

      <div className="grid gap-6 md:grid-cols-4">
        {addons.map((p) => (
          <PlanCard
            key={p.id}
            product={p}
            onAdd={() => dispatch(addToCart({ productId: p.id }))}
          />
        ))}
      </div>

      <CartSummaryBar items={cartItems} />
    </div>
  );
};
