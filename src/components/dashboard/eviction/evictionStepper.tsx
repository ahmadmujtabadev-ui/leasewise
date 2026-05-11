// components/eviction/EvictionStepper.tsx

import React from 'react';

interface Step {
  number: number;
  label: string;
}

interface EvictionStepperProps {
  currentStep: number;
}

const steps: Step[] = [
  { number: 1, label: 'Intake & Eligibility' },
  { number: 2, label: 'Notice to Vacate' },
  { number: 3, label: 'Cure / Vacate Timer' },
  { number: 4, label: 'Pre-Filing Petition' },
  { number: 5, label: 'File Case & Service' },
  { number: 6, label: 'Hearing Countdown' },
  { number: 7, label: 'Hearing & Judgment' },
  { number: 8, label: 'Post-Judgment' },
  { number: 9, label: 'Review' }
];

export const EvictionStepper: React.FC<EvictionStepperProps> = ({ currentStep }) => {
  return (
    <div className="flex items-start justify-between  border-b border-gray-200 bg-white p-4">
      {steps.map((step, index) => (
        <div key={step.number} className="flex flex-col items-center flex-1">
          <div className="flex items-center w-full">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${currentStep === step.number
                  ? 'bg-blue-600 text-white'
                  : currentStep > step.number
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                  }`}
              >
                {step.number}
              </div>
              <div
                className={`mt-2 text-xs text-center max-w-[100px] ${currentStep === step.number
                  ? 'text-gray-900 font-medium'
                  : 'text-gray-500'
                  }`}
              >
                {step.label}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-[2px] bg-gray-300 -mx-4 mt-[-32px]" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};