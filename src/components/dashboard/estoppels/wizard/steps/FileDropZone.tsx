// src/components/dashboard/estoppels/wizard/steps/FileDropZone.tsx
import React, { useState } from "react";
import { FileText, Upload, X } from "lucide-react";

type Props = {
  id: string;
  label: string;
  accept: string;
  disabled?: boolean;

  file: File | null;
  onFile: (file: File) => void;
  onRemove: () => void;

  hint?: string;
  iconVariant?: "upload" | "file";
  activeClassName?: string;
};

export default function FileDropZone({
  id,
  label,
  accept,
  disabled = false,
  file,
  onFile,
  onRemove,
  hint,
  iconVariant = "upload",
  activeClassName = "border-blue-500 bg-blue-50",
}: Props) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    const active = e.type === "dragenter" || e.type === "dragover";
    setDragActive(active);
    if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    onFile(f);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    onFile(f);
  };

  const borderCls = dragActive ? activeClassName : "border-gray-300";
  const clickableCls = disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-gray-400";

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 mb-1.5 block">{label}</label>

      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${borderCls} ${clickableCls}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && document.getElementById(id)?.click()}
      >
        {iconVariant === "upload" ? (
          <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        ) : (
          <FileText className="w-8 h-8 mx-auto mb-2 text-gray-400" />
        )}

        <div className="text-sm text-gray-600 mb-1">
          {file ? (
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="font-medium">{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
                className="ml-2 text-red-500 hover:text-red-700"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
            </>
          )}
        </div>

        {hint ? <div className="text-xs text-gray-500">{hint}</div> : null}

        <input id={id} type="file" className="hidden" accept={accept} onChange={handleInput} disabled={disabled} />
      </div>
    </div>
  );
}
