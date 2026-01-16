/* eslint-disable @typescript-eslint/no-explicit-any */
import { createListenerMiddleware, isRejected } from "@reduxjs/toolkit";
import Toast from "@/components/Toast";

// Extract the best possible message from RTK action
const extractMsg = (action: any) => {
  // rejectWithValue("message")
  if (typeof action?.payload === "string" && action.payload.trim()) return action.payload;

  // sometimes payload is object: { message } or { error }
  const p = action?.payload;
  if (p?.message) return String(p.message);
  if (p?.error) return String(p.error);

  // default RTK error
  if (action?.error?.message) return String(action.error.message);

  return "Request failed";
};

export const subLeaseToastListener = createListenerMiddleware();

subLeaseToastListener.startListening({
  predicate: (action) =>
    // Any rejected thunk
    isRejected(action) &&
    // Only sublease module
    typeof action.type === "string" &&
    action.type.startsWith("subLease/"),
  effect: async (action) => {
    const msg = extractMsg(action);

    // Optional: avoid noisy duplicates
    if (!msg) return;

    Toast.fire({
      icon: "error",
      title: msg,
    });
  },
});
