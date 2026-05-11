"use client";

import React, { useEffect } from "react";
import { Field, ErrorMessage, useField, useFormikContext } from "formik";
import { Info, DollarSign, CalendarDays } from "lucide-react";
import DatePicker from "react-datepicker";
import { FormValues } from "@/types/loi";
// Import this once globally if needed:
// import "react-datepicker/dist/react-datepicker.css";

type LeaseTermsFormValues = FormValues & {
  rentEscalationType?: "percent" | "fmv";
};

type FormikDatePickerProps = {
  name: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  minDate?: Date;
};

const DATE_SEPARATOR = "-";

const pad2 = (value: number) => String(value).padStart(2, "0");

const formatDateToDDMMYYYY = (date: Date | null) => {
  if (!date) return "";
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  return `${day}${DATE_SEPARATOR}${month}${DATE_SEPARATOR}${year}`;
};

const parseDDMMYYYYToDate = (value: string): Date | null => {
  if (!value) return null;

  const parts = value.split(DATE_SEPARATOR);
  if (parts.length !== 3) return null;

  const [dayStr, monthStr, yearStr] = parts;
  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  if (!day || !month || !year) return null;

  const date = new Date(year, month - 1, day);

  const isValid =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isValid ? date : null;
};

// const normalizeDateInput = (value: string) => {
//   const digits = String(value || "")
//     .replace(/\D/g, "")
//     .slice(0, 8);

//   if (digits.length <= 2) return digits;
//   if (digits.length <= 4) {
//     return `${digits.slice(0, 2)}${DATE_SEPARATOR}${digits.slice(2)}`;
//   }

//   return `${digits.slice(0, 2)}${DATE_SEPARATOR}${digits.slice(2, 4)}${DATE_SEPARATOR}${digits.slice(4, 8)}`;
// };

const FormikDatePicker = ({
  name,
  label,
  required = false,
  placeholder = `dd${DATE_SEPARATOR}mm${DATE_SEPARATOR}yyyy`,
  minDate,
}: FormikDatePickerProps) => {
  const [field, meta] = useField<string>(name);
  const { setFieldValue, setFieldTouched } = useFormikContext<LeaseTermsFormValues>();

  const selectedDate = parseDDMMYYYYToDate(field.value);

  return (
    <div>
      {label ? (
        <label className="mb-2 block text-sm font-medium">
          {label} {required ? "*" : ""}
        </label>
      ) : null}

      <DatePicker
        selected={selectedDate}
        onChange={(date: Date | null) => {
          setFieldValue(name, formatDateToDDMMYYYY(date));
        }}
        minDate={minDate}
        onBlur={() => {
          setFieldTouched(name, true, true);
        }}
        dateFormat={`dd${DATE_SEPARATOR}MM${DATE_SEPARATOR}yyyy`}
        placeholderText={placeholder}
        autoComplete="off"
        showPopperArrow={false}
        showMonthDropdown
        showYearDropdown
        dropdownMode="select"
        yearDropdownItemNumber={50}
        scrollableYearDropdown
        className="w-full rounded-lg border-0 p-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-500"
      />

      {meta.touched && meta.error ? (
        <div className="mt-1 text-sm text-red-500">{meta.error}</div>
      ) : null}
    </div>
  );
};

