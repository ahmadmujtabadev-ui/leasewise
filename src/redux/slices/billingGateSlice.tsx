import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type GateState = {
  open: boolean;
  featureId: string | null;
  title?: string;
  message?: string;
  redirectTo?: string;
};

const initialState: GateState = {
  open: false,
  featureId: null,
  title: undefined,
  message: undefined,
  redirectTo: "/dashboard/pages/billings",
};

const billingGateSlice = createSlice({
  name: "billingGate",
  initialState,
  reducers: {
    openGateModal(
      state,
      action: PayloadAction<{
        featureId: string;
        title?: string;
        message?: string;
        redirectTo?: string;
      }>
    ) {
      state.open = true;
      state.featureId = action.payload.featureId;
      state.title = action.payload.title ?? "Upgrade Required";
      state.message =
        action.payload.message ??
        "This feature is not available on your current plan. Please purchase access to continue.";
      state.redirectTo = action.payload.redirectTo ?? "/dashboard/pages/billings";
    },
    closeGateModal(state) {
      state.open = false;
      state.featureId = null;
      state.title = undefined;
      state.message = undefined;
    },
  },
});

export const { openGateModal, closeGateModal } = billingGateSlice.actions;
export default billingGateSlice.reducer;
