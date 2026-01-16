import React from "react";

export default function EstoppelStepper({ current }: { current: number }) {
  const steps = [
    { n: 1, label: "Setup" },
    { n: 2, label: "Draft" },
    { n: 3, label: "Finalize" },
    { n: 4, label: "Done" },
  ];

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between max-w-3xl mx-auto">
        {steps.map((s) => {
          const active = s.n === current;
          const done = s.n < current;

          return (
            <div key={s.n} className="flex flex-col items-center gap-1">
              <div
                className={[
                  "h-8 w-8 rounded-full flex items-center justify-center text-sm border",
                  active ? "border-blue-600 text-blue-600" : done ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-500",
                ].join(" ")}
              >
                {s.n}
              </div>
              <div className={active ? "text-sm font-medium" : "text-sm text-muted-foreground"}>
                {s.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
