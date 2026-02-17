import React from "react";
import { Field } from "formik";
import { Dropzone } from "./Dropzone";

interface ConsentAndAttachmentsProps {
  requiresLandlordConsent: boolean;
  landlordConsentRequired: boolean;
  selectedAttachmentsLabel: string;
  onAttachmentsUpload: (files: File[]) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export const ConsentAndAttachments: React.FC<ConsentAndAttachmentsProps> = ({
  selectedAttachmentsLabel,
  onAttachmentsUpload,
  inputRef,
}) => {
  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">
        Consent &amp; Attachments
      </h3>

      <div className="space-y-3">
        <label className="flex items-start gap-2 text-[14px]">
          <Field
            type="checkbox"
            name="requiresLandlordConsent"
            className="mt-1 h-4 w-4"
          />
          <span>
            Lease requires landlord consent. You can override if clause is
            ambiguous.
          </span>
        </label>

        <label className="flex items-start gap-2 text-[14px]">
          <Field
            type="checkbox"
            name="landlordConsentRequired"
            className="mt-1 h-4 w-4"
          />
          <span>Landlord consent required</span>
        </label>

        <Dropzone
          title="Attachments (Optional)"
          subtitle="Drag and drop your supporting documents"
          helper="or click to browse and select files"
          // accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple
          disabled={false}
          fileName={selectedAttachmentsLabel}
          onFiles={onAttachmentsUpload}
          inputRef={inputRef}
        />
      </div>
    </section>
  );
};