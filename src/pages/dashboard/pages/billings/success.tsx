"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { clearCart, hydrateCart } from "@/redux/slices/billingCartSlice";
import { fetchPurchasesAsync, fetchPurchasedPlansAsync } from "@/services/billing/asyncThunk";

export default function BillingSuccessPage() {
  const dispatch = useAppDispatch();
  const sp = useSearchParams();

  const sessionId = sp.get("session_id") || "";
  const purchaseId = sp.get("purchase_id") || "";
  const shouldClearCart = Boolean(sessionId || purchaseId);

  useEffect(() => {
    dispatch(hydrateCart());

    // ✅ clear only when stripe provided success context (recommended)
    if (shouldClearCart) dispatch(clearCart());

    dispatch(fetchPurchasesAsync());
    dispatch(fetchPurchasedPlansAsync());
  }, [dispatch, shouldClearCart]);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[900px] space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 text-emerald-700" />
            <div className="min-w-0">
              <div className="text-xl font-bold text-emerald-900">Payment successful</div>
              <div className="mt-1 text-sm text-emerald-800">
                Your purchase is completed. We’re syncing your entitlements now.
              </div>

              {(sessionId || purchaseId) ? (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-white p-4">
                  <div className="text-sm font-semibold text-slate-900">Reference</div>
                  <div className="mt-2 space-y-1 text-xs text-gray-600">
                    {purchaseId ? <div>Purchase ID: <span className="font-semibold">{purchaseId}</span></div> : null}
                    {/* {sessionId ? <div>Stripe Session: <span className="font-semibold">{sessionId}</span></div> : null} */}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Sparkles className="h-4 w-4" />
              Next steps
            </div>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li>• Go to Billing → Current Plan to see all active products.</li>
              <li>• Go to Billing → History to view purchase records.</li>
              <li>• You can continue shopping and add more items.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="text-sm font-semibold text-slate-900">Actions</div>
            <div className="mt-4 flex flex-col gap-3">
              <Link
                href="/dashboard/pages/billings"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Go to Billing <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/dashboard/pages/billings?tab=plans"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-gray-50"
              >
                Continue Shopping
              </Link>

              <Link
                href="/dashboard/pages/cart"
                className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-gray-50"
              >
                View Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
