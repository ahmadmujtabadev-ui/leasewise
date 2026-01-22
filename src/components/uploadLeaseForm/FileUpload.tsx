import React, { useRef, useState } from "react";
import Image from "next/image";
import { FileData, SetFieldValue } from "@/types/loi";

interface FileUploadProps {
  uploadedFile: FileData | null;
  setUploadedFile: (file: FileData | null) => void;
  setFieldValue: SetFieldValue;
  isLOISelected?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  setUploadedFile,
  setFieldValue,
  isLOISelected,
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

    // ✅ keep your type (2 args)
    setFieldValue("document", file);

    // ✅ IMPORTANT: reset input so selecting same file triggers onChange
    if (inputRef.current) inputRef.current.value = "";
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
    // ✅ IMPORTANT: reset BEFORE click too (some browsers)
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.click();
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onClick={() => {
          // ✅ ensures same-file selection fires change
          if (inputRef.current) inputRef.current.value = "";
        }}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
        className="hidden"
      />

      <div
        onClick={openFilePicker}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`mt-1 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center text-sm transition-all sm:px-10 sm:py-12 ${dragActive
            ? "border-blue-500 bg-blue-50"
            : "border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-slate-50"
          }`}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
          <Image alt="upload" src="/file.png" height={60} width={60} />
        </div>

        <p className="mb-1 text-sm font-medium text-slate-900 sm:text-base">
          Drag and drop your LOI documents here
        </p>
        <p className="mb-4 text-xs text-slate-500 sm:text-sm">
          or click the button below to browse and select files
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isLOISelected) openFilePicker();
          }}
          disabled={isLOISelected}
          className={[
            "rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm",
            "focus:outline-none focus:ring-2 focus:ring-[#2D8EEF] focus:ring-offset-1",
            "transition-all duration-200",
            isLOISelected
              ? "bg-[#2D8EEF] opacity-50 cursor-not-allowed hover:bg-[#2D8EEF]"
              : "bg-[#2D8EEF] hover:bg-[#257FE0]",
          ].join(" ")}
        >
          Choose Files
        </button>


        <div className="mt-4 space-y-1 text-xs text-slate-500 sm:text-sm">
          <p>
            <span className="font-semibold">Supported formats:</span> PDF, DOCX
          </p>
          <p>
            <span className="font-semibold">Maximum file size:</span> 30MB
          </p>
        </div>
      </div>
    </div>
  );
};
