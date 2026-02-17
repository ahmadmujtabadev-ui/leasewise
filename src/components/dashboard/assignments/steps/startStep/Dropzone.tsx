import React, { useRef } from "react";
import Toast from "@/components/Toast";
import { validateFile, FILE_RULES } from "@/utils/fileValidation";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";

type DropzoneProps = {
  title: string;
  subtitle?: string;
  helper?: string;
  rule?: typeof FILE_RULES.PDF_ONLY | typeof FILE_RULES.PDF_DOCX;
  multiple?: boolean;
  disabled?: boolean;
  fileName?: string;
  onFiles: (files: File[]) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
};

export const Dropzone: React.FC<DropzoneProps> = ({
  title,
  subtitle = "Drag and drop your documents",
  helper = "or click to browse and select files",
  rule = FILE_RULES.PDF_DOCX,
  multiple = false,
  disabled = false,
  fileName,
  onFiles,
  inputRef,
}) => {
  const localInputRef = useRef<HTMLInputElement | null>(null);
  const ref = inputRef ?? localInputRef;

  const accept = rule.exts.map((e) => `.${e}`).join(",");

  const resetInputValue = () => {
    if (ref.current) ref.current.value = "";
  };

  const handlePickedFiles = (files: File[]) => {
    if (disabled) return;
    if (!files.length) return;

    const picked = multiple ? files : [files[0]];

    for (const f of picked) {
      const res = validateFile(f, rule);
      if (!res.ok) {
        Toast.fire({ icon: "error", title: res.message });
        resetInputValue();
        return;
      }
    }

    onFiles(picked);
    resetInputValue();
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    handlePickedFiles(Array.from(fileList));
  };

  const openPicker = () => {
    if (disabled) return;
    ref.current?.click();
  };

  const { dragActive: isDragging, dragProps } = useDragAndDrop({
    disabled,
    onPick: (file) => handlePickedFiles([file]),
  });

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 16V4m0 0 4 4M12 4 8 8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {title}
      </div>

      <div
        className={[
          "mt-3 rounded-lg border-2 border-dashed p-6 transition select-none",
          disabled ? "bg-gray-50 opacity-60 cursor-not-allowed" : "bg-white cursor-pointer",
          isDragging ? "border-blue-400 bg-blue-50/40" : "border-gray-200",
        ].join(" ")}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        {...dragProps}
      >
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-blue-600">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4m0 0 4 4M12 4 8 8"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="text-[14px] font-medium text-gray-900">{subtitle}</div>
          <div className="mt-1 text-[12px] text-gray-500">{helper}</div>
          <p className="mt-1 text-[12px] text-gray-500">Only PDF and Docx / Max Size 30MB</p>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openPicker();
            }}
            disabled={disabled}
            className={[
              "mt-4 inline-flex h-9 items-center justify-center rounded-md px-4 text-[13px] font-medium",
              disabled
                ? "cursor-not-allowed border border-gray-200 bg-gray-100 text-gray-400"
                : "border border-[#2D8EEF] bg-[#2D8EEF] text-white hover:bg-[#257FE0] hover:border-[#257FE0] shadow-sm hover:shadow-md transition-all duration-200",
            ].join(" ")}
          >
            Choose Files
          </button>

          {!!fileName && (
            <div className="mt-3 text-[12px] text-gray-600">
              Selected: <span className="font-medium">{fileName}</span>
            </div>
          )}

          <input
            ref={ref}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            className="hidden"
            onClick={(e) => {
              (e.currentTarget as HTMLInputElement).value = "";
            }}
            onChange={(e) => handleFiles(e.currentTarget.files)}
          />
        </div>
      </div>
    </div>
  );
};
