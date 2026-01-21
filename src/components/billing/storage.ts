// src/features/billing/storage.ts
import type { CartItem, Order, ActivePlan } from "@/types/billing";

const CART_KEY = "billing_cart_v1";
const HISTORY_KEY = "billing_history_v1";
const ACTIVE_KEY = "billing_active_plan_v1";

const safeJsonParse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export const loadCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  return safeJsonParse<CartItem[]>(localStorage.getItem(CART_KEY), []);
};

export const saveCart = (items: CartItem[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

export const loadHistory = (): Order[] => {
  if (typeof window === "undefined") return [];
  return safeJsonParse<Order[]>(localStorage.getItem(HISTORY_KEY), []);
};

export const saveHistory = (orders: Order[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(orders));
};

export const loadActivePlan = (): ActivePlan | null => {
  if (typeof window === "undefined") return null;
  return safeJsonParse<ActivePlan | null>(localStorage.getItem(ACTIVE_KEY), null);
};

export const saveActivePlan = (plan: ActivePlan | null) => {
  if (typeof window === "undefined") return;
  if (!plan) localStorage.removeItem(ACTIVE_KEY);
  else localStorage.setItem(ACTIVE_KEY, JSON.stringify(plan));
};
