/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect } from "react";
import { Field, ErrorMessage, FieldArray, useFormikContext } from "formik";
import { DollarSign, Info } from "lucide-react";
// import { LeaseFormValues } from "@/types/lease";

export const LeaseRentEconomicsStep: React.FC = () => {
  const { values, setFieldValue, setFieldTouched } =
    useFormikContext<any>();

  useEffect(() => {
    const basis = values.schedule_basis;
    const rows = values.base_rent_schedule_rows || [];

    const normalized = rows.map((r: any) =>
      basis === "$/SF/month"
        ? {
            ...r,
            rate_per_sf_month: r.rate_per_sf_month ?? "",
            rate_per_sf_year: "",
          }
        : {
            ...r,
            rate_per_sf_month: "",
            rate_per_sf_year: r.rate_per_sf_year ?? "",
          }
    );

    setFieldValue("base_rent_schedule_rows", normalized, false);
  }, [values.schedule_basis, setFieldValue]);

  useEffect(() => {
    if (!values.isTaxes) setFieldValue("taxes_per_sf", "", false);
    if (!values.isCam) setFieldValue("cam_per_sf", "", false);
    if (!values.isInsurance) setFieldValue("insurance_per_sf", "", false);
  }, [values.isTaxes, values.isCam, values.isInsurance, setFieldValue]);

  const isPercentage = values.rent_type === "Percent";

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-4">Rent &amp; Economics</h3>
      <p className="text-gray-600">
        Base rent, schedule, and operating expenses structure.
      </p>

      <div className="border border-gray-300 rounded-lg p-6 space-y-6">
        <h4 className="font-semibold flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-500" />
          Base Rent
        </h4>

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
              Late Fee ($)
            </label>
            <Field
              name="late_fee"
              type="number"
              min="0"
              step="0.01"
              placeholder="$/day"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <ErrorMessage
              name="late_fee"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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

          <div>
            <label className="block text-sm font-medium mb-2">
              Late Fee Starts After (Days)
            </label>
            <Field
              name="grace_period"
              type="number"
              min="0"
              step="1"
              placeholder="10"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <ErrorMessage
              name="grace_period"
              component="div"
              className="text-red-500 text-sm mt-1"
            />
          </div>
        </div>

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
                      <div className="lg:col-span-5">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Period
                        </label>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <div className="sm:col-span-4">
                            <Field
                              as="select"
                              name={unitKey}
                              className="w-full h-[44px] px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                                const nextUnit = e.target.value;
                                form.setFieldValue(unitKey, nextUnit);
                                syncPeriod(
                                  nextUnit,
                                  form.values.base_rent_schedule_rows[idx]?.period_from,
                                  form.values.base_rent_schedule_rows[idx]?.period_to
                                );
                              }}
                            >
                              <option value="Years">Years</option>
                              <option value="Months">Months</option>
                            </Field>
                          </div>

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

                        <Field type="hidden" name={periodKey} />

                        <div className="mt-1 text-xs text-gray-500">
                          Preview:{" "}
                          <span className="font-medium text-gray-700">
                            {row?.period || "—"}
                          </span>
                        </div>
                      </div>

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
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium">
            What will Tenant pay for?
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Field
                  type="checkbox"
                  name="isTaxes"
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span>Taxes</span>
              </label>

              {values.isTaxes && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Taxes per SF ($)
                  </label>
                  <Field
                    name="taxes_per_sf"
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Field
                  type="checkbox"
                  name="isCam"
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span>CAM</span>
              </label>

              {values.isCam && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    CAM per SF ($)
                  </label>
                  <Field
                    name="cam_per_sf"
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Field
                  type="checkbox"
                  name="isInsurance"
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span>Insurance</span>
              </label>

              {values.isInsurance && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Insurance per SF ($)
                  </label>
                  <Field
                    name="insurance_per_sf"
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Field
            id="operating_expenses_applicable"
            name="audit_right"
            type="checkbox"
            className="h-4 w-4 rounded border-gray-300"
          />
          <label htmlFor="operating_expenses_applicable" className="text-sm">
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
              Use periods (e.g., Years 1–5) and either monthly amounts <em>or</em> $/SF/yr.
              The AI will infer escalation from your table.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
