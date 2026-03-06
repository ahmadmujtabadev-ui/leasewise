// src/features/billing/components/PlansTab.tsx
"use client";

import React, { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addToCart } from "@/redux/slices/billingCartSlice";
import { PlanCard } from "./PlanCard";
import { CartSummaryBar } from "./CartSummaryBar";
import { PRICING_CATALOG } from "@/constants/pricingCatalog";
import { RootState } from "@/redux/store";
import type { LoggedInUser } from "@/types/user";

// Products tenants are allowed to see
const TENANT_ALLOWED_KEYS = ["legal_notice", "demand_letter", "storage"];

const isTenantAllowed = (p: (typeof PRICING_CATALOG)[number]) =>
  TENANT_ALLOWED_KEYS.some((key) => p.id?.toLowerCase().includes(key));

export const PlansTab: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.billingCart.items);

  // Get logged in user and determine role
  const loggedInUser = useAppSelector(
    (s: RootState) => s.dashboard.loggedInUser
  ) as LoggedInUser | null;

  const isTenant = loggedInUser?.role === "tenant";

  // Filter catalog by kind, then apply tenant restrictions if needed
  const filterByKind = (kind: string) => {
    const items = PRICING_CATALOG.filter((p) => p.kind === kind);
    return isTenant ? items.filter(isTenantAllowed) : items;
  };

  const core = useMemo(() => filterByKind("plan"), [isTenant]);
  const services = useMemo(() => filterByKind("service"), [isTenant]);
  const addons = useMemo(() => filterByKind("addon"), [isTenant]);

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