/* eslint-disable @typescript-eslint/no-explicit-any */

// pages/eviction/index.tsx
"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import { EvictionStepper } from "@/components/dashboard/eviction/evictionStepper";
import { Step1IntakeEligibility } from "@/components/dashboard/eviction/Step1IntakeEligibilty";
import { Step2NoticeToVacate } from "@/components/dashboard/eviction/Step2NoticeToVocate";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { resetEvictionFlow, setCurrentStep } from "@/redux/slices/evictionSlice";
import { DashboardLayout } from "@/components/layouts";

import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const parseStep = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  const n = Number(raw);
  if (!Number.isFinite(n)) return 1;
  return Math.min(7, Math.max(1, n));
};

const EvictionFlowPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentStep, currentEviction } = useAppSelector((s) => s.eviction);

  const gate = useFeatureGate(FEATURE_IDS.ASSIGNMENT, {
    title: "Assignments is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });
  const gateReady = (gate as any).ready ?? true;

  useEffect(() => {
    if (!router.isReady) return;
    if (!gateReady) return;

    if (!gate.allowed) {
      gate.requireAccess();
      router.replace("/dashboard/pages/eviction"); 
    }
  }, [router.isReady, gateReady, gate.allowed, gate.requireAccess, router]);

  const stepFromQuery = useMemo(() => parseStep(router.query.step), [router.query.step]);

  useEffect(() => {
    if (!router.isReady) return;
    if (!gateReady) return;
    if (!gate.allowed) return;

    dispatch(setCurrentStep(stepFromQuery));
  }, [dispatch, stepFromQuery, router.isReady, gateReady, gate.allowed]);

  useEffect(() => {
    return () => {
      dispatch(resetEvictionFlow());
    };
  }, [dispatch]);

  const getEvictionId = () =>
    (currentEviction as any)?.eviction_id ||
    (currentEviction as any)?._id ||
    (currentEviction as any)?.id ||
    "";

  const goToSlugStep = (step: number) => {
    if (!gate.requireAccess()) return;

    const id = getEvictionId();
    if (!id) return;
    router.push(`/dashboard/pages/eviction/?step=${step}`);
  };

  const handleNext = () => {
    if (!gate.requireAccess()) return;

    if (currentStep === 1) {
      const id = getEvictionId();
      if (id) {
        goToSlugStep(2);
        return;
      }
    }

    if (currentStep === 2) {
      const id = getEvictionId();
      if (id) {
        goToSlugStep(3);
        return;
      }
    }

    if (currentStep < 7) {
      dispatch(setCurrentStep(currentStep + 1));
      router.replace(
        { pathname: router.pathname, query: { step: String(currentStep + 1) } },
        undefined,
        { shallow: true }
      );
    }
  };

  const handleBack = () => {
    if (!gate.requireAccess()) return;

    if (currentStep > 1) {
      dispatch(setCurrentStep(currentStep - 1));
      router.replace(
        { pathname: router.pathname, query: { step: String(currentStep - 1) } },
        undefined,
        { shallow: true }
      );
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
      case 2:
        return <Step2NoticeToVacate onNext={handleNext} onBack={handleBack} />;
      default:
        return (
          <div className="max-w-4xl mx-auto p-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-sm text-gray-600">Please complete Step 1 and Step 2 first.</div>
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      <EvictionStepper currentStep={currentStep} />
      <div className="p-3">{renderStep()}</div>
    </DashboardLayout>
  );
};

export default EvictionFlowPage;

// /* eslint-disable @typescript-eslint/no-explicit-any */

// // pages/eviction/index.tsx

// import React, { useEffect, useMemo } from "react";
// import { useRouter } from "next/router";
// import { EvictionStepper } from "@/components/dashboard/eviction/evictionStepper";
// import { Step1IntakeEligibility } from "@/components/dashboard/eviction/Step1IntakeEligibilty";
// import { Step2NoticeToVacate } from "@/components/dashboard/eviction/Step2NoticeToVocate";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { resetEvictionFlow, setCurrentStep } from "@/redux/slices/evictionSlice";
// import { DashboardLayout } from "@/components/layouts";

// const parseStep = (v: unknown) => {
//   const raw = Array.isArray(v) ? v[0] : v;
//   const n = Number(raw);
//   if (!Number.isFinite(n)) return 1;
//   return Math.min(7, Math.max(1, n));
// };

// const EvictionFlowPage: React.FC = () => {
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const { currentStep, currentEviction } = useAppSelector((s) => s.eviction);

//   const stepFromQuery = useMemo(() => parseStep(router.query.step), [router.query.step]);

//   useEffect(() => {
//     dispatch(setCurrentStep(stepFromQuery));
//   }, [dispatch, stepFromQuery]);

//   useEffect(() => {
//     return () => {
//       dispatch(resetEvictionFlow());
//     };
//   }, [dispatch]);

//   const getEvictionId = () =>
//     (currentEviction as any)?.eviction_id ||
//     (currentEviction as any)?._id ||
//     (currentEviction as any)?.id ||
//     "";

//   const goToSlugStep = (step: number) => {
//     const id = getEvictionId();
//     if (!id) return;
//     router.push(`/dashboard/pages/eviction/?step=${step}`);
//   };

//   const handleNext = () => {
//     if (currentStep === 1) {
//       const id = getEvictionId();
//       if (id) {
//         goToSlugStep(2);
//         return;
//       }
//     }

//     if (currentStep === 2) {
//       const id = getEvictionId();
//       if (id) {
//         goToSlugStep(3);
//         return;
//       }
//     }

//     if (currentStep < 7) {
//       dispatch(setCurrentStep(currentStep + 1));
//       router.replace(
//         { pathname: router.pathname, query: { step: String(currentStep + 1) } },
//         undefined,
//         { shallow: true }
//       );
//     }
//   };

//   const handleBack = () => {
//     if (currentStep > 1) {
//       dispatch(setCurrentStep(currentStep - 1));
//       router.replace(
//         { pathname: router.pathname, query: { step: String(currentStep - 1) } },
//         undefined,
//         { shallow: true }
//       );
//     }
//   };

//   const renderStep = () => {
//     switch (currentStep) {
//       case 1:
//         return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
//       case 2:
//         return <Step2NoticeToVacate onNext={handleNext} onBack={handleBack} />;
//       default:
//         return (
//           <div className="max-w-4xl mx-auto p-8">
//             <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
//               <div className="text-sm text-gray-600">
//                 Please complete Step 1 and Step 2 first.
//               </div>
//             </div>
//           </div>
//         );
//     }
//   };

//   return (
//     <DashboardLayout>
//       <EvictionStepper currentStep={currentStep} />
//       <div className="p-3">{renderStep()}</div>
//     </DashboardLayout>
//   );
// };

// export default EvictionFlowPage;
