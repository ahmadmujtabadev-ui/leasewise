import { cn } from "@/utils/lib";
import React from "react";

const steps = [
  { key: "details", label: "Details & Scope" },
  { key: "draft", label: "Draft" },
  { key: "signature", label: "Signature" },
  { key: "executed", label: "Executed" },
] as const;

export default function Stepper({ active }: { active: typeof steps[number]["key"] }) {
  return (
    <div className="flex items-center justify-center gap-10 py-6">
      {steps.map((s, i) => {
        const isActive = s.key === active;
        const isDone = steps.findIndex((x) => x.key === active) > i;

        return (
          <div key={s.key} className="flex flex-col items-center gap-2">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold",
                isActive ? "border-blue-600 text-blue-600" : isDone ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 text-slate-400"
              )}
            >
              {i + 1}
            </div>
            <div className={cn("text-sm", isActive ? "font-semibold text-slate-900" : "text-slate-500")}>
              {s.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
