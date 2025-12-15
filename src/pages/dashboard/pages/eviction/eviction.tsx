// pages/eviction/index.tsx

import { EvictionStepper } from '@/components/dashboard/eviction/evictionStepper';
import { Step5FileCaseService, Step6HearingJudgment, Step7PostJudgment } from '@/components/dashboard/eviction/PlaceholderSteps';
import { Step1IntakeEligibility } from '@/components/dashboard/eviction/Step1IntakeEligibilty';
import { Step2NoticeToVacate } from '@/components/dashboard/eviction/Step2NoticeToVocate';
import { Step3CureVacateTimer } from '@/components/dashboard/eviction/Step3CureVocateTimer';
import { Step4PreFilingPetition } from '@/components/dashboard/eviction/Step4PreFilingPetition';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { resetEvictionFlow, setCurrentStep } from '@/redux/slices/evictionSlice';
import React, { useEffect } from 'react';


const EvictionFlowPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentStep } = useAppSelector((state) => state.eviction);

  useEffect(() => {
    return () => {
      dispatch(resetEvictionFlow());
    };
  }, [dispatch]);

  const handleNext = () => {
    if (currentStep < 7) {
      dispatch(setCurrentStep(currentStep + 1));
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      dispatch(setCurrentStep(currentStep - 1));
    }
  };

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
      default:
        return <Step1IntakeEligibility onNext={handleNext} onBack={handleBack} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <EvictionStepper currentStep={currentStep} />
      <div className="py-8">{renderStep()}</div>
    </div>
  );
};

export default EvictionFlowPage;