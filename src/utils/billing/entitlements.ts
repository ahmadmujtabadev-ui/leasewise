import type { RootState } from "@/redux/store";
import type { PurchasedPlanSummaryItem } from "@/types/billing";

export type EntitlementCheck = {
  ready: boolean;
  allowed: boolean;
  remaining: number;
  reason?: "not_purchased" | "inactive" | "insufficient";
  item?: PurchasedPlanSummaryItem | null;
};

/**
 * We prefer billingSubscription.purchasedPlans (fresh & normalized).
 * Fallback to user.profile.purchased_plans if needed.
 */
const readEntitlements = (s: RootState): PurchasedPlanSummaryItem[] => {
  const fromBilling = s.billingSubscription?.purchasedPlans || [];
  // console.log("s",s)
  if (fromBilling.length) return fromBilling;

  const fromUser = (s.user?.profile as Record<string, unknown>)?.purchased_plans || [];

  // console.log("fromUser", fromUser)
  return Array.isArray(fromUser) ? fromUser : [];
};

export const selectEntitlementCheck = (
  s: RootState,
  featureId: string,
  qtyNeeded = 1
): EntitlementCheck => {
  const items = readEntitlements(s);

  // if billing slice is currently loading, not "ready" yet
  const loading = !!s.billingSubscription?.loading?.purchasedPlans;

  // ready if we have some data OR not loading
  const ready = items.length > 0 || !loading;

  const it = items.find((x) => x.item_id === featureId) || null;
  
  if (!it) {
    return { ready, allowed: false, remaining: 0, reason: "not_purchased", item: null };
  }

  const remaining = Number(it.quantity || 0);

  if (it.status !== "active") {
    return { ready, allowed: false, remaining, reason: "inactive", item: it };
  }

  if (remaining < qtyNeeded) {
    return { ready, allowed: false, remaining, reason: "insufficient", item: it };
  }

  return { ready, allowed: true, remaining, item: it };
};
