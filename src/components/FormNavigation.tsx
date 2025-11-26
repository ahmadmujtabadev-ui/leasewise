"use client";

import React from "react";
import { ChevronRight, Check } from "lucide-react";
import { LoadingOverlay } from "./loaders/overlayloader";

interface FormNavigationProps {
  currentStep: number;
  totalSteps: number;
  isStepValid: boolean;
  isSubmitting?: boolean;
  onPrevStep: () => void;
  onSubmit: () => void;
}

const LoadingSpinner = () => (
  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
      fill="none"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

export const FormNavigation: React.FC<FormNavigationProps> = ({
  currentStep,
  totalSteps,
  isSubmitting = false,
  onSubmit,
}) => {
  const isLastStep = currentStep === totalSteps;
  const isDisabled = isSubmitting;

  return (
    <>
      <LoadingOverlay visible={isSubmitting} size="default" fullscreen={true} />

      <div
        className="mt-4 flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4"
        aria-busy={isSubmitting}
      >
        <div className="text-sm text-gray-600 font-medium">
          Step {currentStep} of {totalSteps}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isDisabled
              ? "cursor-not-allowed bg-gray-200 text-gray-500"
              : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          disabled={isDisabled}
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner />
              {isLastStep ? "Submitting..." : "Saving..."}
            </>
          ) : isLastStep ? (
            <>
              <Check className="h-4 w-4" />
              Submit
            </>
          ) : (
            <>
              Next
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </>
  );
};