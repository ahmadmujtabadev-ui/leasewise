// src/pages/dashboard/pages/billing/index.tsx
"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { hydrateCart } from "@/redux/slices/billingCartSlice";
import { hydrateBilling } from "@/redux/slices/billingSubscriptionSlice";
import { BillingTabs } from "@/components/billing/Tabs";
import { TabKey } from "@/components/billing/Tabs";
import { PlansTab } from "@/components/billing/PlansTab";
import { ActivePlanTab } from "@/components/billing/ActivePlanTab";
import { HistoryTab } from "@/components/billing/HistoryTab";

export default function BillingPage() {
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<TabKey>("plans");

  useEffect(() => {
    dispatch(hydrateCart());
    dispatch(hydrateBilling());
  }, [dispatch]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="text-xl font-semibold text-slate-900">Billing</div>
          <div className="mt-1 text-sm text-gray-500">
            Manage your plans, add-ons, purchases, and invoices.
          </div>

          <div className="mt-5">
            <BillingTabs value={tab} onChange={setTab} />
          </div>
        </div>

        {tab === "plans" ? <PlansTab /> : null}
        {tab === "active" ? <ActivePlanTab /> : null}
        {tab === "history" ? <HistoryTab /> : null}
      </div>
    </DashboardLayout>
  );
}
