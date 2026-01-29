"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { openGateModal } from "@/redux/slices/billingGateSlice";
import { selectEntitlementCheck } from "@/utils/billing/entitlements";

type Options = {
  qtyNeeded?: number;
  redirectTo?: string;
  title?: string;
  message?: string;
};

export function useFeatureGate(featureId: string, opts: Options = {}) {
  const dispatch = useAppDispatch();

  const check = useAppSelector((s) =>
    selectEntitlementCheck(s, featureId, opts.qtyNeeded ?? 1)
  );

  const requireAccess = useCallback(() => { 
    if (check.allowed) return true;

    const msg =
      opts.message ??
      (check.reason === "insufficient"
        ? "You have no remaining credits for this feature. Please purchase again to continue."
        : "This feature is not available on your current plan. Please purchase access to continue.");

    dispatch(
      openGateModal({
        featureId,
        title: opts.title ?? "Upgrade Required",
        message: msg,
        redirectTo: opts.redirectTo ?? "/dashboard/pages/billings",
      })
    );

    return false;
  }, [check.allowed, check.reason, dispatch, featureId, opts.message, opts.redirectTo, opts.title]);

  return {
    ...check,
    requireAccess,
  };
}
