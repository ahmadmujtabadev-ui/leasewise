/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Field, ErrorMessage } from "formik";
import { AssignmentDetailsSection } from "@/components/dashboard/amendments/components/AssignmentDetails";
import { PartyField } from "../shared/PartyFiels";
import { US_STATES } from "../../../../constants/states";
import { AMENDMENT_REASONS } from "../../../../constants/reasons";

export function Step1Details({
  isOther,
  otherValue,
  onReasonChange,
  onOtherChange,
  assignmentIncluded,
  onAssignmentToggle,
}: {
  isOther: boolean;
  otherValue: string;
  onReasonChange: (v: string) => void;
  onOtherChange: (v: string) => void;
  assignmentIncluded: boolean;
  onAssignmentToggle: (checked: boolean) => void;
}) {
  const otherOk = !isOther || !!otherValue.trim();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Step 2: Amendment & Parties Details</h3>
        <p className="text-sm text-gray-600 mb-4">
          Provide the reason, details, and contact information
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Amendment Reason <span className="text-red-500">*</span>
          </label>

          <Field
            as="select"
            name="amendment_reason"
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onReasonChange(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select reason...</option>
            {AMENDMENT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Field>

          <ErrorMessage name="amendment_reason" component="div" className="text-red-500 text-sm mt-1" />

          {isOther && (
            <div className="mt-3">
              <label className="block text-sm font-medium mb-2">
                Reason <span className="text-red-500">*</span>
              </label>
              <input
                value={otherValue}
                onChange={(e) => onOtherChange(e.target.value)}
                placeholder="Enter your reason..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {!otherOk && (
                <div className="text-red-500 text-sm mt-1">Please enter the reason.</div>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Effective Date <span className="text-red-500">*</span>
          </label>
          <Field
            type="date"
            name="effectiveDate"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <ErrorMessage name="effectiveDate" component="div" className="text-red-500 text-sm mt-1" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Description (Optional)</label>
        <Field
          as="textarea"
          name="description"
          rows={4}
          placeholder="Provide additional context or details about this amendment..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="border border-gray-200 rounded-lg p-4 space-y-4">
        <h4 className="text-sm font-semibold">Parties Information</h4>

        <div className="grid grid-cols-2 gap-4">
          <PartyField
            label="Landlord Name"
            name="landlordName"
            type="text"
            placeholder="Enter landlord's full name"
            required="*"
          />
          <PartyField
            label="Landlord Email"
            name="landlordEmail"
            type="email"
            placeholder="landlord@example.com"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <PartyField
            label="Tenant Name"
            name="tenantName"
            type="text"
            placeholder="Enter tenant's full name"
            required="*"
          />
          <PartyField
            label="Tenant Email"
            name="tenantEmail"
            type="email"
            placeholder="tenant@example.com"
          />
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4">
        <label className="block text-sm font-medium mb-2">
          Jurisdiction <span className="text-red-500">*</span>
        </label>

        <Field
          as="select"
          name="jurisdiction"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Select jurisdiction...</option>
          {US_STATES.map((state) => (
            <option key={state} value={state}>
              {state}, United States
            </option>
          ))}
        </Field>

        <ErrorMessage name="jurisdiction" component="div" className="text-red-500 text-sm mt-1" />
        <p className="text-xs text-gray-500 mt-2">Select the state jurisdiction for this amendment</p>
      </div>

      <AssignmentDetailsSection
        assignmentIncluded={assignmentIncluded}
        onAssignmentToggle={onAssignmentToggle}
      />
    </div>
  );
}
