/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Field, ErrorMessage } from "formik";

interface AssignmentDetailsSectionProps {
  assignmentIncluded: boolean;
  onAssignmentToggle: (checked: boolean) => void;
}

/**
 * AssignmentDetailsSection Component
 * Shows assignment-related fields when checkbox is enabled
 */
export const AssignmentDetailsSection: React.FC<AssignmentDetailsSectionProps> = ({
  assignmentIncluded,
  onAssignmentToggle,
}) => {
  return (
    <section className="border border-gray-200 rounded-lg p-4">
      <h3 className="text-[15px] font-semibold mb-3">
        Assignment Details
      </h3>

      <div className="space-y-4">
        {/* Checkbox to include assignment */}
        <Field name="assignmentIncluded">
          {({ field }: any) => (
            <label className="flex items-start gap-2 text-[14px] cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 cursor-pointer"
                checked={!!field.value}
                onChange={(e) => onAssignmentToggle(e.target.checked)}
              />
              <span className="text-gray-700">
                Include assignment details with this amendment
              </span>
            </label>
          )}
        </Field>

        {/* Assignment fields - shown when checkbox is checked */}
        {assignmentIncluded && (
          <div className="space-y-4 pt-2 pl-6 border-l-2 border-blue-200">
            {/* Assignment Effective Date & Security Deposit Handling */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Assignment Effective Date{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Field
                  type="date"
                  name="assignmentStructure.effectiveDate"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <ErrorMessage
                  name="assignmentStructure.effectiveDate"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Security Deposit Handling{" "}
                  <span className="text-red-500">*</span>
                </label>
                <Field
                  as="select"
                  name="assignmentStructure.securityDepositHandling"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="" disabled>
                    Select option...
                  </option>
                  <option value="Transfer existing deposit">
                    Transfer existing deposit
                  </option>
                  <option value="Return to assignor">
                    Return to assignor
                  </option>
                  <option value="New deposit from assignee">
                    New deposit from assignee
                  </option>
                </Field>
                <ErrorMessage
                  name="assignmentStructure.securityDepositHandling"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
            </div>

            {/* Assignor Details */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <h4 className="text-sm font-semibold text-gray-700">
                Assignor Information
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Assignor Name <span className="text-red-500">*</span>
                  </label>
                  <Field
                    name="assignorName"
                    type="text"
                    placeholder="Enter assignor's full name"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <ErrorMessage
                    name="assignorName"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Assignor Email <span className="text-red-500">*</span>
                  </label>
                  <Field
                    name="assignorEmail"
                    type="email"
                    placeholder="assignor@example.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <ErrorMessage
                    name="assignorEmail"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Assignee Details */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-4">
              <h4 className="text-sm font-semibold text-gray-700">
                Assignee Information
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Assignee Name <span className="text-red-500">*</span>
                  </label>
                  <Field
                    name="assigneeName"
                    type="text"
                    placeholder="Enter assignee's full name"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <ErrorMessage
                    name="assigneeName"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Assignee Email <span className="text-red-500">*</span>
                  </label>
                  <Field
                    name="assigneeEmail"
                    type="email"
                    placeholder="assignee@example.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <ErrorMessage
                    name="assigneeEmail"
                    component="div"
                    className="text-red-500 text-sm mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Assignment Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Assignment Description (Optional)
              </label>
              <Field
                as="textarea"
                name="assignmentDescription"
                rows={3}
                placeholder="Provide additional details about the assignment..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};