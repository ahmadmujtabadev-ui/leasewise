import React, { useRef } from "react";
import Image from "next/image";
import { FileData, SetFieldValue } from "@/types/loi";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";
import Toast from "../Toast";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";

interface FileUploadProps {
  uploadedFile: FileData | null;
  setUploadedFile: (file: FileData | null) => void;
  setFieldValue: SetFieldValue;
  isLOISelected?: boolean;
  rule?: typeof FILE_RULES.PDF_ONLY | typeof FILE_RULES.PDF_DOCX;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  setUploadedFile,
  setFieldValue,
  isLOISelected,
  rule = FILE_RULES.PDF_DOCX,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (file?: File): void => {
    if (!file) return;

    const res = validateFile(file, rule);
    if (!res.ok) {
      Toast.fire(res.message);
      setUploadedFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const sizeKB = file.size / 1024;
    const fileData: FileData = {
      name: file.name,
      size: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(2)} MB` : `${sizeKB.toFixed(2)} KB`,
      type: file.type,
      file,
    };

    setUploadedFile(fileData);
    setFieldValue("document", file);

    if (inputRef.current) inputRef.current.value = "";
  };

  const { dragActive, dragProps } = useDragAndDrop({
    disabled: isLOISelected,
    onPick: (file) => handleFileUpload(file),
  });

  const openFilePicker = () => {
    if (isLOISelected) return;
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.click();
  };

  const accept = rule.exts.map((e) => `.${e}`).join(",");

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const file = e.target.files?.[0];
          handleFileUpload(file);
          e.currentTarget.value = "";
        }}
        className="hidden"
      />

      <div
        onClick={openFilePicker}
        {...dragProps}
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
            openFilePicker();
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
            <span className="font-semibold">Supported formats:</span>{" "}
            {rule.label ?? "PDF / DOCX"}
          </p>
          <p>
            <span className="font-semibold">Maximum file size:</span> 30MB
          </p>
        </div>
      </div>
    </div>
  );
};
