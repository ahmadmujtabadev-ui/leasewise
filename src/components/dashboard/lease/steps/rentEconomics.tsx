/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/lease/steps/rentEconomics.tsx
import React, { useEffect } from "react";
import { Field, ErrorMessage, FieldArray, useFormikContext } from "formik";
import { DollarSign, Info } from "lucide-react";
import { LeaseFormValues } from "@/types/lease";


export const LeaseRentEconomicsStep: React.FC = () => {
  const { values, setFieldValue, setFieldTouched } =
    useFormikContext<LeaseFormValues>();
  useEffect(() => {
    const basis = values.schedule_basis; // "$/SF/month" | "$/SF/yr"
    const rows = values.base_rent_schedule_rows || [];

    const normalized = rows.map((r: any) =>
      basis === "$/SF/month"
        ? { ...r, rate_per_sf_month: r.rate_per_sf_month ?? "", rate_per_sf_year: "" }
        : { ...r, rate_per_sf_month: "", rate_per_sf_year: r.rate_per_sf_year ?? "" }
    );

    setFieldValue("base_rent_schedule_rows", normalized, false);
  }, [values.schedule_basis]); // eslint-disable-line react-hooks/exhaustive-deps

  const isPercentage = values.rent_type === "Percent";
  const isModGross = values.lease_structure === "Modified Gross";
  const isNNN = values.lease_structure === "Triple Net";
  const isGross = values.lease_structure === "Gross";

  const clearIfGross = () => {
    if (values.lease_structure === "Gross") {
      [
        "cam_include_exclude",
        "management_fee_cap_percent",
        "capital_amortization_rules",
        "est_cam_per_sf",
        "est_taxes_per_sf",
        "est_insurance_per_sf",
        "nnn_est_annual",
      ].forEach((k) => setFieldValue(k, ""));
      // keep gross_estimate_amount as-is
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-4">Rent &amp; Economics</h3>
      <p className="text-gray-600">
        Base rent, schedule, and operating expenses structure.
      </p>

      {/* Base Rent */}
      <div className="border border-gray-300 rounded-lg p-6 space-y-6">
        <h4 className="font-semibold flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-500" />
          Base Rent
        </h4>

        {/* Rent Type */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Rent Type *
            </label>
            <Field
              as="select"
              name="rent_type"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select</option>
              <option value="Fixed">Fixed</option>
              <option value="Percent">Percentage</option>
            </Field>
            <ErrorMessage
              name="rent_type"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>

          {/* Base Rent (only when Fixed) */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Base Rent ($) *
            </label>
            <Field
              name="base_rent_schedule"
              type="number"
              placeholder="10000"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <ErrorMessage
              name="base_rent_schedule"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>


          {/* Monthly Rent (for non-percentage i.e. Fixed / blank) */}
          {/* {values.rent_type !== "Percent" && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Monthly Rent ($) *
              </label>
              <Field
                name="monthly_rent"
                type="number"
                placeholder="10000"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <ErrorMessage
                name="monthly_rent"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>
          )} */}

          {/* Percentage Lease (if Percentage) */}
          {isPercentage && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Percentage Rent (%) *
              </label>
              <Field
                name="percentage_lease_percent"
                type="number"
                step="0.1"
                placeholder="6.0"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <ErrorMessage
                name="percentage_lease_percent"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>
          )}
        </div>

        {/* Deposits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Security Deposit ($)
            </label>
            <Field
              name="security_deposit"
              type="number"
              placeholder="0"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Prepaid Rent ($)
            </label>
            <Field
              name="prepaid_rent"
              type="number"
              placeholder="0"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Schedule Basis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Schedule Basis
            </label>
            <select
              name="schedule_basis"
              value={values.schedule_basis}
              onChange={(e) => setFieldValue("schedule_basis", e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="$/SF/month">$/SF/month</option>
              <option value="$/SF/yr">$/SF/yr</option>
            </select>

          </div>
        </div>

        {/* Base Rent Schedule */}
      {/* Base Rent Schedule */}
<div className="space-y-3">
  <label className="block text-sm font-medium">Base Rent Schedule</label>
  <p className="text-xs text-gray-500">
    Add periods like <em>Years 1–5</em> or <em>Months 1–12</em>. Enter either a monthly $
    or a $/SF/yr based on the selected basis.
  </p>

  <FieldArray name="base_rent_schedule_rows">
    {({ push, remove, form }) => (
      <div className="space-y-3">
        {(values.base_rent_schedule_rows || []).map((row: any, idx: number) => {
          const unitKey = `base_rent_schedule_rows.${idx}.period_unit`;
          const fromKey = `base_rent_schedule_rows.${idx}.period_from`;
          const toKey = `base_rent_schedule_rows.${idx}.period_to`;
          const periodKey = `base_rent_schedule_rows.${idx}.period`;

          const syncPeriod = (nextUnit: string, nextFrom: any, nextTo: any) => {
            const f = String(nextFrom ?? "").trim();
            const t = String(nextTo ?? "").trim();

            if (f && t) form.setFieldValue(periodKey, `${nextUnit} ${f}–${t}`);
            else if (f) form.setFieldValue(periodKey, `${nextUnit} ${f}`);
            else form.setFieldValue(periodKey, "");
          };

          return (
            <div
              key={idx}
              className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start"
            >
              {/* Period builder */}
              <div className="lg:col-span-5">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Period
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  {/* Unit */}
                  <div className="sm:col-span-4">
                    <Field
                      as="select"
                      name={unitKey}
                      className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                        const nextUnit = e.target.value;
                        form.setFieldValue(unitKey, nextUnit);
                        syncPeriod(nextUnit, form.values.base_rent_schedule_rows[idx]?.period_from, form.values.base_rent_schedule_rows[idx]?.period_to);
                      }}
                    >
                      <option value="Years">Years</option>
                      <option value="Months">Months</option>
                    </Field>
                  </div>

                  {/* From */}
                  <div className="sm:col-span-4">
                    <Field
                      name={fromKey}
                      type="number"
                      min={1}
                      placeholder="From"
                      className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const nextFrom = e.target.value;
                        form.setFieldValue(fromKey, nextFrom);
                        syncPeriod(
                          form.values.base_rent_schedule_rows[idx]?.period_unit ?? "Years",
                          nextFrom,
                          form.values.base_rent_schedule_rows[idx]?.period_to
                        );
                      }}
                    />
                  </div>

                  {/* To */}
                  <div className="sm:col-span-4">
                    <Field
                      name={toKey}
                      type="number"
                      min={1}
                      placeholder="To"
                      className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const nextTo = e.target.value;
                        form.setFieldValue(toKey, nextTo);
                        syncPeriod(
                          form.values.base_rent_schedule_rows[idx]?.period_unit ?? "Years",
                          form.values.base_rent_schedule_rows[idx]?.period_from,
                          nextTo
                        );
                      }}
                    />
                  </div>
                </div>

                {/* Hidden / actual field that your API expects */}
                <Field type="hidden" name={periodKey} />

                {/* Preview */}
                <div className="mt-1 text-xs text-gray-500">
                  Preview:{" "}
                  <span className="font-medium text-gray-700">
                    {row?.period || "—"}
                  </span>
                </div>
              </div>

              {/* Rate */}
              {values.schedule_basis === "$/SF/month" ? (
                <div className="lg:col-span-6">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Rate ($ / SF / Month)
                  </label>
                  <Field
                    name={`base_rent_schedule_rows.${idx}.rate_per_sf_month`}
                    type="number"
                    step="0.01"
                    placeholder="$ / SF / Month"
                    className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div className="lg:col-span-6">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Rate ($ / SF / Year)
                  </label>
                  <Field
                    name={`base_rent_schedule_rows.${idx}.rate_per_sf_year`}
                    type="number"
                    step="0.01"
                    placeholder="$ / SF / Yr"
                    className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Remove */}
              <div className="lg:col-span-1">
                <label className="block text-xs font-medium text-transparent mb-1">
                  Remove
                </label>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="w-full h-[44px] rounded-lg border border-gray-300 hover:bg-gray-50 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={() =>
            push({
              period_unit: "Years",
              period_from: "",
              period_to: "",
              period: "",
              rate_per_sf_month: "",
              rate_per_sf_year: "",
            })
          }
          className="px-3 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm"
        >
          + Add Period
        </button>
      </div>
    )}
  </FieldArray>
</div>

      </div>

      <div className="border border-gray-300 rounded-lg p-6 space-y-6">
        <h4 className="font-semibold flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-500" />
          Operating Expenses / NNN Structure
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Lease Structure *
            </label>
            <Field
              as="select"
              name="lease_structure"
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFieldValue("lease_structure", e.target.value);
                setFieldTouched("lease_structure", true, false);
                clearIfGross();
              }}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select structure</option>
              <option value="Gross">Gross</option>
              <option value="Modified Gross">Modified Gross</option>
              <option value="Triple Net">Triple Net</option>
              <option value="Modified Triple Net">Modified Triple Net</option>
            </Field>
            <ErrorMessage
              name="lease_structure"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
        </div>

        {isGross && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Gross Estimated Amount ($)
              </label>
              <Field
                name="gross_estimate_amount"
                type="number"
                step="0.01"
                placeholder="e.g., 12000"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Optional all-in monthly estimate for Gross leases.
              </p>
            </div>
          </div>
        )}

        {(isModGross || isNNN) && (
          <>
            {/* CAM Yes/No checkbox */}
            <div className="mb-4">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Field
                  type="checkbox"
                  name="cam_covers_taxes_insurance"
                />
                <span>CAM (Yes/No) – Property Taxes – Property Insurance</span>
              </label>
            </div>

            {/* Show these only if CAM is checked */}
            {values.cam_covers_taxes_insurance && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Est. CAM per SF ($)
                  </label>
                  <Field
                    name="est_cam_per_sf"
                    type="number"
                    step="0.01"
                    placeholder="3.50"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Est. Taxes per SF ($)
                  </label>
                  <Field
                    name="est_taxes_per_sf"
                    type="number"
                    step="0.01"
                    placeholder="2.25"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Keep your existing NNN field if needed */}
                {/* {isNNN && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Estimated NNN (Annual $)
                    </label>
                    <Field
                      name="nnn_est_annual"
                      type="number"
                      placeholder="e.g., 18,000"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )} */}
              </div>
            )}
          </>
        )}

        <div className="flex items-center gap-2">
          <Field
            id="operating_expenses_applicable"
            name="audit_right"
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300"
          />
          <label
            htmlFor="operating_expenses_applicable"
            className="text-sm"
          >
            Audit Right
          </label>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900">Tip</h4>
            <p className="text-sm text-blue-700 mt-1">
              Use periods (e.g., Years 1–5) and either monthly amounts{" "}
              <em>or</em> $/SF/yr. The AI will infer escalation from your table.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
