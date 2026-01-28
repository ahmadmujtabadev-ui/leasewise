// components/dashboard/lease/steps/termTiming.tsx
import React from "react";
import { Field, ErrorMessage, useFormikContext } from "formik";
import { Calendar } from "lucide-react";
import { LeaseFormValues } from "@/types/lease";

type Trigger = "" | "Upon delivery" | "Date certain" | "Opening date";

export const LeaseTermTimingStep: React.FC = () => {
  const { values, setFieldValue, setFieldTouched } =
    useFormikContext<LeaseFormValues>();

  const onChangeTrigger = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value as Trigger;
    setFieldValue("commencement_trigger", v);

    if (v !== "Date certain") {
      setFieldValue("commencement_date_certain", "");
      setFieldTouched("commencement_date_certain", false, false);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-4">Term, Timing & Triggers</h3>
      <p className="text-gray-600">
        Define lease duration, delivery condition, and commencement details.
      </p>

      <div className="border border-gray-300 rounded-lg p-6 space-y-6">
        <h4 className="font-semibold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-500" />
          Lease Term & Timing
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Initial Term */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Initial Term (Years) *
            </label>
            <Field
              name="initial_term_years"
              type="number"
              placeholder="5"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <ErrorMessage
              name="initial_term_years"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Delivery Condition
            </label>
            <Field
              as="select"
              name="delivery_condition"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select condition</option>
              <option value="Broom-clean shell">Broom-clean shell</option>
              <option value="Vanilla shell">Vanilla shell</option>
              <option value="As-is">As-is</option>
              <option value="LL Turnkey">LL Turnkey</option>
              <option value="T Turnkey">T Turnkey</option>
            </Field>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Commencement Trigger
            </label>
            <Field
              as="select"
              name="commencement_trigger"
              onChange={onChangeTrigger}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select trigger</option>
              <option value="Upon execution">Upon execution</option>
              <option value="Date certain">Date certain</option>
              <option value="Opening date">Opening date</option>
            </Field>
          </div>

          {values.commencement_trigger === "Date certain" && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Commencement Date (Certain) *
              </label>
              <Field
                type="date"
                name="commencement_date_certain"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <ErrorMessage
                name="commencement_date_certain"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Rent Commencement Offset (Days)
            </label>
            <Field
              name="rent_commencement_offset_days"
              type="number"
              placeholder="30"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter 0 if rent starts on the commencement date.
            </p>
          </div>
        </div>

        {/* ✅ Renewal options (moved to Term step) */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-3">
            <Field
              type="checkbox"
              name="includeRenewalOption"
              id="includeRenewalOption"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const checked = e.target.checked;
                setFieldValue("includeRenewalOption", checked);
                if (!checked) {
                  setFieldValue("renewalOptionsCount", "");
                  setFieldValue("renewalYears", "");
                  setFieldTouched("renewalOptionsCount", false, false);
                  setFieldTouched("renewalYears", false, false);
                }
              }}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label
              htmlFor="includeRenewalOption"
              className="text-sm text-gray-800"
            >
              Include renewal option(s)
            </label>
          </div>

          {values?.includeRenewalOption && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 border p-1 border-gray-300 rounded-lg pl-10">
                <Field
                  name="renewalOptionsCount"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="__"
                  className="w-20 rounded-lg border-0 ring-1 ring-inset ring-gray-300 p-3 text-center"
                />
                <span className="text-gray-700">Options for</span>
                <Field
                  name="renewalYears"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="__"
                  className="w-20 rounded-lg border-0 ring-1 ring-inset ring-gray-300 p-3 text-center"
                />
                <span className="text-gray-700">Years</span>
              </div>

              <div className="flex gap-6">
                <ErrorMessage
                  name="renewalOptionsCount"
                  component="div"
                  className="text-sm text-red-500"
                />
                <ErrorMessage
                  name="renewalYears"
                  component="div"
                  className="text-sm text-red-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};