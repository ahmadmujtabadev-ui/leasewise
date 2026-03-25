// components/eviction/EvictionStepper.tsx

import React, { useRef, useEffect } from "react";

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
  { number: 9, label: 'Review' },
  { number: 10, label: 'Feedback' }
];

export const EvictionStepper: React.FC<EvictionStepperProps> = ({ currentStep }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the active step into view on mobile
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>("[data-active='true']");
    if (!activeEl) return;
    const offset = activeEl.offsetLeft - container.offsetWidth / 2 + activeEl.offsetWidth / 2;
    container.scrollTo({ left: offset, behavior: "smooth" });
  }, [currentStep]);

  const isDone = (n: number) => currentStep > n;
  const isActive = (n: number) => currentStep === n;

  return (
    <div className="bg-white border-b border-gray-200">
      {/* ── Mobile: compact progress bar + label ─────────────────────────── */}
      <div className="sm:hidden px-4 pt-4 pb-3">
        {/* Top row: "Step X of 8" + label */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-xs font-medium text-gray-700">
            {steps.find((s) => s.number === currentStep)?.label}
          </span>
        </div>

        {/* Progress track */}
        <div className="relative h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-[#2D8EEF] rounded-full transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {/* Scrollable step pills */}
        <div
          ref={scrollRef}
          className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide"
          style={{ scrollbarWidth: "none" }}
        >
          {steps.map((step) => (
            <div
              key={step.number}
              data-active={isActive(step.number) ? "true" : undefined}
              className={`flex-shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                isActive(step.number)
                  ? "bg-[#2D8EEF] text-white border-blue-600 shadow-sm"
                  : isDone(step.number)
                  ? "bg-blue-50 text-blue-600 border-blue-200"
                  : "bg-white text-gray-400 border-gray-200"
              }`}
            >
              {/* Circle number */}
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  isActive(step.number)
                    ? "bg-white text-blue-600"
                    : isDone(step.number)
                    ? "bg-[#2D8EEF] text-white"
                    : "bg-gray-200 text-gray-400"
                }`}
              >
                {isDone(step.number) ? "✓" : step.number}
              </span>
              <span className="whitespace-nowrap">{step.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Desktop: full horizontal stepper ─────────────────────────────── */}
      <div className="hidden sm:flex items-start px-6 py-5 gap-0">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            {/* Step node */}
            <div className="flex flex-col items-center flex-shrink-0" style={{ minWidth: 64 }}>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all ${
                  isActive(step.number)
                    ? "bg-[#2D8EEF] border-[#2D8EEF] text-white shadow-md shadow-blue-200"
                    : isDone(step.number)
                    ? "bg-[#2D8EEF]  border-[#2D8EEF] text-white"
                    : "bg-white border-gray-300 text-gray-400"
                }`}
              >
                {isDone(step.number) ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`mt-2 text-center leading-tight transition-colors ${
                  isActive(step.number)
                    ? "text-gray-900 font-semibold text-xs"
                    : isDone(step.number)
                    ? "text-blue-600 font-medium text-xs"
                    : "text-gray-400 text-xs"
                }`}
                style={{ maxWidth: 72 }}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className="flex-1 mt-[18px] mx-1">
                <div className="h-[2px] w-full rounded-full overflow-hidden bg-gray-200">
                  <div
                    className="h-full bg-[#2D8EEF] transition-all duration-500"
                    style={{ width: isDone(step.number) ? "100%" : "0%" }}
                  />
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};