export const LeaseTermsStep: React.FC = () => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext<LeaseTermsFormValues>();

  useEffect(() => {
    if (values.rentEscalationType === "fmv" && values.rentEscalationPercent) {
      setFieldValue("rentEscalationPercent", "");
      setFieldTouched("rentEscalationPercent", false, false);
    }
  }, [
    values.rentEscalationType,
    values.rentEscalationPercent,
    setFieldValue,
    setFieldTouched,
  ]);

  return (
    <div className="space-y-6">
      <h3 className="mb-4 text-lg font-semibold">Lease Terms</h3>
      <p>Define the financial and temporal aspects of your proposed lease.</p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="spce-y-6 rounded-lg border border-gray-300 p-6">
          <h4 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <DollarSign className="h-5 w-5 text-blue-500" />
            Financial Terms
          </h4>

          <div>
            <label className="mb-2 block text-sm font-medium">Base Rent *</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                $
              </span>
              <Field
                name="rentAmount"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="5000"
                className="w-full rounded-lg border-0 p-3 pl-8 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
              />
            </div>
            <ErrorMessage name="rentAmount" component="div" className="mt-1 text-sm text-red-500" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Prepaid Rent</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                $
              </span>
              <Field
                name="prepaidRent"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="5000"
                className="w-full rounded-lg border-0 p-3 pl-8 ring-1 ring-inset ring-gray-300"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Security Deposit *</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                $
              </span>
              <Field
                name="securityDeposit"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="10000"
                className="w-full rounded-lg border-0 p-3 pl-8 ring-1 ring-inset ring-gray-300"
              />
            </div>
            <ErrorMessage
              name="securityDeposit"
              component="div"
              className="mt-1 text-sm text-red-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Lease Type *</label>
            <Field
              as="select"
              name="leaseType"
              className="w-full rounded-lg border-0 p-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
            >
              <option value="">Select lease type</option>
              <option value="Gross Lease">Gross Lease</option>
              <option value="NNN">NNN</option>
              <option value="Modified NNN">Modified NNN</option>
              <option value="Modified Gross">Modified Gross</option>
              <option value="Percentage Lease">Percentage Lease</option>
            </Field>
            <ErrorMessage name="leaseType" component="div" className="mt-1 text-sm text-red-500" />
          </div>

          {values.leaseType === "Percentage Lease" && (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Percentage of Gross Sales Revenue *
              </label>
              <div className="relative">
                <Field
                  name="percentageLeasePercent"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="e.g., 6"
                  className="w-full rounded-lg border-0 p-3 pr-10 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  %
                </span>
              </div>
              <ErrorMessage
                name="percentageLeasePercent"
                component="div"
                className="mt-1 text-sm text-red-500"
              />
            </div>
          )}
        </div>

        <div className="space-y-6 rounded-lg border border-gray-300 p-6">
          <h4 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <CalendarDays className="h-5 w-5 text-blue-500" />
            Timing Terms
          </h4>

          <div>
            <label className="mb-2 block text-sm font-medium">Lease Duration *</label>
            <div className="relative">
              <Field
                name="leaseDuration"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="e.g., 36"
                className="w-full rounded-lg border-0 p-3 pr-16 ring-1 ring-inset ring-gray-300"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                months
              </span>
            </div>
            <ErrorMessage
              name="leaseDuration"
              component="div"
              className="mt-1 text-sm text-red-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Rent Escalation *</label>
            <div className="relative">
              <Field
                name="RentEscalation"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                placeholder="e.g., 12"
                className="w-full rounded-lg border-0 p-3 pr-16 ring-1 ring-inset ring-gray-300"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                months
              </span>
            </div>
            <ErrorMessage
              name="RentEscalation"
              component="div"
              className="mt-1 text-sm text-red-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Escalation Type *</label>
            <Field
              as="select"
              name="rentEscalationType"
              className="w-full rounded-lg border-0 p-3 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0"
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                const v = e.target.value as "percent" | "fmv";
                setFieldValue("rentEscalationType", v);

                if (v === "fmv") {
                  setFieldValue("rentEscalationPercent", "");
                  setFieldTouched("rentEscalationPercent", false, false);
                }
              }}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fmv">Fair Market Value (FMV)</option>
            </Field>
            <ErrorMessage
              name="rentEscalationType"
              component="div"
              className="mt-1 text-sm text-red-500"
            />
          </div>

          {values.rentEscalationType !== "fmv" && (
            <div>
              <div className="relative">
                <Field
                  name="rentEscalationPercent"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="%"
                  className="w-full rounded-lg border-0 p-3 pr-10 ring-1 ring-inset ring-gray-300"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                  % *
                </span>
              </div>
              <ErrorMessage
                name="rentEscalationPercent"
                component="div"
                className="mt-1 text-sm text-red-500"
              />
            </div>
          )}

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
            <label htmlFor="includeRenewalOption" className="text-sm text-gray-800">
              Include renewal option in LOI
            </label>
          </div>

          {values?.includeRenewalOption && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-300 p-1 pl-10">
                <Field
                  name="renewalOptionsCount"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="__"
                  className="w-20 rounded-lg border-0 p-3 text-center ring-1 ring-inset ring-gray-300"
                />
                <span className="text-gray-700">Options for</span>
                <Field
                  name="renewalYears"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="__"
                  className="w-20 rounded-lg border-0 p-3 text-center ring-1 ring-inset ring-gray-300"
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

          <FormikDatePicker
            name="startDate"
            label="Commencement Date"
            required
            placeholder={`dd${DATE_SEPARATOR}mm${DATE_SEPARATOR}yyyy`}
            minDate={new Date()}
          />

          <div className="space-y-2 border border-gray-200 p-3">
            <FormikDatePicker
              name="rentstartDate"
              required
              label="Rent Commencement Date"
              placeholder={`dd${DATE_SEPARATOR}mm${DATE_SEPARATOR}yyyy`}
              minDate={parseDDMMYYYYToDate(values.startDate) || new Date()}
            />

            <div className="mt-2 grid gap-2 rounded-lg border border-gray-200 p-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm">
                <Field type="radio" name="rentStartMode" value="all" />
                <span>All Rent starts on this date</span>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Field type="radio" name="rentStartMode" value="base-only" />
                <span>Only Base Rent starts on this date</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500" />
          <div>
            <h4 className="font-medium text-blue-900">Gross Lease</h4>
            <p className="mt-1 text-sm font-semibold text-blue-700">
              There are four main types of lease guide. Triple Net (NNN), Gross Lease,
              Modified Gross and Percentage Lease.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};