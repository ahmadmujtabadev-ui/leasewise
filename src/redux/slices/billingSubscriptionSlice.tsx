 
import { createSlice } from "@reduxjs/toolkit";
import type { Purchase, PurchasedPlanSummaryItem, PurchasedPlansSummary } from "@/types/billing";
import * as billingThunks from "@/services/billing/asyncThunk";

type LoadingState = {
  purchases: boolean;
  purchasedPlans: boolean;
};

type State = {
  loading: LoadingState;
  error?: string;

  purchases: Purchase[];
  purchasesTotal: number;

  purchasedPlans: PurchasedPlanSummaryItem[];
  summary: PurchasedPlansSummary | null;

  /** ✅ for feature gating: first active item where kind==="plan" */
  activePlan: PurchasedPlanSummaryItem | null;

  /** request ids (avoid old response overriding new state) */
  req: {
    purchases?: string;
    purchasedPlans?: string;
  };
};

const initialState: State = {
  loading: { purchases: false, purchasedPlans: false },
  error: undefined,

  purchases: [],
  purchasesTotal: 0,

  purchasedPlans: [],
  summary: null,
  activePlan: null,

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
    resetBillingState() {
      return initialState;
    },

    // ✅ consume locally (optimistic)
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
    // ---------------- Purchases ----------------
    builder.addCase(billingThunks.fetchPurchasesAsync.pending, (s, a) => {
      s.loading.purchases = true;
      s.error = undefined;
      s.req.purchases = a.meta.requestId;
    });

    builder.addCase(billingThunks.fetchPurchasesAsync.fulfilled, (s, a) => {
      if (s.req.purchases && s.req.purchases !== a.meta.requestId) return; // ignore stale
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

    // ---------------- Purchased plans summary ----------------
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
  },
});

export const { clearBillingError, resetBillingState, consumeLocal } =
  billingSubscriptionSlice.actions;

export default billingSubscriptionSlice.reducer;
