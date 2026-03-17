"use client";

import React, { useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { addToCart } from "@/redux/slices/billingCartSlice";
import { PlanCard } from "./PlanCard";
import { CartSummaryBar } from "./CartSummaryBar";
import { PRICING_CATALOG } from "@/constants/pricingCatalog";
import { RootState } from "@/redux/store";
import type { LoggedInUser } from "@/types/user";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

// Products tenants are allowed to see
const TENANT_ALLOWED_KEYS = ["legal_notice", "demand_letter", "storage"];
const EVICTION_PRODUCT_ID = "eviction";

const isTenantAllowed = (p: (typeof PRICING_CATALOG)[number]) =>
  TENANT_ALLOWED_KEYS.some((key) => p.id?.toLowerCase().includes(key));

export const PlansTab: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((s) => s.billingCart.items);
  const { confirm, ConfirmModal } = useConfirmDeduction();

  const loggedInUser = useAppSelector(
    (s: RootState) => s.dashboard.loggedInUser
  ) as LoggedInUser | null;

  const isTenant = loggedInUser?.role === "tenant";

  const filterByKind = (kind: string) => {
    const items = PRICING_CATALOG.filter((p) => p.kind === kind);
    return isTenant ? items.filter(isTenantAllowed) : items;
  };

  const core = useMemo(() => filterByKind("plan"), [isTenant]);
  const services = useMemo(() => filterByKind("service"), [isTenant]);
  const addons = useMemo(() => filterByKind("addon"), [isTenant]);

  const handleAddToCart = async (productId: string) => {
    if (productId === EVICTION_PRODUCT_ID) {
      const accepted = await confirm({
        title: "Important Notice",
        description: (
          <div className="space-y-2 text-sm text-slate-600">
            <p>This payment excludes court filing fees.</p>
            <p>
              Filing fees must be paid separately at the court during in-person
              submission.
            </p>
          </div>
        ),
        confirmText: "I Understand",
        cancelText: "Cancel",
        variant: "danger",
        lockBackdrop: true,
      });

      if (!accepted) return;
    }

    dispatch(addToCart({ productId }));
  };

  return (
    <>
      {ConfirmModal}

      <div className="space-y-10">
        <div className="text-center">
          <div className="text-xl font-bold text-slate-900">
            Choose the plan that fits your needs
          </div>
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
              onAdd={() => void handleAddToCart(p.id)}
            />
          ))}
        </div>

        {/* Services */}
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((p) => (
            <PlanCard
              key={p.id}
              product={p}
              onAdd={() => void handleAddToCart(p.id)}
            />
          ))}
        </div>

        {/* Add-ons */}
        <div className="grid gap-6 md:grid-cols-4">
          {addons.map((p) => (
            <PlanCard
              key={p.id}
              product={p}
              onAdd={() => void handleAddToCart(p.id)}
            />
          ))}
        </div>

        <CartSummaryBar items={cartItems} />
      </div>
    </>
  );
};