import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import loiReducer from './slices/loiSlice';
import leaseReducer from './slices/leaseSlice';
import dashbordReducer from './slices/dashboardSlice';
import clauseReducer from './slices/clauseSlice'
import partyReducer from "@/redux/slices/partySlice";
import assignmentReducer from './slices/assignmentSlice';
import ammendmentReducer from './slices/ammendmentSlice'
import  legalReducer  from './slices/legalNoticeSlice';
import evictionReducer from './slices/evictionSlice'
import estoppelReducer from './slices/estoppel'
import subLeaseReducer from "./slices/subLeaseSlice";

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
    legalNotice : legalReducer,
    eviction : evictionReducer,
    estoppel: estoppelReducer,
    subLease: subLeaseReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
