// src/redux/slices/billingCartSlice.ts
import { loadCart, saveCart } from "@/components/billing/storage";
import { CartItem } from "@/types/billing";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type State = {
  items: CartItem[];
  hydrated: boolean;
};

const initialState: State = {
  items: [],
  hydrated: false,
};

const findIdx = (items: CartItem[], productId: string) =>
  items.findIndex((i) => i.productId === productId);

export const billingCartSlice = createSlice({
  name: "billingCart",
  initialState,
  reducers: {
    hydrateCart(state) {
      if (state.hydrated) return;
      state.items = loadCart();
      state.hydrated = true;
    },

    addToCart(state, action: PayloadAction<{ productId: string; qty?: number }>) {
      const qty = Math.max(1, action.payload.qty ?? 1);
      const idx = findIdx(state.items, action.payload.productId);

      if (idx >= 0) state.items[idx].qty += qty;
      else state.items.push({ productId: action.payload.productId, qty });

      saveCart(state.items);
    },

    incQty(state, action: PayloadAction<{ productId: string }>) {
      const idx = findIdx(state.items, action.payload.productId);
      if (idx < 0) return;
      state.items[idx].qty += 1;
      saveCart(state.items);
    },

    decQty(state, action: PayloadAction<{ productId: string }>) {
      const idx = findIdx(state.items, action.payload.productId);
      if (idx < 0) return;

      state.items[idx].qty -= 1;
      if (state.items[idx].qty <= 0) state.items.splice(idx, 1);

      saveCart(state.items);
    },

    removeFromCart(state, action: PayloadAction<{ productId: string }>) {
      state.items = state.items.filter((i) => i.productId !== action.payload.productId);
      saveCart(state.items);
    },

    clearCart(state) {
      state.items = [];
      saveCart(state.items);
    },
  },
});

export const { hydrateCart, addToCart, incQty, decQty, removeFromCart, clearCart } =
  billingCartSlice.actions;

export default billingCartSlice.reducer;
