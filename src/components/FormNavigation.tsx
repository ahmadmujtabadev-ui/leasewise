/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LoadingOverlay } from "./loaders/overlayloader";
import Toast from "@/components/Toast";
import { useConfirmDeduction } from "@/hooks/useDectionModal";

interface FormNavigationProps {
  currentmodule: string,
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
  currentmodule,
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

    if (currentmodule === "loi" && currentStep === 4) {
      const confirmed = await confirm({
        title: "Confirm before continuing",
        description: (
          <>
            Please double-check your lease details. Continuing will{" "}
            <span className="font-semibold">deduct credits</span> and{" "}
            <span className="font-semibold">cannot be undone</span>.
          </>
        ),
        bullets: [
          "Charges happen immediately when you continue.",
          "Make sure the basic Information, Lease term, Property details, Additional terms",
          "This action cannot be reversed.",
        ],
        checkboxLabel: "I understand and want to continue",
        cancelText: "Cancel",
        confirmText: "I agree, continue",
        variant: "danger",
      });

      if (!confirmed) return;
    }

    if (currentmodule === "lease" && currentStep === 6) {
      const confirmed = await confirm({
        title: "Confirm before continuing",
        description: (
          <>
            Please double-check your lease details. Continuing will{" "}
            <span className="font-semibold">deduct credits</span> and{" "}
            <span className="font-semibold">cannot be undone</span>.
          </>
        ),
        bullets: [
          "Charges happen immediately when you continue.",
         "Make sure the basic information, property details, term and timing , rent and economics , operation and maintenance, right options and conditions are correct.",
          "This action cannot be reversed.",
        ],
        checkboxLabel: "I understand and want to continue",
        cancelText: "Cancel",
        confirmText: "I agree, continue",
        variant: "danger",
      });

      if (!confirmed) return;
    }

     if (currentmodule === "assignment" && currentStep === 1) {
      const confirmed = await confirm({
        title: "Confirm before continuing",
        description: (
          <>
            Please double-check your lease details. Continuing will{" "}
            <span className="font-semibold">deduct credits</span> and{" "}
            <span className="font-semibold">cannot be undone</span>.
          </>
        ),
        bullets: [
          "Charges happen immediately when you continue.",
          "Make sure the property and party details, Assignment document, Review Clauses, Signature amd Execution steps are confirmed!!!",
          "This action cannot be reversed.",
        ],
        checkboxLabel: "I understand and want to continue",
        cancelText: "Cancel",
        confirmText: "I agree, continue",
        variant: "danger",
      });

      if (!confirmed) return;
    }

    onSubmit();
  };

  const showBack = lastNavigation;
  const backDisabled = currentStep === 1 || isSubmitting;

  return (
    <>
      {ConfirmModal}
      <LoadingOverlay visible={isSubmitting} size="default" fullscreen={true} />

      <div
        className="mt-4 border-t border-gray-200 bg-gray-50 px-6 py-4"
        aria-busy={isSubmitting}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-gray-600">
              Step {currentStep} of {totalSteps}
            </div>

            {showBack ? (
              <button
                type="button"
                onClick={onPrevStep}
                disabled={backDisabled}
                className={[
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",
                  backDisabled
                    ? "cursor-not-allowed bg-gray-200 text-gray-500"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100",
                ].join(" ")}
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
            ) : null}
          </div>

          {/* Right group */}
          <button
            type="button"
            onClick={handleNextClick}
            disabled={isDisabled}
            aria-disabled={nextDisabled || isDisabled}
            className={[
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              isDisabled
                ? "cursor-not-allowed bg-gray-200 text-gray-500"
                : nextDisabled
                  ? "cursor-not-allowed bg-blue-600 text-white opacity-60 blur-[0.7px]"
                  : "bg-blue-600 text-white hover:bg-blue-700",
            ].join(" ")}
          >
            {isLastStep && !lastNavigation ? (
              <>Exit Assignment</>
            ) : (
              <>
                Next
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};
