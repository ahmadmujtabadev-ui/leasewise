/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useCallback, useState } from "react";
import { Upload, FileText, X } from "lucide-react";

interface DropzoneProps {
  title?: string;
  subtitle?: string;
  helper?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  fileName?: string;
  onFiles: (files: File[]) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  maxSize?: number; // in MB
}

/**
 * Reusable Dropzone Component
 * Supports drag & drop and file picker
 */
export const Dropzone: React.FC<DropzoneProps> = ({
  title = "Upload File",
  subtitle,
  helper = "Drag & drop files here, or click to browse.",
  accept = ".pdf,.doc,.docx",
  multiple = false,
  disabled = false,
  fileName,
  onFiles,
  inputRef,
  maxSize = 10, // 10MB default
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>("");

  const validateFile = (file: File): boolean => {
    // Check file size
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError(`File size exceeds ${maxSize}MB limit`);
      return false;
    }

    // Check file type
    const acceptedTypes = accept.split(",").map((t) => t.trim());
    const fileExtension = `.${file.name.split(".").pop()}`;
    const isAccepted = acceptedTypes.some(
      (type) =>
        type === fileExtension ||
        file.type === type ||
        type === file.type.split("/")[0] + "/*"
    );

    if (!isAccepted) {
      setError(`File type not accepted. Accepted types: ${accept}`);
      return false;
    }

    setError("");
    return true;
  };

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const fileArray = Array.from(files);
      const validFiles = fileArray.filter(validateFile);

      if (validFiles.length > 0) {
        onFiles(validFiles);
      }
    },
    [onFiles]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const clearFile = () => {
    if (inputRef?.current) {
      inputRef.current.value = "";
    }
    onFiles([]);
    setError("");
  };

  return (
    <div className="space-y-2">
      {title && <h4 className="text-sm font-medium text-gray-700">{title}</h4>}
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}

      <div
        className={`
          border-2 border-dashed rounded-lg transition-colors
          ${
            disabled
              ? "bg-gray-50 border-gray-200 cursor-not-allowed"
              : isDragging
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 hover:border-blue-400 cursor-pointer"
          }
          ${error ? "border-red-300 bg-red-50" : ""}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="hidden"
          id={`dropzone-${title.replace(/\s/g, "-")}`}
        />

        <label
          htmlFor={`dropzone-${title.replace(/\s/g, "-")}`}
          className={`
            block p-6 text-center
            ${disabled ? "cursor-not-allowed" : "cursor-pointer"}
          `}
        >
          {fileName ? (
            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-md p-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-700">
                    {fileName}
                  </p>
                  <p className="text-xs text-gray-500">Ready to upload</p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  clearFile();
                }}
                className="text-red-500 hover:text-red-700"
                disabled={disabled}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <Upload
                className={`w-10 h-10 mx-auto mb-3 ${
                  disabled ? "text-gray-300" : "text-gray-400"
                }`}
              />
              <p
                className={`text-sm mb-1 ${
                  disabled ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {helper}
              </p>
  
            </>
          )}
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-md p-2">
          <span className="font-medium">Error:</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};