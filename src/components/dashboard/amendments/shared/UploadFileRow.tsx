import React from "react";
import { FileText, X } from "lucide-react";

export function UploadedFileRow({
  file,
  tone,
  onRemove,
}: {
  file: File;
  tone: "blue" | "gray";
  onRemove: () => void;
}) {
  const wrap =
    tone === "blue"
      ? "bg-blue-50 border border-blue-200"
      : "bg-gray-50 border border-gray-200";

  const iconColor = tone === "blue" ? "text-blue-600" : "text-gray-600";

  return (
    <div className={`mt-4 flex items-center justify-between p-3 rounded-lg ${wrap}`}>
      <div className="flex items-center gap-2">
        <FileText className={`w-4 h-4 ${iconColor}`} />
        <div>
          <span className="text-sm font-medium block">{file.name}</span>
          <span className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</span>
        </div>
      </div>
      <button type="button" onClick={onRemove} className="text-red-500 hover:text-red-700">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
