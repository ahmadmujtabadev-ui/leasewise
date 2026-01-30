"use client";

// pages/eviction/[eviction_id].tsx

import React, { useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/router";
import { EvictionStepper } from "@/components/dashboard/eviction/evictionStepper";
import { Step1IntakeEligibility } from "@/components/dashboard/eviction/Step1IntakeEligibilty";
import { Step2NoticeToVacate } from "@/components/dashboard/eviction/Step2NoticeToVocate";
import { Step3CureVacateTimer } from "@/components/dashboard/eviction/Step3CureVocateTimer";
import { Step4PreFilingPetition } from "@/components/dashboard/eviction/Step4PreFilingPetition";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { setCurrentStep } from "@/redux/slices/evictionSlice";
import { DashboardLayout } from "@/components/layouts";
import Step5FileCaseService from "@/components/dashboard/eviction/Step5FileCaseService";
import Step6HearingJudgment from "@/components/dashboard/eviction/Step6HearningJugdement";
import Step7PostJudgment from "@/components/dashboard/eviction/Step7PostJugdement";
import Step8Reviews from "@/components/dashboard/eviction/Step8Reviews";

// ✅ add this
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction"; // adjust path if different

const parseStep = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  const n = Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.min(8, Math.max(1, n));
};

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const EvictionFlowSlugPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentStep } = useAppSelector((s) => s.eviction);

  // ✅ confirm modal hook
  const { confirm, ConfirmModal } = useConfirmDeduction();

  const evictionId = useMemo(
    () => getParam(router.query.eviction_id),
    [router.query.eviction_id]
  );

  const stepFromQuery = useMemo(
    () => parseStep(router.query.step),
    [router.query.step]
  );

  useEffect(() => {
    dispatch(setCurrentStep(stepFromQuery));
  }, [dispatch, stepFromQuery]);

  const goStep = useCallback(
    (step: number) => {
      if (!evictionId) return;
      router.push(`/dashboard/pages/eviction/${evictionId}?step=${step}`);
    },
    [router, evictionId]
  );

  // ✅ update Next: open modal only on step 1
  const handleNext = useCallback(() => {
    if (currentStep === 1) {
      confirm({
        title: "Confirm Proceed",
        description: "Are you sure you want to continue to the next step?",
        cancelText: "Cancel",
        confirmText: "Continue",
        variant: "primary",
        lockBackdrop: true,
      }).then((ok) => {
        if (ok) goStep(2);
      });

      return;
    }

    // ✅ max step is 8
    if (currentStep < 8) goStep(currentStep + 1);
  }, [currentStep, confirm, goStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 1) goStep(currentStep - 1);
  }, [currentStep, goStep]);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
      case 2:
        return <Step2NoticeToVacate onNext={handleNext} onBack={handleBack} />;
      case 3:
        return <Step3CureVacateTimer onNext={handleNext} onBack={handleBack} />;
      case 4:
        return <Step4PreFilingPetition onNext={handleNext} onBack={handleBack} />;
      case 5:
        return <Step5FileCaseService onNext={handleNext} onBack={handleBack} />;
      case 6:
        return <Step6HearingJudgment onNext={handleNext} onBack={handleBack} />;
      case 7:
        return <Step7PostJudgment onNext={handleNext} onBack={handleBack} />;
      case 8:
        return <Step8Reviews />;
      default:
        return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
    }
  };

  return (
    <DashboardLayout>
      {ConfirmModal}

      <EvictionStepper currentStep={currentStep} />
      <div className="py-3">{renderStep()}</div>
    </DashboardLayout>
  );
};

export default EvictionFlowSlugPage;


// // pages/eviction/[eviction_id].tsx

// import React, { useEffect, useMemo } from "react";
// import { useRouter } from "next/router";
// import { EvictionStepper } from "@/components/dashboard/eviction/evictionStepper";
// import { Step1IntakeEligibility } from "@/components/dashboard/eviction/Step1IntakeEligibilty";
// import { Step2NoticeToVacate } from "@/components/dashboard/eviction/Step2NoticeToVocate";
// import { Step3CureVacateTimer } from "@/components/dashboard/eviction/Step3CureVocateTimer";
// import { Step4PreFilingPetition } from "@/components/dashboard/eviction/Step4PreFilingPetition";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { setCurrentStep } from "@/redux/slices/evictionSlice";
// import { DashboardLayout } from "@/components/layouts";
// import Step5FileCaseService from "@/components/dashboard/eviction/Step5FileCaseService";
// import Step6HearingJudgment from "@/components/dashboard/eviction/Step6HearningJugdement";
// import Step7PostJudgment from "@/components/dashboard/eviction/Step7PostJugdement";
// import Step8Reviews from "@/components/dashboard/eviction/Step8Reviews";

// const parseStep = (v: unknown) => {
//   const raw = Array.isArray(v) ? v[0] : v;
//   const n = Number(raw);
//   if (!Number.isFinite(n)) return 1;
//   return Math.min(8, Math.max(1, n));
// };

// const getParam = (v: unknown) => {
//   const raw = Array.isArray(v) ? v[0] : v;
//   return typeof raw === "string" ? raw : "";
// };

// const EvictionFlowSlugPage: React.FC = () => {
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const { currentStep } = useAppSelector((s) => s.eviction);

//   const evictionId = useMemo(() => getParam(router.query.eviction_id), [router.query.eviction_id]);
//   const stepFromQuery = useMemo(() => parseStep(router.query.step), [router.query.step]);
// a
//   useEffect(() => {
//     dispatch(setCurrentStep(stepFromQuery));
//   }, [dispatch, stepFromQuery]);

//   const goStep = (step: number) => {
//     if (!evictionId) return;
//     router.push(`/dashboard/pages/eviction/${evictionId}?step=${step}`);
//   };

//   const handleNext = () => {
//     if (currentStep < 9) goStep(currentStep + 1);
//   };

//   const handleBack = () => {
//     if (currentStep > 1) goStep(currentStep - 1);
//   };

//   const renderStep = () => {
//     switch (currentStep) {
//       case 1:
//         return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
//       case 2:
//         return <Step2NoticeToVacate onNext={handleNext} onBack={handleBack} />;
//       case 3:
//         return <Step3CureVacateTimer onNext={handleNext} onBack={handleBack} />;
//       case 4:
//         return <Step4PreFilingPetition onNext={handleNext} onBack={handleBack} />;
//       case 5:
//         return <Step5FileCaseService onNext={handleNext} onBack={handleBack} />;
//       case 6:
//         return <Step6HearingJudgment onNext={handleNext} onBack={handleBack} />;
//       case 7:
//         return <Step7PostJudgment  onNext={handleNext} onBack={handleBack} />;
//       case 8:
//         return <Step8Reviews />;
//       default:
//         return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
//     }
//   };

//   return (
//     <DashboardLayout>
//       <EvictionStepper currentStep={currentStep} />
//       <div className="py-3">{renderStep()}</div>
//     </DashboardLayout>
//   );
// };

// export default EvictionFlowSlugPage;
