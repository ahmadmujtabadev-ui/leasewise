// src/redux/slices/billingSubscriptionSlice.ts
import { loadActivePlan, loadHistory, saveActivePlan, saveHistory } from "@/components/billing/storage";
import { ActivePlan, Order } from "@/types/billing";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type State = {
  activePlan: ActivePlan | null;
  history: Order[];
  hydrated: boolean;
};

const initialState: State = {
  activePlan: null,
  history: [],
  hydrated: false,
};

export const billingSubscriptionSlice = createSlice({
  name: "billingSubscription",
  initialState,
  reducers: {
    hydrateBilling(state) {
      if (state.hydrated) return;
      state.activePlan = loadActivePlan();
      state.history = loadHistory();
      state.hydrated = true;
    },

    addOrder(state, action: PayloadAction<Order>) {
      state.history = [action.payload, ...state.history];
      saveHistory(state.history);
    },

    setActivePlan(state, action: PayloadAction<ActivePlan | null>) {
      state.activePlan = action.payload;
      saveActivePlan(state.activePlan);
    },
  },
});

export const { hydrateBilling, addOrder, setActivePlan } = billingSubscriptionSlice.actions;
export default billingSubscriptionSlice.reducer;
