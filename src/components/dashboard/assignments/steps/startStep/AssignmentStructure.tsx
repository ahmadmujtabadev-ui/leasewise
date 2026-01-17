import React from "react";
import { Field } from "formik";
import { DepositHandlingOption } from "@/types/assignments";
import { DEPOSIT_HANDLING_OPTIONS } from "@/constants/assignmentFormData";

const inputBase =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";
const selectBase = inputBase;

interface AssignmentStructureProps {
  effectiveDate: string;
  depositHandling: DepositHandlingOption | "";
  onDepositHandlingChange: (opt: DepositHandlingOption | "") => void; 
}

export const AssignmentStructure: React.FC<AssignmentStructureProps> = ({
  depositHandling,
  onDepositHandlingChange,
}) => {
  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">Assignment Structure</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="relative">
          <label className="block text-[13px] text-gray-700 mb-1">
            Effective date <span className="text-red-500">*</span>
          </label>
          <Field
            name="assignmentStructure.effectiveDate"
            type="date"
            placeholder="dd-mm-yyyy"
            className={`${inputBase} pr-10`}
          />
          <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>

        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            Security Deposit handling <span className="text-red-500">*</span>
          </label>
          <select
            value={depositHandling ?? ""}
            onChange={(e) => onDepositHandlingChange(e.target.value as DepositHandlingOption | "")}
            className={selectBase}
          >
            {DEPOSIT_HANDLING_OPTIONS.map((o) => (
              <option key={o.value || "placeholder"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};