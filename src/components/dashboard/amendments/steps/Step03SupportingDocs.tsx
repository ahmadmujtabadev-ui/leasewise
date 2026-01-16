import React from "react";
import { Upload } from "lucide-react";
import { UploadedFileRow } from "../shared/UploadFileRow";

export function Step2SupportingDocs({
  supportFile,
  onUpload,
  onRemove,
}: {
  supportFile: File | null;
  onUpload: (file: File | null) => void;
  onRemove: () => void;
}) {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-2">Step 3: Supporting Documents (Optional)</h3>
      <p className="text-sm text-gray-600 mb-4">
        Upload any supporting documents or evidence for this amendment
      </p>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-2">Drop file here or click to upload</p>
        <p className="text-sm text-gray-500">PDF, DOC, DOCX up to 10MB</p>

        <input
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          id="amendment-support-file"
          onChange={(e) => onUpload(e.target.files?.[0] ?? null)}
        />
        <label
          htmlFor="amendment-support-file"
          className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700"
        >
          Choose File
        </label>
      </div>

      {supportFile && <UploadedFileRow file={supportFile} tone="gray" onRemove={onRemove} />}
    </div>
  );
}
