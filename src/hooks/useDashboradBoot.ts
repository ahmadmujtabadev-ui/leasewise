/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef } from "react";
import ls from "localstorage-slim";
import * as billingThunks from "@/services/billing/asyncThunk";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";

export function useDashboardBoot(dispatch: any) {
  const bootRef = useRef(false);

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;

    dispatch(getLoggedInUserAsync());

    const token = ls.get("access_token", { decrypt: true });
    if (token) dispatch(billingThunks.fetchPurchasedPlansAsync());
  }, [dispatch]);
}
