"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, ShoppingCart, ArrowLeft } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { hydrateCart } from "@/redux/slices/billingCartSlice";
import { fetchPurchasesAsync, fetchPurchasedPlansAsync } from "@/services/billing/asyncThunk";

export default function BillingCancelPage() {
  const dispatch = useAppDispatch();
  const sp = useSearchParams();

  const sessionId = sp.get("session_id") || "";
  const purchaseId = sp.get("purchase_id") || "";

  useEffect(() => {
    dispatch(hydrateCart());

    // helpful: show pending session in purchases (if backend created a pending purchase record)
    dispatch(fetchPurchasesAsync());
    dispatch(fetchPurchasedPlansAsync());
  }, [dispatch]);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[900px] space-y-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <div className="flex items-start gap-3">
            <XCircle className="mt-0.5 h-7 w-7 text-rose-700" />
            <div className="min-w-0">
              <div className="text-xl font-bold text-rose-900">Checkout canceled</div>
              <div className="mt-1 text-sm text-rose-800">
                You canceled the Stripe checkout. Your cart is still saved.
              </div>

              {(sessionId || purchaseId) ? (
                <div className="mt-4 rounded-xl border border-rose-200 bg-white p-4">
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
            <div className="text-sm font-semibold text-slate-900">What you can do</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li>• Return to cart and update quantities.</li>
              <li>• Try checkout again when you’re ready.</li>
              <li>• Visit Billing → History to see pending attempts.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="text-sm font-semibold text-slate-900">Actions</div>

            <div className="mt-4 flex flex-col gap-3">
              <Link
                href="/dashboard/pages/cart"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <ShoppingCart className="h-4 w-4" />
                Back to Cart
              </Link>

              <Link
                href="/dashboard/pages/billings"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Go to Billing
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
