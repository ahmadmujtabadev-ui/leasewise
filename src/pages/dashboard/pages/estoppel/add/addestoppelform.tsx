"use client";

import React, { useEffect } from "react";
import { DashboardLayout } from "@/components/layouts";
import EstoppelStepper from "@/components/dashboard/estoppels/wizard/EstoppelStepper";
import SetupStep from "@/components/dashboard/estoppels/wizard/steps/SetupStep";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { useEstoppelWizard } from "@/hooks/userEstoppelWizard";
import { useEstoppelStepFromRoute } from "@/hooks/useEstoppalRoute";

export default function NewEstoppelWizard() {
  const wizard = useEstoppelWizard();
  const currentStep = useEstoppelStepFromRoute();

  const dispatch = useAppDispatch();
  const leaseList = useAppSelector((s) => s.lease?.leaseList);
  const leases: any[] = leaseList?.my_lease ?? [];
  const leaseLoading = useAppSelector((s) => s.lease?.isLoading);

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

        {/* Example:
        {currentStep === 2 && <DraftStep ... />}
        {currentStep === 3 && <FinalizeStep ... />}
        {currentStep === 4 && <DoneStep ... />}
        */}
      </div>
    </DashboardLayout>
  );
}
