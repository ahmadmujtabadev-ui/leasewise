// src/features/billing/storage.ts
import type { CartItem } from "@/types/billing";

const CART_KEY = "billing_cart_v1";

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
