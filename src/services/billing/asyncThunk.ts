/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "@/services";
import { billingService } from "./billing.service";

type ApiEnvelope<T> = {
  status: number;
  message: string;
  success: boolean;
  data?: T;
};
// types/billing.ts

export type CartItem = {
  productId: string;
  qty: number;
};

export type CreateSessionResponse = {
  session_url: string;
};

export type Purchase = {
  _id: string;
  item_id: string;
  quantity: number;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PurchasedPlanSummaryItem = {
  item_id: string;
  quantity: number;
  status: "active" | "inactive" | string;
  kind?: "plan" | "addon" | string;
};

export type PurchasedPlansSummary = {
  total_active?: number;
  total_items?: number;
};

export type PurchasedPlansResponse = {
  purchased_plans: PurchasedPlanSummaryItem[];
  summary: PurchasedPlansSummary | null;
};

export type CouponCheckoutPayload = {
  couponKey: string;
  cartItems: CartItem[];
};

export type CouponCheckoutResponse = {
  coupon_key?: string;
  message?: string;
  success?: boolean;
  order_id?: string;
  purchase_id?: string;
  purchased_items?: Array<{
    item_id: string;
    quantity: number;
  }>;
};

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true }) || ""}`;
  HttpService.setToken(token);
};

const mapCartItemsToApiItems = (cartItems: CartItem[]) =>
  (cartItems || [])
    .filter((x) => x?.productId && Number(x?.qty) > 0)
    .map((x) => ({
      item_id: x.productId,
      quantity: Number(x.qty),
    }));

export const createCheckoutSessionAsync = createAsyncThunk<
  CreateSessionResponse,
  { cartItems: CartItem[]; successUrl: string; cancelUrl: string },
  { rejectValue: string }
>(
  "billing/createCheckoutSession",
  async ({ cartItems, successUrl, cancelUrl }, { rejectWithValue }) => {
    try {
      setAuthToken();

      const items = mapCartItemsToApiItems(cartItems);

      const payload = {
        items,
        success_url: successUrl,
        cancel_url: cancelUrl,
      };

      const res =
        (await billingService.createSession(payload)) as ApiEnvelope<CreateSessionResponse>;

      if (!res?.success || res?.status !== 200 || !res?.data?.session_url) {
        return rejectWithValue(res?.message || "Failed to create checkout session");
      }

      return res.data;
    } catch (e: any) {
      return rejectWithValue(
        e?.response?.data?.message || e?.message || "Failed to create checkout session"
      );
    }
  }
);

export const applyCouponCheckoutAsync = createAsyncThunk<
  CouponCheckoutResponse,
  CouponCheckoutPayload,
  { rejectValue: string }
>(
  "billing/applyCouponCheckout",
  async ({ couponKey, cartItems }, { rejectWithValue }) => {
    try {
      setAuthToken();

      const normalizedCouponKey = couponKey?.trim();
      if (!normalizedCouponKey) {
        return rejectWithValue("Coupon code is required");
      }

      const items = mapCartItemsToApiItems(cartItems);
      if (!items.length) {
        return rejectWithValue("Cart is empty");
      }

      const payload = {
        coupon_key: normalizedCouponKey,
        items,
      };

      const res =
        (await billingService.applyCoupon(payload)) as ApiEnvelope<CouponCheckoutResponse>;

      if (!res?.success || (res?.status !== 200 && res?.status !== 201)) {
        return rejectWithValue(res?.message || "Failed to apply coupon");
      }

      return {
        ...res.data,
        success: true,
        message: res?.message || res?.data?.message || "Coupon applied successfully",
        coupon_key: normalizedCouponKey,
      };
    } catch (e: any) {
      return rejectWithValue(
        e?.response?.data?.message || e?.message || "Failed to apply coupon"
      );
    }
  }
);

export const fetchPurchasesAsync = createAsyncThunk<
  { purchases: Purchase[]; total: number },
  void,
  { rejectValue: string }
>("billing/fetchPurchases", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await billingService.getPurchases()) as ApiEnvelope<{
      purchases: Purchase[];
      total: number;
    }>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch purchases");
    }

    return {
      purchases: res?.data?.purchases || [],
      total: Number(res?.data?.total || 0),
    };
  } catch (e: any) {
    return rejectWithValue(
      e?.response?.data?.message || e?.message || "Failed to fetch purchases"
    );
  }
});

export const fetchPurchasedPlansAsync = createAsyncThunk<
  PurchasedPlansResponse,
  void,
  { rejectValue: string }
>("billing/fetchPurchasedPlans", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res =
      (await billingService.getPurchasedPlans()) as ApiEnvelope<PurchasedPlansResponse>;

    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch purchased plans");
    }

    return res.data as PurchasedPlansResponse;
  } catch (e: any) {
    return rejectWithValue(
      e?.response?.data?.message || e?.message || "Failed to fetch purchased plans"
    );
  }
});