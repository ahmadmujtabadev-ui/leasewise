/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Field, ErrorMessage } from "formik";

const textAreaBase =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";

interface AmendmentDetailsProps {
  amendmentIncluded: any;
  amendmentReason: string;
  otherReason: string;
  effectiveDate: string;
  description: string;
  onAmendmentToggle: (checked: boolean) => void;
  onReasonChange: (reason: string) => void;
  onOtherReasonChange: (value: string) => void;
}

export const AmendmentDetails: React.FC<AmendmentDetailsProps> = ({
  amendmentIncluded,
  amendmentReason,
  otherReason,
//   effectiveDate,
//   description,
  onAmendmentToggle,
  onReasonChange, 
  onOtherReasonChange,
}) => {

  // console.log("amendmentReason 31",amendmentReason)
  const showOtherReason =
    amendmentReason === "Other" ;

  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">Amendment Details</h3>

      <label className="flex items-start gap-2 text-[14px] mb-4">
        <input
          type="checkbox"
          checked={amendmentIncluded}
          onChange={(e) => onAmendmentToggle(e.target.checked)}
          className="mt-1 h-4 w-4"
        />
        <span>Include Amendment</span>
      </label>

      {amendmentIncluded && (
        <div className="pl-6 border-l-2 border-gray-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Amendment Reason <span className="text-red-500">*</span>
              </label>

              <Field
                as="select"
                name="amendmentDetails.amendmentReason"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                  onReasonChange(e.target.value);
                }}
                value={amendmentReason}
              >
                <option value="">Select reason...</option>
                <option value="Rent Increase">Rent Increase</option>
                <option value="Rent Decrease">Rent Decrease</option>
                <option value="Term">Term</option>
                <option value="Renewal Options">Renewal Options</option>
                <option value="Miscellaneous">Miscellaneous</option>
                <option value="Other">Other</option>
              </Field>

              <ErrorMessage
                name="amendmentDetails.amendmentReason"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Effective Date <span className="text-red-500">*</span>
              </label>
              <Field
                type="date"
                name="amendmentDetails.effectiveDate"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <ErrorMessage
                name="amendmentDetails.effectiveDate"
                component="div"
                className="text-red-500 text-sm mt-1"
              />
            </div>
          </div>

          {showOtherReason && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Other Reason <span className="text-red-500">*</span>
                </label>

                <Field
                  name="amendmentDetails.other_reason"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Specify other reason"
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    onOtherReasonChange(e.target.value);
                  }}
                  value={otherReason}
                />

                <ErrorMessage
                  name="amendmentDetails.other_reason"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>
              <div className="hidden md:block" />
            </div>
          )}

          <div>
            <label className="block text-[13px] text-gray-700 mb-1">
              Description
            </label>
            <Field
              name="amendmentDetails.description"
              as="textarea"
              rows={3}
              className={textAreaBase}
              placeholder="Describe the amendment"
            />
          </div>
        </div>
      )}
    </section>
  );
};