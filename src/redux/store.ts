import { configureStore } from "@reduxjs/toolkit";

import userReducer from "./slices/userSlice";
import loiReducer from "./slices/loiSlice";
import leaseReducer from "./slices/leaseSlice";
import dashbordReducer from "./slices/dashboardSlice";
import clauseReducer from "./slices/clauseSlice";
import partyReducer from "@/redux/slices/partySlice";
import assignmentReducer from "./slices/assignmentSlice";
import ammendmentReducer from "./slices/ammendmentSlice";
import legalReducer from "./slices/legalNoticeSlice";
import evictionReducer from "./slices/evictionSlice";
import estoppelReducer from "./slices/estoppel";
import subLeaseReducer from "./slices/subLeaseSlice";
import billingCartReducer from "@/redux/slices/billingCartSlice";
import billingSubscriptionReducer from "@/redux/slices/billingSubscriptionSlice";
import billingGateReducer from "@/redux/slices/billingGateSlice";
// ✅ ADD THIS IMPORT
import docStorageReducer from "./slices/docStorageSlice";

// ✅ middleware
import { subLeaseToastListener } from "./middleware/subLeaseToastListener";
import  renewalReducer from './slices/reminderSlice'
export const store = configureStore({
  reducer: {
    user: userReducer,
    party: partyReducer,
    loi: loiReducer,
    lease: leaseReducer,
    dashboard: dashbordReducer,
    clause: clauseReducer,
    assignment: assignmentReducer,
    ammendment: ammendmentReducer,
    legalNotice: legalReducer,
    eviction: evictionReducer,
    estoppel: estoppelReducer,
    subLease: subLeaseReducer,
    billingCart: billingCartReducer,
    billingSubscription: billingSubscriptionReducer,
    docStorage: docStorageReducer,
    billingGate: billingGateReducer,
    renewal: renewalReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).prepend(subLeaseToastListener.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
