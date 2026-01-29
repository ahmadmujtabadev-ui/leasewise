/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect } from "react";
import { DashboardLayout } from "@/components/layouts";
import EstoppelStepper from "@/components/dashboard/estoppels/wizard/EstoppelStepper";
import SetupStep from "@/components/dashboard/estoppels/wizard/steps/SetupStep";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { useEstoppelWizard } from "@/hooks/userEstoppelWizard";
import { useEstoppelStepFromRoute } from "@/hooks/useEstoppalRoute";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";
import { useRouter } from "next/router";

export default function NewEstoppelWizard() {
  const wizard = useEstoppelWizard();
  const router = useRouter();

  const currentStep = useEstoppelStepFromRoute();
  const gate = useFeatureGate(FEATURE_IDS.ASSIGNMENT, {
    title: "Estoppel is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const dispatch = useAppDispatch();
  const leaseList = useAppSelector((s) => s.lease?.leaseList);
  const leases: any[] = leaseList?.my_lease ?? [];
  const leaseLoading = useAppSelector((s) => s.lease?.isLoading);
  const gateReady = (gate as any).ready ?? true;

  useEffect(() => {
    if (!gateReady) return;

    if (!gate.allowed) {
      gate.requireAccess();
      router.replace("/dashboard/pages/estoppel"); 
    }
  }, [gateReady, gate.allowed, gate.requireAccess, router]);

  useEffect(() => {
    dispatch(getUserLeasesAsync());
  }, [dispatch]);

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <EstoppelStepper current={currentStep} />

        {currentStep === 1 && (
          <SetupStep
            value={wizard.setup}
            onChange={wizard.setSetup}
            onContinue={wizard.handleContinueToDraft}
            loading={wizard.loadingSubmit}
            leases={leases}
            leaseLoading={leaseLoading}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
