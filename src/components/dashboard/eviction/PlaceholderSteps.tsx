// components/eviction/PlaceholderSteps.tsx

import { DashboardLayout } from '@/components/layouts';
import React from 'react';

interface PlaceholderStepProps {
  title: string;
  description: string;
  onNext: () => void;
  onBack: () => void;
}

const PlaceholderStep: React.FC<PlaceholderStepProps> = ({
  title,
  description,
  onNext,
  onBack,
}) => {
  return (
    <DashboardLayout>
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">{title}</h2>
        <p className="text-sm text-gray-600 mb-6">{description}</p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <svg
            className="w-16 h-16 text-blue-400 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Coming Soon
          </h3>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            This step is currently under development. API integration and UI
            implementation will be available in the next release.
          </p>
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={onNext}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          Next
        </button>
      </div>
    </div>
    </DashboardLayout>
  );
};

export const Step5FileCaseService: React.FC<Omit<PlaceholderStepProps, 'title' | 'description'>> = (props) => (
  <PlaceholderStep
    title="File Case & Service"
    description="File the eviction case and serve legal documents"
    {...props}
  />
);

export const Step6HearingJudgment: React.FC<Omit<PlaceholderStepProps, 'title' | 'description'>> = (props) => (
  <PlaceholderStep
    title="Hearing & Judgment"
    description="Attend court hearing and receive judgment"
    {...props}
  />
);

export const Step7PostJudgment: React.FC<Omit<PlaceholderStepProps, 'title' | 'description'>> = (props) => (
  <PlaceholderStep
    title="Post-Judgment"
    description="Execute judgment and complete eviction process"
    {...props}
  />
);