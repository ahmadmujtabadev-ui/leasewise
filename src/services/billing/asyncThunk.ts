/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import ls from "localstorage-slim";
import { HttpService } from "@/services";
import { billingService } from "./billing.service";
import type { CartItem, CreateSessionResponse, Purchase, PurchasedPlansResponse } from "@/types/billing";

type ApiEnvelope<T> = {
  status: number;
  message: string;
  success: boolean;
  data?: T;
};

const setAuthToken = () => {
  const token = `${ls.get("access_token", { decrypt: true }) || ""}`;
  HttpService.setToken(token);
};

export const createCheckoutSessionAsync = createAsyncThunk<
  CreateSessionResponse,
  { cartItems: CartItem[]; successUrl: string; cancelUrl: string },
  { rejectValue: string }
>("billing/createCheckoutSession", async ({ cartItems, successUrl, cancelUrl }, { rejectWithValue }) => {
  try {
    setAuthToken();

    const items = (cartItems || []).map((x) => ({
      item_id: x.productId,
      quantity: x.qty,
    }));

    const payload = {
      items,
      success_url: successUrl,
      cancel_url: cancelUrl,
    };

    const res = (await billingService.createSession(payload)) as ApiEnvelope<CreateSessionResponse>;

    if (!res?.success || res?.status !== 200 || !res?.data?.session_url) {
      return rejectWithValue(res?.message || "Failed to create checkout session");
    }

    return res.data;
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to create checkout session");
  }
});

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
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch purchases");
  }
});

export const fetchPurchasedPlansAsync = createAsyncThunk<
  PurchasedPlansResponse,
  void,
  { rejectValue: string }
>("billing/fetchPurchasedPlans", async (_, { rejectWithValue }) => {
  try {
    setAuthToken();

    const res = (await billingService.getPurchasedPlans()) as ApiEnvelope<PurchasedPlansResponse>;
    // console.log("res", res)
    if (!res?.success || res?.status !== 200) {
      return rejectWithValue(res?.message || "Failed to fetch purchased plans");
    }

    return res.data as PurchasedPlansResponse;
  } catch (e: any) {
    return rejectWithValue(e?.response?.data?.message || e?.message || "Failed to fetch purchased plans");
  }
});
