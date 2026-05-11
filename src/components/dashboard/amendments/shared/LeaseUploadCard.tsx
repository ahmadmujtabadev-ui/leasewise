import React, { useRef } from "react";
import { Upload } from "lucide-react";
import Toast from "@/components/Toast";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";

export function LeaseUploadCard({
  disabled,
  onUpload,
}: {
  disabled: boolean;
  onUpload: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const handlePick = (file?: File | null) => {
    if (!file) return;

    const res = validateFile(file, FILE_RULES.PDF_DOCX); // ✅ pdf + docx + size
    if (!res.ok) {
      Toast.fire({ icon: "error", title: res.message });
      resetInput();
      onUpload(null);
      return;
    }

    onUpload(file);
    resetInput();
  };

  const { dragActive, dragProps } = useDragAndDrop({
    disabled,
    onPick: (file) => handlePick(file), // ✅ validates on drop
  });

  const accept = FILE_RULES.PDF_DOCX.exts.map((e) => `.${e}`).join(",");

  return (
    <div
      {...dragProps}
      className={`border-2 border-dashed rounded-lg text-center transition ${
        disabled
          ? "border-gray-200 bg-gray-50 cursor-not-allowed"
          : dragActive
          ? "border-blue-500 bg-blue-50 cursor-pointer"
          : "border-gray-300 hover:border-blue-500 cursor-pointer"
      }`}
      onClick={() => {
        if (disabled) return;
        resetInput();
        inputRef.current?.click();
      }}
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          resetInput();
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept} // ✅ ".pdf,.docx"
        disabled={disabled}
        className="hidden"
        id="lease-file-upload"
        onClick={(e) => {
          // ✅ ensure re-selecting same file triggers onChange
          (e.currentTarget as HTMLInputElement).value = "";
        }}
        onChange={(e) => handlePick(e.currentTarget.files?.[0] ?? null)}
      />

      <div
        className={`block py-8 ${
          disabled ? "text-gray-400" : "text-gray-600 hover:text-blue-600"
        }`}
      >
        <Upload className="w-8 h-8 mx-auto mb-2" />

        <span className="block text-sm">
          {disabled ? "Clear selection above to upload" : "Upload Lease Document"}
        </span>
        <p className="mt-1 text-[12px] text-gray-500">Only PDF and Docx / Max Size 30MB</p>
      </div>
    </div>
  );
}
