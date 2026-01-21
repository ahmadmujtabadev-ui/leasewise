"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LoadingOverlay } from "./loaders/overlayloader";
import Toast from "@/components/Toast";
import { useConfirmDeduction } from "@/hooks/useDectionModal";

interface FormNavigationProps {
  lastNavigation: boolean;
  currentStep: number;
  totalSteps: number;
  isStepValid: boolean;
  isSubmitting?: boolean;
  onPrevStep: () => void;
  onSubmit: () => void;
  nextDisabled?: boolean;
  nextDisabledMessage?: string;
}

export const FormNavigation: React.FC<FormNavigationProps> = ({
  lastNavigation,
  currentStep,
  totalSteps,
  onPrevStep,
  isSubmitting = false,
  onSubmit,
  nextDisabled = false,
  nextDisabledMessage = "Please complete required action before continuing.",
}) => {
  const { confirm, ConfirmModal } = useConfirmDeduction();
  const isLastStep = currentStep === totalSteps;
  const isDisabled = isSubmitting;

  const handleNextClick = async () => {
    if (isSubmitting) return;

    if (nextDisabled) {
      Toast.fire({
        icon: "info",
        title: "Action required",
        text: nextDisabledMessage,
      });
      return;
    }

    // Show modal when currentStep is 1
    if (currentStep === 1) {
      const confirmed = await confirm({
        title: "Confirm Action",
        description: "Are you sure you want to proceed to the next step?",
        bullets: [
          "This action will move you forward in the form",
          "Make sure all required information is entered",
        ],
        checkboxLabel: "I understand and want to continue",
        cancelText: "Cancel",
        confirmText: "Proceed",
        variant: "primary",
      });

      if (!confirmed) {
        return; // User cancelled, don't proceed
      }
    }

    onSubmit();
  };

  return (
    <>
      {ConfirmModal}
      <LoadingOverlay visible={isSubmitting} size="default" fullscreen={true} />

      <div
        className="mt-4 flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4"
        aria-busy={isSubmitting}
      >
        <div className="text-sm text-gray-600 font-medium">
          Step {currentStep} of {totalSteps}
        </div>

        {lastNavigation ? (
          <button
            type="button"
            onClick={() => {
              console.log("Back button clicked, current step:", currentStep);
              onPrevStep();
            }}
            disabled={currentStep === 1 || isSubmitting}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${
              currentStep === 1 || isSubmitting
                ? "cursor-not-allowed bg-gray-200 text-gray-500"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
        ) : (
          ""
        )}

        <button
          type="button"
          onClick={handleNextClick}
          disabled={isDisabled}
          aria-disabled={nextDisabled || isDisabled}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            isDisabled
              ? "cursor-not-allowed bg-gray-200 text-gray-500"
              : nextDisabled
              ? "bg-blue-600 text-white opacity-60 blur-[0.7px] cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isSubmitting ? (
            <>
              <LoadingOverlay visible />
            </>
          ) : isLastStep && !lastNavigation ? (
            <>Exit Assignment</>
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