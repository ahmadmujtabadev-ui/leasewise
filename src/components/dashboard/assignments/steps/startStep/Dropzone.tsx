import React, { useRef, useState } from "react";

type DropzoneProps = {
  title: string;
  subtitle?: string;
  helper?: string;
  accept?: string;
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
  accept,
  multiple,
  disabled,
  onFiles,
  inputRef,
}) => {
  const localInputRef = useRef<HTMLInputElement>(null);
  const ref = inputRef || localInputRef;
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = () => {
    if (disabled) return;
    ref.current?.click();
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    const files = Array.from(fileList);
    if (!files.length) return;
    onFiles(files);
  };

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
          "mt-3 rounded-lg border-2 border-dashed p-6 transition",
          disabled ? "bg-gray-50 opacity-60" : "bg-white",
          isDragging ? "border-blue-400 bg-blue-50/40" : "border-gray-200",
        ].join(" ")}
        onClick={openPicker}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          if (disabled) return;
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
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

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openPicker();
            }}
            disabled={disabled}
            className={[
              "mt-4 inline-flex h-9 items-center justify-center rounded-md border px-4 text-[13px] font-medium",
              disabled
                ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50",
            ].join(" ")}
          >
            Choose Files
          </button>
{/* 
          {!!fileName && (
            <div className="mt-3 text-[12px] text-gray-600">
              Selected: <span className="font-medium">{fileName}</span>
            </div>
          )} */}

          <input
            ref={ref}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={(e) => handleFiles(e.currentTarget.files)}
          />
        </div>
      </div>
    </div>
  );
};