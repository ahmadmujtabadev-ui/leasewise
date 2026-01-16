/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Field } from "formik";
import { Dropzone } from "./Dropzone";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface ReviewAssignmentProps {
  uploadAssignmentChecked: boolean;
  uploadLoading: boolean;
  uploadedAssignment: any;
  selectedAssignmentFileName: string;
  onCheckChange: (checked: boolean) => void;
  onFileUpload: (files: File[]) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

export const ReviewAssignment: React.FC<ReviewAssignmentProps> = ({
  uploadAssignmentChecked,
  uploadLoading,
  uploadedAssignment,
  selectedAssignmentFileName,
  onCheckChange,
  onFileUpload,
  inputRef,
}) => {
  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">Review Existing Assignment</h3>
      <div className="space-y-3">
        <Field name="meta.uploadAssignmentDocument">
          {({ field }: any) => (
            <label className="flex items-start gap-2 text-[14px]">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4"
                checked={!!field.value}
                onChange={(e) => onCheckChange(e.target.checked)}
              />
              <span>Upload existing assignment document to auto-fill details</span>
            </label>
          )}
        </Field>

        {uploadAssignmentChecked && (
          <div className="space-y-2">
            <Dropzone
              title="Upload Assignment Document"
              subtitle="Upload the assignment document to extract and prefill details"
              helper="Drag & drop files here, or use the file picker."
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple={false}
              disabled={uploadLoading}
              fileName={selectedAssignmentFileName}
              onFiles={onFileUpload}
              inputRef={inputRef}
            />

            {uploadLoading && <LoadingOverlay visible />}
            {!!uploadedAssignment && !uploadLoading && (
              <p className="text-[12px] text-green-600">
                Assignment data loaded successfully
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};