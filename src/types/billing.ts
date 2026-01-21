// src/types/billing.ts
export type Money = {
  type: "one_time"; // cart is one-time in your requirement
  amount: number;
  currency: "USD";
  suffix?: string; // e.g. "per document"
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
  qty: number; // shopping-cart quantity
};

export type Order = {
  id: string;
  createdAt: string; // ISO
  items: Array<{ productId: string; name: string; unitPrice: number; qty: number }>;
  total: number;
  status: "paid" | "pending" | "failed";
};

export type ActivePlan = {
  productId: string;
  name: string;
  activatedAt: string; // ISO
};
