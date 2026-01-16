import React from "react";
import { Upload } from "lucide-react";

export function LeaseUploadCard({
  disabled,
  onUpload,
}: {
  disabled: boolean;
  onUpload: (file: File | null) => void;
}) {
  return (
    <div
      className={`border-2 border-dashed rounded-lg text-center ${
        disabled
          ? "border-gray-200 bg-gray-50 cursor-not-allowed"
          : "border-gray-300 hover:border-blue-500 cursor-pointer"
      }`}
    >
      <input
        type="file"
        accept=".pdf,.doc,.docx"
        disabled={disabled}
        className="hidden"
        id="lease-file-upload"
        onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
      />
      <label
        htmlFor="lease-file-upload"
        className={`block py-8 ${
          disabled
            ? "cursor-not-allowed text-gray-400"
            : "cursor-pointer text-gray-600 hover:text-blue-600"
        }`}
      >
        <Upload className="w-8 h-8 mx-auto mb-2" />
        <span className="block text-sm">
          {disabled ? "Clear selection above to upload" : "Upload Lease Document"}
        </span>
      </label>
    </div>
  );
}
