/* eslint-disable @typescript-eslint/no-explicit-any */

// ============================================================================

// SUB-COMPONENTS
// ============================================================================

import { PartyDetails } from "@/types/assignments";
import { InputField } from "./inputfeild";

interface PartySectionProps {
  title: string;
  party: PartyDetails | null;
  fieldPrefix: string;
  setFieldValue: (field: string, value: any) => void;
  useLegalName?: boolean;
  simplified?: boolean;
}

export const PartySection: React.FC<PartySectionProps> = ({
  title,
  party,
  fieldPrefix,
  setFieldValue,
  useLegalName = false,
  simplified = false,
}) => {
  if (!party) return null;

  const nameField = useLegalName ? "legalName" : "name";
  const nameLabel = useLegalName ? "Legal Name" : "Name";

  return (
    <div className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
      <h5 className="text-[12px] font-semibold text-gray-700 mb-3">{title}</h5>
      <div className="space-y-2">
        {/* Name / Legal Name */}
        <InputField
          label={nameLabel}
          value={party[nameField] || ""}
          onChange={(value) => setFieldValue(`${fieldPrefix}.${nameField}`, value)}
          placeholder={`Enter ${title.toLowerCase()} name`}
        />

        {/* Email */}
        <InputField
          label="Email"
          type="email"
          value={party.email || ""}
          onChange={(value) => setFieldValue(`${fieldPrefix}.email`, value)}
          placeholder={`${title.toLowerCase()}@example.com`}
        />

        {!simplified && (
          <>
            <InputField
              label="Address Line"
              value={party.addressLine || ""}
              onChange={(value) => setFieldValue(`${fieldPrefix}.addressLine`, value)}
              placeholder="123 Main Street"
            />

            <InputField
              label="City"
              value={party.city || ""}
              onChange={(value) => setFieldValue(`${fieldPrefix}.city`, value)}
              placeholder="New York"
            />

            <InputField
              label="State"
              value={party.state || ""}
              onChange={(value) => setFieldValue(`${fieldPrefix}.state`, value)}
              placeholder="NY"
            />

            <InputField
              label="Zip Code"
              value={party.zipCode || ""}
              onChange={(value) => setFieldValue(`${fieldPrefix}.zipCode`, value)}
              placeholder="10001"
              numericOnly
              maxLength={10} // optional (e.g., US ZIP+4 can be 9 digits; pick your rule)
            />

          </>
        )}
      </div>
    </div>
  );
};