"use client";

import React, { useEffect } from "react";
import { useEntitlementGuard } from "@/hooks/useFeatureGate.ts";

type Options = {
  qty?: number;
  redirectTo?: string;
  message?: string;
};

export function withEntitlementPageGuard<P>(
  featureId: string,
  options: Options = {}
) {
  return function wrap(Component: React.ComponentType<P>) {
    return function GuardedPage(props: P) {
      const gate = useEntitlementGuard(featureId, {
        qty: options.qty ?? 1,
        redirectTo: options.redirectTo ?? "/dashboard/pages/billings",
        message: options.message,
        consumeBefore: false,
        useServerConsume: false, // page visit shouldn't consume
      });

      useEffect(() => {
        // if entitlements are ready and not allowed => show modal
        if (gate.ready && !gate.allowed) gate.ensureAccess();
      }, [gate.ready, gate.allowed, gate.ensureAccess]);

      // while loading entitlements, you can show loader
      if (!gate.ready) return null;

      // if blocked, optionally render nothing (modal is shown)
      if (!gate.allowed) return null;

      return <Component {...props} />;
    };
  };
}
