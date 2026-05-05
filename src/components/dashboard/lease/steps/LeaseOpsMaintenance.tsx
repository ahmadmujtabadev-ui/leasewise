/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/lease/steps/LeaseOpsMaintenance.tsx
import React, { useEffect, useRef } from "react";
import { Field, useFormikContext } from "formik";
import { Wrench, Zap, Plus, X } from "lucide-react";
import { MAINTENANCE_CATEGORIES, MaintenanceRow } from "../utils/maintenance";
import { INSURANCE_CATEGORIES } from "../utils/insurance";
import { InsuranceRow } from "../utils/insurancerow";
import { useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";

interface CustomInsuranceRow {
  id: string;
  label: string;
  limit: string;
  customLimitValue?: string;
}

const makeId = () => {
  const g: any = globalThis as any;
  if (g?.crypto?.randomUUID) return `custom_${g.crypto.randomUUID()}`;
  return `custom_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

const safeStr = (v: any) => (v == null ? "" : String(v).trim());

const normalizeLimitForUI = (raw: string) => {
  // Your UI dropdown supports these for custom rows
  const allowed = new Set(["", "n/a", "1M", "2M", "5M", "10M", "custom"]);
  const v = safeStr(raw);

  // if API already matches dropdown
  if (allowed.has(v)) return { limit: v, customLimitValue: "" };

  // otherwise force custom input
  if (v) return { limit: "custom", customLimitValue: v };

  return { limit: "", customLimitValue: "" };
};

export const LeaseOpsMaintenanceStep: React.FC = () => {
  const { values, setFieldValue } = useFormikContext<any>();
  const { currentLease } = useAppSelector(selectLease);

  // ✅ Prevent re-hydration loops
  const hydratedOnceRef = useRef(false);

  // ✅ Correct path from your screenshot:
  // currentLease.lease_data.OPERATIONS_MAINTENANCE.insurance.custom
  const apiCustomList =
    currentLease?.lease_data?.OPERATIONS_MAINTENANCE?.insurance?.custom;

  // ✅ On edit: if Formik has no customInsurance but API has it, hydrate Formik once
  useEffect(() => {
    const formikCustom: any[] = Array.isArray(values?.customInsurance)
      ? values.customInsurance
      : [];

    const apiHas = Array.isArray(apiCustomList) && apiCustomList.length > 0;
    const formikHas = formikCustom.length > 0;

    if (hydratedOnceRef.current) return;

    // hydrate only when API has custom and Formik doesn't
    if (apiHas && !formikHas) {
      const mapped: CustomInsuranceRow[] = apiCustomList.map((row: any) => {
        const label = safeStr(row?.label);
        const rawLimit = safeStr(row?.limit);

        const { limit, customLimitValue } = normalizeLimitForUI(rawLimit);

        return {
          id: makeId(),
          label,
          limit,
          customLimitValue,
        };
      });

      setFieldValue("customInsurance", mapped, false);
      hydratedOnceRef.current = true;
    } else {
      // even if nothing to hydrate, mark as done to avoid repeated checks
      hydratedOnceRef.current = true;
    }
  }, [apiCustomList, setFieldValue, values?.customInsurance]);

  // ✅ Source of truth is ALWAYS Formik now (because we hydrate it from currentLease)
  const customInsurance: CustomInsuranceRow[] = Array.isArray(values?.customInsurance)
    ? values.customInsurance
    : [];

  const handleAddCustomInsurance = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const next: CustomInsuranceRow[] = [
      ...customInsurance,
      { id: makeId(), label: "", limit: "", customLimitValue: "" },
    ];

    setFieldValue("customInsurance", next);
  };

  const handleCustomInsuranceChange = (
    id: string,
    field: keyof CustomInsuranceRow,
    value: string
  ) => {
    const updated = customInsurance.map((item) => {
      if (item.id !== id) return item;

      // If user changes limit away from custom, clear customLimitValue
      if (field === "limit") {
        if (value !== "custom") return { ...item, limit: value, customLimitValue: "" };
        return { ...item, limit: value };
      }

      return { ...item, [field]: value };
    });

    setFieldValue("customInsurance", updated);
  };

  const handleRemoveCustomInsurance = (id: string) => {
    const updated = customInsurance.filter((item) => item.id !== id);
    setFieldValue("customInsurance", updated);
  };

  return (
    <>
      <div className="space-y-6">
        <h3 className="text-lg font-semibold mb-4">Operations & Maintenance</h3>
        <p className="text-gray-600">Operating expenses, insurance, upkeep, and services.</p>

        {/* Insurance & Risk Management */}
        <div className="border border-gray-300 rounded-lg p-6 space-y-4">
          <h4 className="font-semibold">Insurance & Risk Management</h4>

          <div className="grid grid-cols-12 items-center text-xs font-semibold text-gray-600 p-3 bg-gray-50 rounded">
            <div className="col-span-10">Coverage</div>
            <div className="col-span-2 text-center">Limit</div>
          </div>

          <div className="rounded-lg border border-gray-200 divide-y divide-gray-200">
            {INSURANCE_CATEGORIES.map(({ key, label, help, limitOptions, defaultLimit }) => (
              <InsuranceRow
                key={key}
                rowKey={key}
                label={label}
                help={help}
                limitOptions={limitOptions}
                defaultLimit={key === "cgl" ? defaultLimit : undefined}
              />
            ))}

            {customInsurance.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-12 items-center p-4 gap-4 hover:bg-blue-100 transition-colors"
              >
                <div className="col-span-10 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Enter coverage name"
                      value={row.label}
                      onChange={(e) =>
                        handleCustomInsuranceChange(row.id, "label", e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveCustomInsurance(row.id)}
                      className="p-2 text-red-600 hover:text-white hover:bg-red-600 rounded-lg transition-colors pointer-events-auto"
                      title="Remove this custom coverage"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="col-span-2 flex flex-col gap-2">
                  <select
                    value={row.limit}
                    onChange={(e) =>
                      handleCustomInsuranceChange(row.id, "limit", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Select</option>
                    <option value="n/a">Not Applicable</option>
                    <option value="1M">$1,000,000</option>
                    <option value="2M">$2,000,000</option>
                    <option value="5M">$5,000,000</option>
                    <option value="10M">$10,000,000</option>
                    <option value="custom">Custom</option>
                  </select>

                  {row.limit === "custom" && (
                    <input
                      type="text"
                      placeholder="Enter amount"
                      value={row.customLimitValue || ""}
                      onChange={(e) =>
                        handleCustomInsuranceChange(row.id, "customLimitValue", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ✅ clickable button */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={handleAddCustomInsurance}
            className="w-full py-3 px-4 border-2 border-dashed border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 hover:border-solid transition-all text-sm font-medium flex items-center justify-center gap-2
                       pointer-events-auto relative z-[9999]"
          >
            <Plus className="w-5 h-5" />
            Add Custom Coverage Type
          </button>

          <p className="mt-3 text-xs text-gray-500">
            Choose required limits per coverage. Defaults match the client standards; customize as needed.
          </p>
        </div>

        {/* Maintenance, Repairs & Alterations */}
        <div className="border border-gray-300 rounded-lg p-6 space-y-6">
          <h4 className="font-semibold flex items-center gap-2">
            <Wrench className="w-5 h-5 text-orange-500" />
            Maintenance, Repairs & Alterations *
          </h4>

          <div className="mb-2 grid grid-cols-12 items-center text-xs font-semibold text-gray-600 p-4 bg-gray-50 rounded">
            <div className="col-span-8">Category</div>
            <div className="col-span-2 text-center">Landlord</div>
            <div className="col-span-2 text-center">Tenant</div>
          </div>

          <div className="rounded-lg border border-gray-200">
            {MAINTENANCE_CATEGORIES.map(({ key: rowKey, label }) => (
              <MaintenanceRow key={rowKey} rowKey={rowKey} label={label} />
            ))}
          </div>

          <p className="mt-3 text-xs text-gray-500">Per category, only one party can be selected.</p>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="hvac_contract_required"
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">HVAC Contract Required</span>
            </label>

            {values.hvac_contract_required && (
              <div className="mt-3 w-full md:w-1/3">
                <label className="block text-sm font-medium mb-2">
                  HVAC Contract Frequency (Months)
                </label>
                <Field
                  name="hvac_contract_months"
                  type="number"
                  placeholder="HVAC Contract every _________ Months"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Utilities & Services */}
      <div className="border border-gray-300 rounded-lg p-6 space-y-6">
        <h4 className="font-semibold flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Utilities & Services
        </h4>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Service Hours (Office)</label>
            <Field
              name="service_hours"
              placeholder="e.g., Mon–Fri 8am–6pm"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Typical building services availability.</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <label className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="vent_hood"
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Vent Hood (Restaurant Use)</span>
            </label>
            <label className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="grease_trap"
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Grease Trap (Restaurant Use)</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Available Utilities</label>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
            {["Electric", "Gas", "Water", "Sewer", "Internet", "Phone", "HVAC", "Security"].map((u) => (
              <label key={u} className="flex items-center gap-2">
                <Field
                  type="checkbox"
                  name="utilities"
                  value={u}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">{u}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Responsibility</label>
          <div className="flex flex-wrap gap-6 mt-2">
            <label className="flex items-center gap-2">
              <Field type="radio" name="utility_responsibility" value="Tenant direct" />
              <span className="text-sm">Tenant direct</span>
            </label>
            <label className="flex items-center gap-2">
              <Field type="radio" name="utility_responsibility" value="Sub-metered" />
              <span className="text-sm">Sub-metered</span>
            </label>
            <label className="flex items-center gap-2">
              <Field type="radio" name="utility_responsibility" value="Landlord with allocation" />
              <span className="text-sm">Landlord with allocation</span>
            </label>
          </div>
        </div>
      </div>
    </>
  );
};
