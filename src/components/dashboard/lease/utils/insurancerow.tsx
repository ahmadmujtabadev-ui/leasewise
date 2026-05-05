/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/lease/utils/insurancerow.tsx
import React from "react";
import { Field, useFormikContext } from "formik";

// type InsuranceKey =
//   | "cgl"
//   | "workers_comp"
//   | "liquor_liability"
//   | "property_insurance"
//   | "umbrella";

// components/dashboard/lease/utils/insurancerow.tsx
type Props = {
  rowKey: string;                   // <- change back to string
  label: string;
  help?: string;
  limitOptions: { label: string; value: string }[];
  defaultLimit?: string;
};


export const InsuranceRow: React.FC<Props> = ({
  rowKey,
  label,
  help,
  limitOptions,
  defaultLimit,
}) => {
  // NEW: flat field names instead of insurance_requirements.*
  const limitPath = `insurance_limit_${rowKey}`;
  const customPath = `insurance_custom_limit_${rowKey}`;
  const { values, setFieldValue } = useFormikContext<any>();
  const currentLimit = (values as any)?.[limitPath];

  React.useEffect(() => {
    if (!defaultLimit) return;
    if (currentLimit) return;
    setFieldValue(limitPath, defaultLimit, false);
  }, [currentLimit, defaultLimit, limitPath, setFieldValue]);

  return (
    <div className="grid grid-cols-12 items-start border-b border-gray-200 last:border-b-0">
      <div className="col-span-10 p-3">
        <div className="text-sm font-medium text-gray-900">{label}</div>
        {help && <div className="mt-1 text-xs text-gray-500">{help}</div>}
      </div>

      <div className="col-span-2 p-3">
        {/* main limit select */}
        <Field
          as="select"
          name={limitPath}
          className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {limitOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Field>

        {/* show custom limit input when "Custom" selected */}
        <Field name={limitPath}>
          {({ field }: any) =>
            field.value === "custom" ? (
              <div className="mt-2">
                <Field
                  name={customPath}
                  placeholder="Enter custom limit"
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            ) : null
          }
        </Field>
      </div>
    </div>
  );
};
