import React from "react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

export function FooterNav({
  step,
  isSubmitting,
  canProceed,
  onBack,
  onNext,
}: {
  step: number;
  isSubmitting: boolean;
  canProceed: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between mt-6 pt-6 border-t">
      <button
        type="button"
        onClick={onBack}
        disabled={isSubmitting}
        className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {step > 0 ? "Back" : "Cancel"}
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={isSubmitting || !canProceed}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {isSubmitting ? <LoadingOverlay visible /> : step < 2 ? "Next" : "Create Amendment"}
      </button>
    </div>
  );
}
