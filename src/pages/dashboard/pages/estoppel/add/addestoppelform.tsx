import React, { useEffect } from "react";
import EstoppelStepper from "../../../../../components/dashboard/estoppels/wizard/EstoppelStepper";
import SetupStep from "../../../../../components/dashboard/estoppels/wizard/steps/SetupStep";
import { useEstoppelWizard } from "@/hooks/userEstoppelWizard";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";

export default function NewEstoppelWizard() {
  const wizard = useEstoppelWizard();
  const dispatch = useAppDispatch();
  const leaseList = useAppSelector((s) => s.lease?.leaseList);
  const leases: any[] = leaseList?.my_lease ?? [];
  const leaseLoading = useAppSelector((s) => s.lease?.isLoading);
  const isOpen = true;

  useEffect(() => {
    if (isOpen) {
      dispatch(getUserLeasesAsync());
    }
  }, [dispatch, isOpen]);

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <EstoppelStepper current={wizard.step} />

        {wizard.step === 1 && (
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
