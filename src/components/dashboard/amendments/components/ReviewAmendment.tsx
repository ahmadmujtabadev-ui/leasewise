/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect } from "react";
import { Field, useFormikContext } from "formik";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { Dropzone } from "./Dropzone";

interface ReviewAmendmentProps {
  uploadAmendmentChecked: boolean;
  uploadLoading: boolean;
  uploadedAmendment: any;
  selectedAmendmentFileName: string;
  onCheckChange: (checked: boolean) => void;
  onFileUpload: (files: File[]) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}

/**
 * ReviewAmendment Component
 * Allows users to upload an existing amendment document to auto-fill form details
 *
 * Key behavior:
 * - Checkbox always visible
 * - Upload UI disappears when unchecked
 * - Keeps Formik field in sync with parent-controlled state
 */
export const ReviewAmendment: React.FC<ReviewAmendmentProps> = ({
  uploadAmendmentChecked,
  uploadLoading,
  uploadedAmendment,
  selectedAmendmentFileName,
  onCheckChange,
  onFileUpload,
  inputRef,
}) => {
  // keep Formik in sync in case parent state changes (reset/close modal, etc.)
  const { setFieldValue } = useFormikContext<any>();

  useEffect(() => {
    // IMPORTANT: your main form uses `uploadAmendmentDocument` at root
    // (not `meta.uploadAmendmentDocument`)
    setFieldValue("uploadAmendmentDocument", uploadAmendmentChecked);
  }, [uploadAmendmentChecked, setFieldValue]);

  return (
    <section className="border border-gray-200 rounded-lg p-4">
      <h3 className="text-[15px] font-semibold mb-3">Review Existing Amendment</h3>

      <div className="space-y-3">
        {/* Checkbox to enable upload (always visible) */}
        <Field name="uploadAmendmentDocument">
          {() => (
            <label className="flex items-start gap-2 text-[14px] cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 cursor-pointer"
                checked={uploadAmendmentChecked}
                onChange={(e) => onCheckChange(e.target.checked)}
              />
              <span className="text-gray-700">
                Upload existing amendment document to auto-fill details
              </span>
            </label>
          )}
        </Field>

        {/* Upload UI should disappear when unchecked */}
        {uploadAmendmentChecked && (
          <div className="space-y-2 pt-2">
            <Dropzone
              title="Upload Amendment Document"
              subtitle="Upload the amendment document to extract and prefill details"
              helper="Drag & drop your PDF"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple={false}
              disabled={uploadLoading}
              fileName={selectedAmendmentFileName}
              onFiles={onFileUpload}
              inputRef={inputRef}
            />

            {/* Loading state */}
            {uploadLoading && (
              <div className="relative py-4">
                <LoadingOverlay visible />
                <p className="text-[12px] text-gray-600 text-center">
                  Processing amendment document...
                </p>
              </div>
            )}

            {/* Success message */}
            {!!uploadedAmendment && !uploadLoading && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <p className="text-[12px] text-green-700 font-medium">
                  ✓ Amendment data loaded successfully
                </p>
                <p className="text-[11px] text-green-600 mt-1">
                  Form fields have been auto-filled. Please review and edit as needed.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
