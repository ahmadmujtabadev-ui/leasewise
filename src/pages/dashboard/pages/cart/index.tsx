"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  Loader2,
  TicketPercent,
} from "lucide-react";

import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  hydrateCart,
  incQty,
  decQty,
  removeFromCart,
  clearCart,
} from "@/redux/slices/billingCartSlice";
import { getProductById } from "@/constants/pricingCatalog";
import {
  createCheckoutSessionAsync,
  applyCouponCheckoutAsync,
  fetchPurchasedPlansAsync,
  fetchPurchasesAsync,
} from "@/services/billing/asyncThunk";

type Line = {
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  kind: string;
};

function CartItemRow({
  line,
  onInc,
  onDec,
  onRemove,
}: {
  line: Line;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-slate-900">{line.name}</div>
        <div className="mt-1 text-xs text-gray-500">${line.unitPrice.toFixed(2)} each</div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onDec}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>

          <div className="min-w-[40px] text-center text-sm font-semibold text-slate-900">
            {line.qty}
          </div>

          <button
            type="button"
            onClick={onInc}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onRemove}
            className="ml-2 inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-semibold text-slate-900 hover:bg-gray-50"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
            Remove
          </button>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <div className="text-sm font-semibold text-slate-900">
          ${line.lineTotal.toFixed(2)}
        </div>
        <div className="mt-1 text-xs text-gray-500">{line.kind}</div>
      </div>
    </div>
  );
}

function OrderSummary({
  total,
  count,
  couponCode,
  onCouponCodeChange,
  onCheckout,
  onCouponCheckout,
  stripeLoading,
  couponLoading,
  onClear,
  disabled,
}: {
  total: number;
  count: number;
  couponCode: string;
  onCouponCodeChange: (value: string) => void;
  stripeLoading: boolean;
  couponLoading: boolean;
  disabled: boolean;
  onCheckout: () => void;
  onCouponCheckout: () => void;
  onClear: () => void;
}) {
  const busy = stripeLoading || couponLoading;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="text-lg font-semibold text-slate-900">Order Summary</div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="text-gray-600">Items</div>
        <div className="font-semibold text-slate-900">{count}</div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-4">
        <div className="text-sm font-semibold text-gray-700">Total</div>
        <div className="text-lg font-bold text-slate-900">${total.toFixed(2)}</div>
      </div>

      <button
        type="button"
        disabled={disabled || busy}
        onClick={onCheckout}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D8EEF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#257ddf] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {stripeLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Proceed to Stripe Checkout
      </button>

      <div className="mt-5 rounded-xl border border-dashed border-gray-300 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <TicketPercent className="h-4 w-4" />
          Have a coupon code?
        </div>

        <input
          type="text"
          value={couponCode}
          onChange={(e) => onCouponCodeChange(e.target.value)}
          placeholder="Enter coupon code"
          className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none ring-0 placeholder:text-gray-400 focus:border-[#2D8EEF]"
        />

        <button
          type="button"
          disabled={disabled || busy || !couponCode.trim()}
          onClick={onCouponCheckout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#2D8EEF] bg-white px-4 py-3 text-sm font-semibold text-[#2D8EEF] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Pay with Coupon
        </button>
      </div>

      <button
        type="button"
        disabled={disabled || busy}
        onClick={onClear}
        className="mt-3 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Clear Cart
      </button>

      <div className="mt-4 text-xs text-gray-500">
        Use Stripe for normal payment, or apply a valid coupon code for covered items.
      </div>
    </div>
  );
}

export default function CartPage() {
  const dispatch = useAppDispatch();

  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [couponCode, setCouponCode] = useState("");

  useEffect(() => {
    dispatch(hydrateCart());
  }, [dispatch]);

  const cartItems = useAppSelector((s) => s.billingCart.items);
  const couponLoading = useAppSelector(
    (s) => s.billingSubscription.loading.couponCheckout
  );

  const lines: Line[] = useMemo(() => {
    return cartItems
      .map((it) => {
        const p = getProductById(it.productId);
        if (!p) return null;

        return {
          productId: it.productId,
          name: p.name,
          unitPrice: p.price.amount,
          qty: it.qty,
          lineTotal: p.price.amount * it.qty,
          kind: p.kind,
        };
      })
      .filter(Boolean) as Line[];
  }, [cartItems]);

  const total = useMemo(() => lines.reduce((sum, x) => sum + x.lineTotal, 0), [lines]);
  const count = useMemo(() => lines.reduce((sum, x) => sum + x.qty, 0), [lines]);

  const startStripeCheckout = async () => {
    if (cartItems.length === 0) return;

    setLoadingCheckout(true);
    try {
      const successUrl = `${window.location.origin}/dashboard/pages/billings/success`;
      const cancelUrl = `${window.location.origin}/dashboard/pages/billings/cancel`;

      const res = await dispatch(
        createCheckoutSessionAsync({ cartItems, successUrl, cancelUrl })
      ).unwrap();

      window.location.href = res.session_url;
    } catch (e: unknown) {
      if (
        e &&
        typeof e === "object" &&
        "message" in e &&
        typeof (e as { message: unknown }).message === "string"
      ) {
        alert((e as { message: string }).message);
      } else if (typeof e === "string") {
        alert(e);
      } else {
        alert("Checkout failed");
      }
    } finally {
      setLoadingCheckout(false);
    }
  };

  const startCouponCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!couponCode.trim()) {
      alert("Please enter a coupon code");
      return;
    }

    try {
      const res = await dispatch(
        applyCouponCheckoutAsync({
          couponKey: couponCode.trim(),
          cartItems,
        })
      ).unwrap();

      await Promise.all([
        dispatch(fetchPurchasesAsync()),
        dispatch(fetchPurchasedPlansAsync()),
      ]);

      dispatch(clearCart());
      setCouponCode("");

      alert(res?.message || "Coupon applied successfully");
      window.location.href = `${window.location.origin}/dashboard/pages/billings/success`;
    } catch (e: unknown) {
      if (
        e &&
        typeof e === "object" &&
        "message" in e &&
        typeof (e as { message: unknown }).message === "string"
      ) {
        alert((e as { message: string }).message);
      } else if (typeof e === "string") {
        alert(e);
      } else {
        alert("Coupon checkout failed");
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-[980px] space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-100 p-2">
              <ShoppingCart className="h-5 w-5 text-slate-900" />
            </div>
            <div>
              <div className="text-xl font-semibold text-slate-900">Cart</div>
              <div className="mt-1 text-sm text-gray-500">
                Confirm your order, adjust quantities, or pay using a coupon code.
              </div>
            </div>
          </div>
        </div>

        {lines.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
            Your cart is empty. Go to Billing → Plans to add items.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-3">
              {lines.map((line) => (
                <CartItemRow
                  key={line.productId}
                  line={line}
                  onInc={() => dispatch(incQty({ productId: line.productId }))}
                  onDec={() => dispatch(decQty({ productId: line.productId }))}
                  onRemove={() => dispatch(removeFromCart({ productId: line.productId }))}
                />
              ))}
            </div>

            <OrderSummary
              total={total}
              count={count}
              couponCode={couponCode}
              onCouponCodeChange={setCouponCode}
              stripeLoading={loadingCheckout}
              couponLoading={couponLoading}
              disabled={lines.length === 0}
              onCheckout={startStripeCheckout}
              onCouponCheckout={startCouponCheckout}
              onClear={() => dispatch(clearCart())}
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}