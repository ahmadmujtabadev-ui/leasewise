import React from "react";
import { Field } from "formik";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

const inputBase =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";
const selectBase = inputBase;

interface PartyDetailsProps {
  title: string;
  nameField: string;
  emailField: string;
  addressField: string;
  cityField: string;
  stateField: string;
  zipField: string;
  namePlaceholder?: string;
  emailPlaceholder?: string;
  showEmailIcon?: boolean;
}

export const PartyDetails: React.FC<PartyDetailsProps> = ({
  title,
  nameField,
  emailField,
  addressField,
  cityField,
  stateField,
  zipField,
  namePlaceholder = "Enter name",
  emailPlaceholder = "email@example.com",
  showEmailIcon = false,
}) => {
  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">{title}</h3>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            {title.split(" ")[0]} name <span className="text-red-500">*</span>
          </label>
          <Field
            name={nameField}
            className={inputBase}
            placeholder={namePlaceholder}
          />
        </div>

        <div className={showEmailIcon ? "relative" : ""}>
          <label className="block text-[13px] text-gray-700 mb-1">
            {title.split(" ")[0]} email <span className="text-red-500">*</span>
          </label>
          <Field
            name={emailField}
            type="email"
            className={showEmailIcon ? `${inputBase} pr-10` : inputBase}
            placeholder={emailPlaceholder}
          />
          {showEmailIcon && (
            <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 0l8 6 8-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
        </div>

        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            Address line <span className="text-red-500">*</span>
          </label>
          <Field
            name={addressField}
            className={inputBase}
            placeholder="123 Main Street"
          />
        </div>

        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            City <span className="text-red-500">*</span>
          </label>
          <Field name={cityField} className={inputBase} placeholder="City name" />
        </div>

        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            State <span className="text-red-500">*</span>
          </label>
          <Field as="select" name={stateField} className={selectBase}>
            <option value="">Select State</option>
            {US_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Field>
        </div>

        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            Zip code <span className="text-red-500">*</span>
          </label>
          <Field name={zipField} className={inputBase} placeholder="10001" />
        </div>
      </div>
    </section>
  );
};