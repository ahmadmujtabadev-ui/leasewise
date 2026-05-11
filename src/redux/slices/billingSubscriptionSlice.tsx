/* eslint-disable @typescript-eslint/no-explicit-any */

import { createSlice } from "@reduxjs/toolkit";

import * as billingThunks from "@/services/billing/asyncThunk";
import { PurchasedPlanSummaryItem } from "@/types/billing";

type LoadingState = {
  purchases: boolean;
  purchasedPlans: boolean;
  couponCheckout: boolean;
};

type State = {
  loading: LoadingState;
  error?: string;

  purchases: any[];
  purchasesTotal: number;

  purchasedPlans: any[];
  summary: any | null;

  activePlan: PurchasedPlanSummaryItem | null;

  couponCheckoutResult: billingThunks.CouponCheckoutResponse | null;

  req: {
    purchases?: string;
    purchasedPlans?: string;
    couponCheckout?: string;
  };
};

const initialState: State = {
  loading: {
    purchases: false,
    purchasedPlans: false,
    couponCheckout: false,
  },
  error: undefined,

  purchases: [],
  purchasesTotal: 0,

  purchasedPlans: [],
  summary: null,

  activePlan: null,
  couponCheckoutResult: null,

  req: {},
};

const pickActivePlan = (items: PurchasedPlanSummaryItem[]) => {
  const active = items.filter((x) => x.status === "active");
  return active.find((x) => x.kind === "plan") || null;
};

export const billingSubscriptionSlice = createSlice({
  name: "billingSubscription",
  initialState,
  reducers: {
    clearBillingError(state) {
      state.error = undefined;
    },

    clearCouponCheckoutResult(state) {
      state.couponCheckoutResult = null;
    },

    resetBillingState() {
      return initialState;
    },

    consumeLocal(
      state,
      action: { payload: { item_id: string; qty?: number } }
    ) {
      const qty = Math.max(1, action.payload.qty ?? 1);
      const it = state.purchasedPlans.find((x) => x.item_id === action.payload.item_id);
      if (!it) return;

      it.quantity = Math.max(0, Number(it.quantity || 0) - qty);
      if (it.quantity <= 0) it.status = "inactive";

      state.activePlan = pickActivePlan(state.purchasedPlans);
    },
  },

  extraReducers: (builder) => {
    // Purchases
    builder.addCase(billingThunks.fetchPurchasesAsync.pending, (s, a) => {
      s.loading.purchases = true;
      s.error = undefined;
      s.req.purchases = a.meta.requestId;
    });

    builder.addCase(billingThunks.fetchPurchasesAsync.fulfilled, (s, a) => {
      if (s.req.purchases && s.req.purchases !== a.meta.requestId) return;
      s.loading.purchases = false;
      s.error = undefined;
      s.purchases = a.payload?.purchases || [];
      s.purchasesTotal = a.payload?.total || 0;
    });

    builder.addCase(billingThunks.fetchPurchasesAsync.rejected, (s, a) => {
      if (s.req.purchases && s.req.purchases !== a.meta.requestId) return;
      s.loading.purchases = false;
      s.error = (a?.payload as string) || a?.error?.message || "Failed to load purchases";
    });

    // Purchased plans
    builder.addCase(billingThunks.fetchPurchasedPlansAsync.pending, (s, a) => {
      s.loading.purchasedPlans = true;
      s.error = undefined;
      s.req.purchasedPlans = a.meta.requestId;
    });

    builder.addCase(billingThunks.fetchPurchasedPlansAsync.fulfilled, (s, a) => {
      if (s.req.purchasedPlans && s.req.purchasedPlans !== a.meta.requestId) return;
      s.loading.purchasedPlans = false;
      s.error = undefined;

      s.purchasedPlans = a.payload?.purchased_plans || [];
      s.summary = a.payload?.summary || null;
      s.activePlan = pickActivePlan(s.purchasedPlans);
    });

    builder.addCase(billingThunks.fetchPurchasedPlansAsync.rejected, (s, a) => {
      if (s.req.purchasedPlans && s.req.purchasedPlans !== a.meta.requestId) return;
      s.loading.purchasedPlans = false;
      s.error = (a?.payload as string) || a?.error?.message || "Failed to load entitlements";
    });

    // Coupon checkout
    builder.addCase(billingThunks.applyCouponCheckoutAsync.pending, (s, a) => {
      s.loading.couponCheckout = true;
      s.error = undefined;
      s.couponCheckoutResult = null;
      s.req.couponCheckout = a.meta.requestId;
    });

    builder.addCase(billingThunks.applyCouponCheckoutAsync.fulfilled, (s, a) => {
      if (s.req.couponCheckout && s.req.couponCheckout !== a.meta.requestId) return;
      s.loading.couponCheckout = false;
      s.error = undefined;
      s.couponCheckoutResult = a.payload;
    });

    builder.addCase(billingThunks.applyCouponCheckoutAsync.rejected, (s, a) => {
      if (s.req.couponCheckout && s.req.couponCheckout !== a.meta.requestId) return;
      s.loading.couponCheckout = false;
      s.error = (a?.payload as string) || a?.error?.message || "Failed to apply coupon";
    });
  },
});

export const {
  clearBillingError,
  clearCouponCheckoutResult,
  resetBillingState,
  consumeLocal,
} = billingSubscriptionSlice.actions;

export default billingSubscriptionSlice.reducer;