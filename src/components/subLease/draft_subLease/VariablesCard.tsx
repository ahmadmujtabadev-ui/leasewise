// "use client";

// import React from "react";

// const ORDER = [
//   "Suit",
//   "Floor",
//   "Square_footage",
//   "Monthly_rent",
//   "Escalation",
//   "Cam",
//   "Profit_share",
//   "Permitted_use",
//   "Include_standard",
//   "Minimum_Liability",
//   "Additional_insured_required",
//   "SubTenantName",
// ];

// const isBoolKey = (k: string) => k === "Include_standard" || k === "Additional_insured_required";

// export default function VariablesCard({
//   localVars,
//   setLocalVars,
//   onUpdate,
// }: {
//   localVars: Record<string, string>;
//   setLocalVars: React.Dispatch<React.SetStateAction<Record<string, string>>>;
//   onUpdate: () => void | Promise<void>;
// }) {
//   return (
//     <div className="rounded-xl border border-slate-200 bg-white p-4">
//       <div className="text-sm font-semibold text-slate-900">Variables</div>

//       <div className="mt-3 space-y-3">
//         {ORDER.map((k) => (
//           <div key={k}>
//             <div className="text-xs font-semibold text-slate-700">{k}</div>

//             {isBoolKey(k) ? (
//               <select
//                 value={localVars[k] ?? "false"}
//                 onChange={(e) => setLocalVars((p) => ({ ...p, [k]: e.target.value }))}
//                 className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//               >
//                 <option value="true">true</option>
//                 <option value="false">false</option>
//               </select>
//             ) : (
//               <input
//                 value={localVars[k] ?? ""}
//                 onChange={(e) => setLocalVars((p) => ({ ...p, [k]: e.target.value }))}
//                 className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//               />
//             )}
//           </div>
//         ))}
//       </div>

//       <button
//         className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//         onClick={onUpdate}
//         type="button"
//       >
//         Update Variables
//       </button>
//     </div>
//   );
// }
"use client";

import { LoadingOverlay } from "@/components/loaders/overlayloader";
import React from "react";

const ORDER = [
  "Suit",
  "Floor",
  "Square_footage",
  "Monthly_rent",
  "Escalation",
  "Cam",
  "Profit_share",
  "Permitted_use",
  "Include_standard",
  "Minimum_Liability",
  "Additional_insured_required",
  "SubTenantName",
] as const;

const isBoolKey = (k: string) =>
  k === "Include_standard" || k === "Additional_insured_required";

type Props = {
  localVars: Record<string, string>;
  setLocalVars: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onUpdate: () => void | Promise<void>;

  canUpdate?: boolean;
  isUpdating?: boolean;
  helperText?: string;
};

export default function VariablesCard({
  localVars,
  setLocalVars,
  onUpdate,
  canUpdate = true,
  isUpdating = false,
  helperText,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="text-sm font-semibold text-slate-900">Variables</div>

      <div className="mt-3 space-y-3">
        {ORDER.map((k) => (
          <div key={k}>
            <div className="text-xs font-semibold text-slate-700">{k}</div>

            {isBoolKey(k) ? (
              <select
                value={localVars[k] ?? "false"}
                onChange={(e) => setLocalVars((p) => ({ ...p, [k]: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              >
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
            ) : (
              <input
                value={localVars[k] ?? ""}
                onChange={(e) => setLocalVars((p) => ({ ...p, [k]: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            )}
          </div>
        ))}
      </div>

      <button
        className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        onClick={onUpdate}
        type="button"
        disabled={!canUpdate || isUpdating}
      >
        {isUpdating ? <LoadingOverlay visible/> : "Update Variables"}
      </button>

      {!!helperText && (
        <p className="mt-2 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
