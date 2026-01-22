export type Money = {
  type: "one_time";
  amount: number;
  currency: "USD";
  suffix?: string;
};

export type ProductKind = "plan" | "service" | "addon";

export type BillingProduct = {
  id: string;
  kind: ProductKind;
  name: string;
  description: string;
  price: Money;
  included: string[];
  isPopular?: boolean;
  iconKey:
    | "file_search"
    | "edit"
    | "mail"
    | "shuffle"
    | "gavel"
    | "file_text"
    | "badge_check"
    | "bell"
    | "cloud";
};

export type CartItem = {
  productId: string;
  qty: number;
};

/** ✅ Backend purchase item */
export type PurchaseItem = {
  item_id: string;
  name: string;
  kind: ProductKind;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type Purchase = {
  id: string;
  user_id: string;
  items: PurchaseItem[];
  total_amount: number;
  status: "pending" | "paid" | "failed" | "canceled";
  stripe_session_id: string;
  stripe_payment_intent_id: string | null;
  created_at: string;
  updated_at: string;
};

/** ✅ Purchased-plans summary item (backend aggregates) */
export type PurchasedPlanSummaryItem = {
  item_id: string;
  name: string;
  kind: ProductKind;
  quantity: number;
  unit_price: number;
  total_spent: number;
  first_purchased_at: string;
  last_purchased_at: string;
  purchase_count: number;
  status: "active" | "inactive";
};

export type PurchasedPlansSummary = {
  total_unique_plans: number;
  total_quantity: number;
  total_spent: number;
  plans_breakdown: {
    plans: number;
    services: number;
    addons: number;
  };
};

export type PurchasedPlansResponse = {
  user_id: string;
  purchased_plans: PurchasedPlanSummaryItem[];
  summary: PurchasedPlansSummary;
};

/** ✅ Create-session response payload */
export type CreateSessionResponse = {
  session_id: string;
  session_url: string;
  purchase_id: string;
  total_amount: number;
};
