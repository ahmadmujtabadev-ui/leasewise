/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { ErrorMessage } from "formik";
import { LeaseUploadCard } from "../shared/LeaseUploadCard";
import { ReviewAmendment } from "@/components/dashboard/amendments/components/ReviewAmendment";
import { UploadedFileRow } from "../shared/UploadFileRow";

export function Step0BaseLease({
  leases,
  selectedLease,
  baseLeaseId,
  leaseFile,

  onSelectLease,
  onUploadLease,
  onRemoveLease,

  uploadAmendmentChecked,
  uploadLoading,
  uploadedAmendment,
  selectedAmendmentFileName,
  onCheckChange,
  onFileUpload,
  inputRef,
}: {
  leases: any[];
  selectedLease: any;
  baseLeaseId: string;
  leaseFile: File | null;

  onSelectLease: (id: string) => void;
  onUploadLease: (file: File | null) => void;
  onRemoveLease: () => void;

  uploadAmendmentChecked: boolean;
  uploadLoading: boolean;
  uploadedAmendment: any;
  selectedAmendmentFileName: string;
  onCheckChange: (checked: boolean) => void;
  onFileUpload: (files: File[]) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Step 1: Select Base Lease</h3>
        <p className="text-sm text-gray-600 mb-4">
          Choose the executed lease you want to amend or upload an existing amendment
        </p>
      </div>

      <ReviewAmendment
        uploadAmendmentChecked={uploadAmendmentChecked}
        uploadLoading={uploadLoading}
        uploadedAmendment={uploadedAmendment}
        selectedAmendmentFileName={selectedAmendmentFileName}
        onCheckChange={onCheckChange}
        onFileUpload={onFileUpload}
        inputRef={inputRef}
      />

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">
          Select base lease <span className="text-red-500">*</span>
        </label>

        <select
          value={baseLeaseId}
          onChange={(e) => onSelectLease(e.target.value)}
          disabled={!!leaseFile}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="">Select Lease</option>
          {leases.map((l: any) => (
            <option key={l.lease_id} value={l.lease_id}>
              {l.lease_title}
            </option>
          ))}
        </select>

        <ErrorMessage name="baseLeaseId" component="div" className="text-red-500 text-sm mt-1" />
      </div>

      {selectedLease && (
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600">Lease Title:</p>
          <p className="font-medium">{selectedLease.lease_title}</p>
        </div>
      )}

      <div className="text-center my-6">
        <p className="text-gray-500 text-sm">OR</p>
      </div>

      <LeaseUploadCard disabled={!!baseLeaseId} onUpload={onUploadLease} />

      {leaseFile && <UploadedFileRow file={leaseFile} tone="blue" onRemove={onRemoveLease} />}
    </div>
  );
}
