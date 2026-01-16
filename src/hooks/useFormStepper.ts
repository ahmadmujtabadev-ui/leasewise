// hooks/useFormStepper.ts
import { useState, useCallback } from 'react';
import { STEPS } from '@/constants/formData';

export const useFormStepper = () => {
  const [currentStep, setCurrentStep] = useState(1);

  const nextStep = useCallback(() => {
    setCurrentStep(prev => {
      const next = Math.min(prev + 1, STEPS.length);
      console.log('nextStep: moving from', prev, 'to', next);
      return next;
    });
  }, []); // ✅ Empty dependency array

  const prevStep = useCallback(() => {
    setCurrentStep(prev => {
      const previous = Math.max(prev - 1, 1);
      console.log('prevStep: moving from', prev, 'to', previous);
      return previous;
    });
  }, []); // ✅ Empty dependency array

  const goToStep = useCallback((step: number) => {
    const validStep = Math.max(1, Math.min(step, STEPS.length));
    console.log('goToStep: jumping to', validStep);
    setCurrentStep(validStep);
  }, []); // ✅ Empty dependency array

  const isStepComplete = useCallback((step: number) => {
    return step < currentStep;
  }, [currentStep]);

  const resetStepper = useCallback(() => {
    console.log('resetStepper: going back to step 1');
    setCurrentStep(1);
  }, []);

  const jumpToStep = useCallback((step: number) => {
    if (step >= 1 && step <= STEPS.length) {
      console.log('jumpToStep: jumping from', currentStep, 'to', step);
      setCurrentStep(step);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      console.warn('jumpToStep: invalid step', step);
    }
  }, []); // ✅ Empty dependency array - don't need currentStep here

  return {
    currentStep,
    nextStep,
    prevStep,
    goToStep,
    isStepComplete,
    resetStepper,
    steps: STEPS,
    jumpToStep,
    setCurrentStep, // Direct access bhi available
  };
};

// // hooks/useFormStepper.ts
// import { useState, useCallback } from 'react';
// import { STEPS } from '@/constants/formData';

// export const useFormStepper = () => {
//   const [currentStep, setCurrentStep] = useState(1);

//   const nextStep = useCallback(() => {
//     console.log('nextStep called, current:', currentStep);
//   setCurrentStep(prev => {
//       const next = Math.min(prev + 1, STEPS.length);
//       return next;
//     });
//   }, []);

//   const prevStep = useCallback(() => {
//     console.log('prevStep called, current:', currentStep);
//     setCurrentStep(prev => {
//       const previous = Math.max(prev - 1, 1);
//       return previous;
//     });
//   }, []);

//   const goToStep = useCallback((step: number) => {
//     setCurrentStep(Math.max(1, Math.min(step, STEPS.length)));
//   }, []);

//   const isStepComplete = useCallback((step: number) => {
//     return step < currentStep;
//   }, [currentStep]);

//   const resetStepper = useCallback(() => {
//     setCurrentStep(1);
//   }, []);
  

//    const jumpToStep = (step: number) => {
//     console.log("log the current step", step )
//     if (step >= 1 && step <= STEPS.length) setCurrentStep(step);
//     if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   return {
//     currentStep,
//     nextStep,
//     prevStep,
//     goToStep,
//     isStepComplete,
//     resetStepper,
//     steps: STEPS,
//     jumpToStep,
//     setCurrentStep,
//   };
// };