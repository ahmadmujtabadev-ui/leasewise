/* eslint-disable @typescript-eslint/no-explicit-any */

// components/steps/BasicInformationStep.tsx
import React from "react";
import { Field, FieldArray, ErrorMessage, useFormikContext } from "formik";
import { Info, UserPlus, Trash2 } from "lucide-react";
import type { LeaseFormValues } from "@/types/lease";

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

export type Guarantor = {
  name: string;
  address: string;
  ssn: string;
  email: string;
  phone: string;
  driver_license_number: string;
  individual_name: string;
  continuing_guaranty: boolean;
};

const emptyGuarantor = (): Guarantor => ({
  name: "",
  address: "",
  ssn: "",
  email: "",
  phone: "",
  driver_license_number: "",
  individual_name: "",
  continuing_guaranty: false,
});

const inputClass =
  "w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent";

export const BasicInformationStep: React.FC = () => {
  const { values } = useFormikContext<LeaseFormValues>();
  console.log("values",values)

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold mb-2">Basic Information</h3>
      <p>Complete the essentials to draft your lease.</p>

      {/* Lease Details */}
      <div className="space-y-6 border border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">
            1
          </div>
          Lease Details
        </h3>

        <div>
          <label className="block text-sm font-medium mb-2">Lease Title *</label>
          <Field
            name="title"
            type="text"
            placeholder="e.g., Office Lease – 5233 Sugar Creek Center Blvd, Suite 150"
            className={inputClass}
          />
          <ErrorMessage name="title" component="div" className="text-red-500 text-sm mt-1" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Lease Type *</label>
          <Field as="select" name="lease_type" className={inputClass}>
            <option value="">Select</option>
            <option value="Office">Office</option>
            <option value="Retail">Retail</option>
            <option value="Industrial">Industrial</option>
            <option value="Deli">Deli</option>
            <option value="Food Truck">Food Truck</option>
            <option value="Gas Station">Gas Station</option>
            <option value="Grazing Animal">Grazing</option>
            <option value="Restaurant">Restaurant</option>
            <option value="Shopping Center">Shopping Center</option>
            <option value="Other">Other</option>
          </Field>
          <ErrorMessage name="lease_type" component="div" className="text-red-500 text-sm mt-1" />

          {values.lease_type === "Other" && (
            <div className="mt-3">
              <label className="block text-sm font-medium mb-2">Other Lease Type *</label>
              <Field
                type="text"
                name="lease_type_other"
                className={inputClass}
                placeholder="Enter other lease type"
              />
              <ErrorMessage name="lease_type_other" component="div" className="text-red-500 text-sm mt-1" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Trade Name</label>
          <Field
            name="tenant_trade_name"
            type="text"
            placeholder="e.g., Sugar Creek Dental Care"
            className={inputClass}
          />
          <ErrorMessage name="tenant_trade_name" component="div" className="text-red-500 text-sm mt-1" />
        </div>

        <div>
          <label className="flex items-center gap-2">
            <Field
              type="checkbox"
              name="addFileNumber"
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Add automatic file number</span>
          </label>
        </div>
      </div>

      {/* -------------------- GUARANTORS SECTION (ENHANCED) -------------------- */}
      <div className="border border-gray-300 rounded-lg p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-semibold flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-500" />
              Guarantors
            </h4>
            <p className="text-sm text-gray-600 mt-1">
              Add one or more guarantors. Leave empty if not applicable.
            </p>
          </div>

          <FieldArray name="guarantors">
            {({ push }) => (
              <button
                type="button"
                onClick={() => push(emptyGuarantor())}
                className="shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                + Add Guarantor
              </button>
            )}
          </FieldArray>
        </div>

        <FieldArray name="guarantors">
          {({ remove, push, form }) => {
            const guarantors = ((form.values as any)?.guarantors ?? []) as Guarantor[];

            return (
              <div className="space-y-4">
                {guarantors.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-600">
                    No guarantors added.
                  </div>
                ) : (
                  guarantors.map((_, idx) => (
                    <div key={idx} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="text-sm font-semibold text-gray-800">
                          Guarantor #{idx + 1}
                        </div>

                        <button
                          type="button"
                          onClick={() => remove(idx)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                          Remove
                        </button>
                      </div>

                      {/* Row 1 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Name</label>
                          <Field
                            name={`guarantors.${idx}.name`}
                            placeholder="Jane Smith"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.name`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">Address</label>
                          <Field
                            name={`guarantors.${idx}.address`}
                            placeholder="5678 Oak Avenue, Chicago, IL 60601"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.address`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>
                      </div>

                      {/* Row 2 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Email</label>
                          <Field
                            name={`guarantors.${idx}.email`}
                            type="email"
                            placeholder="abc@gmail.com"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.email`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-2">Phone</label>
                          <Field
                            name={`guarantors.${idx}.phone`}
                            placeholder="(555) 123-4567"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.phone`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            SSN <span className="text-xs text-gray-500">(last 4 recommended)</span>
                          </label>

                          <Field
                            name={`guarantors.${idx}.ssn`}
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            className={inputClass}
                            placeholder="Enter last 4 digits"
                          />

                          <ErrorMessage
                            name={`guarantors.${idx}.ssn`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>


                        <div>
                          <label className="block text-sm font-medium mb-2">Driver License Number</label>
                          <Field
                            name={`guarantors.${idx}.driver_license_number`}
                            placeholder="D1234567"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.driver_license_number`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>
                      </div>

                      {/* Row 4 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Individual Name</label>
                          <Field
                            name={`guarantors.${idx}.individual_name`}
                            placeholder="i am"
                            className={inputClass}
                          />
                          <ErrorMessage
                            name={`guarantors.${idx}.individual_name`}
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>

                        <div className="flex items-center gap-3 pt-2 lg:pt-8">
                          <Field
                            type="checkbox"
                            name={`guarantors.${idx}.continuing_guaranty`}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label className="text-sm font-medium text-gray-700">
                            Continuing Guaranty
                          </label>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {guarantors.length > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => push(emptyGuarantor())}
                      className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      + Add Another
                    </button>
                  </div>
                )}
              </div>
            );
          }}
        </FieldArray>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-blue-900">Tip</h4>
              <p className="text-sm text-blue-700 mt-1">
                Empty guarantors will be ignored. If you start filling a guarantor, it’s best to include at least
                <span className="font-semibold"> Name + Address</span>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Landlord Information */}
      <div className="space-y-6 border border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">2</div>
          Landlord Information
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Landlord Name *</label>
            <Field name="landlordName" type="text" placeholder="Enter landlord name" className={inputClass} />
            <ErrorMessage name="landlordName" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Landlord Email</label>
            <Field name="landlordEmail" type="email" placeholder="landlord@example.com" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Landlord Address *</label>
          <Field
            name="landlord_address_S1"
            type="text"
            placeholder="Street Address Line 1"
            className={`${inputClass} mb-3`}
          />
          <ErrorMessage name="landlord_address_S1" component="div" className="text-red-500 text-sm mb-3" />

          <Field
            name="landlord_address_S2"
            type="text"
            placeholder="Street Address Line 2 (optional)"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Field name="landlord_city" type="text" placeholder="City" className={inputClass} />
            <ErrorMessage name="landlord_city" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <Field as="select" name="landlord_state" className={inputClass}>
              <option value="">State</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Field>
            <ErrorMessage name="landlord_state" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <Field name="landlord_zip" type="text" placeholder="ZIP" className={inputClass} />
            <ErrorMessage name="landlord_zip" component="div" className="text-red-500 text-sm mt-1" />
          </div>
        </div>
      </div>

      {/* Tenant Information */}
      <div className="space-y-6 border border-gray-300 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">3</div>
          Tenant Information
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Tenant Name *</label>
            <Field name="tenantName" type="text" placeholder="Enter tenant name" className={inputClass} />
            <ErrorMessage name="tenantName" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Tenant Email</label>
            <Field name="tenantEmail" type="email" placeholder="tenant@example.com" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Tenant Address *</label>
          <Field
            name="tenant_address_S1"
            type="text"
            placeholder="Street Address Line 1"
            className={`${inputClass} mb-3`}
          />
          <ErrorMessage name="tenant_address_S1" component="div" className="text-red-500 text-sm mb-3" />

          <Field
            name="tenant_address_S2"
            type="text"
            placeholder="Street Address Line 2 (optional)"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Field name="tenant_city" type="text" placeholder="City" className={inputClass} />
            <ErrorMessage name="tenant_city" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <Field as="select" name="tenant_state" className={inputClass}>
              <option value="">State</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Field>
            <ErrorMessage name="tenant_state" component="div" className="text-red-500 text-sm mt-1" />
          </div>

          <div>
            <Field name="tenant_zip" type="text" placeholder="ZIP" className={inputClass} />
            <ErrorMessage name="tenant_zip" component="div" className="text-red-500 text-sm mt-1" />
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900">Pro Tip</h4>
            <p className="text-sm font-semibold text-blue-700 mt-1">
              Use a descriptive lease title that includes the property type and location.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
