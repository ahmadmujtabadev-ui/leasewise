/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Dropzone } from "./Dropzone";

interface BaseLeaseProps {
  leases: any[];
  selectedLeaseId: string;
  baseLeaseSelected: boolean;
  selectedLeaseFileName: string;
  onLeaseSelect: (leaseId: string) => void;
  onLeaseUpload: (files: File[]) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const selectBase =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";

export const BaseLease: React.FC<BaseLeaseProps> = ({
  leases,
  selectedLeaseId,
  baseLeaseSelected,
  selectedLeaseFileName,
  onLeaseSelect,
  onLeaseUpload,
  inputRef,
}) => {
  return (
    <section>
      <h3 className="text-[15px] font-semibold mb-3">
        Base lease <span className="text-red-500">*</span>
      </h3>

      <div className="grid gap-4">
        <div>
          <label className="block text-[13px] text-gray-700 mb-1">
            Select base lease
          </label>
          <select
            value={selectedLeaseId}
            onChange={(e) => onLeaseSelect(e.target.value)}
            className={selectBase}
          >
            <option value="">Select Lease</option>
            {leases?.map((l) => (
              <option key={l.lease_id} value={l.lease_id}>
                {l.lease_title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 my-1">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-[12px] text-gray-500">OR</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <div
          className={[
            "transition",
            baseLeaseSelected ? "pointer-events-none blur-[1px] opacity-60" : "",
          ].join(" ")}
        >
          <Dropzone
            title="Upload Lease Document"
            subtitle="Drag and drop your lease documents"
            helper="or click to browse and select files"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            multiple={false}
            disabled={false}
            fileName={selectedLeaseFileName}
            onFiles={onLeaseUpload}
            inputRef={inputRef}
          />
        </div>
      </div>
    </section>
  );
};