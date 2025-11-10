import React, { useRef, useState } from "react";
import Image from "next/image";
import { FileData, SetFieldValue } from "@/types/loi";

interface FileUploadProps {
  uploadedFile: FileData | null;
  setUploadedFile: (file: FileData | null) => void;
  setFieldValue: SetFieldValue;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  setUploadedFile,
  setFieldValue,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (file: File): void => {
    if (!file) return;

    const fileData: FileData = {
      name: file.name,
      size: (file.size / 1024).toFixed(2) + " KB",
      type: file.type,
      file,
    };

    setUploadedFile(fileData);
    setFieldValue("document", file);
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50">
            <Image
              alt="upload"
              src="/mini.png"
              height={20}
              width={20}
              className="flex-shrink-0"
            />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
              Document Upload
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Drag and drop your lease / LOI documents and let the AI analyze
              them automatically.
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-red-500">*</span>
      </div>

      {/* Hidden input */}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
        className="hidden"
      />

      {/* Dropzone */}
      <div
        onClick={openFilePicker}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`mt-1 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center text-sm transition-all sm:px-10 sm:py-12 ${
          dragActive
            ? "border-blue-500 bg-blue-50"
            : "border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-slate-50"
        }`}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
          <Image alt="upload" src="/file.png" height={60} width={60} />
        </div>

        <p className="mb-1 text-sm font-medium text-slate-900 sm:text-base">
          Drag and drop your lease documents here
        </p>
        <p className="mb-4 text-xs text-slate-500 sm:text-sm">
          or click the button below to browse and select files
        </p>

        <button
          type="button"
          onClick={openFilePicker}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        >
          Choose Files
        </button>

        <div className="mt-4 space-y-1 text-xs text-slate-500 sm:text-sm">
          <p>
            <span className="font-semibold">Supported formats:</span> PDF, DOCX
          </p>
          <p>
            <span className="font-semibold">Maximum file size:</span> 10MB
          </p>
        </div>
      </div>
    </div>
  );
};
