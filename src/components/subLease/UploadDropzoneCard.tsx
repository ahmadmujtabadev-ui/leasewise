/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { Upload, X } from "lucide-react";

type Props = {
  title: string;

  value: File | null;
  onChange: (file: File | null) => void;

  accept?: string; // e.g. ".pdf,application/pdf"
  disabled?: boolean;

  // UI text
  subtitle?: string; // "Drag and drop your lease documents"
  helper?: string; // "or click to browse and select files"
  buttonLabel?: string; // "Choose Files"

  error?: string | null;

  // Optional validation hook (return string to block + show error)
  validateFile?: (file: File) => string | null;

  className?: string;
};

const PRIMARY = "#2D8EEF";

export default function UploadDropzoneCard({
  title,
  value,
  onChange,
  accept = ".pdf,application/pdf",
  disabled = false,
  subtitle = "Drag and drop your lease documents",
  helper = "or click to browse and select files",
  buttonLabel = "Choose Files",
  error,
  validateFile,
  className,
}: Props) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const pick = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const applyFile = (file: File | null) => {
    if (!file) return onChange(null);

    const maybeErr = validateFile?.(file);
    if (maybeErr) {
      // block invalid file
      onChange(null);
      return;
    }
    onChange(file);
  };

  const onInputChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = ""; // allow selecting same file again
    applyFile(f);
  };

  const onDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const f = e.dataTransfer.files?.[0] ?? null;
    applyFile(f);
  };

  const stopDefaults: React.DragEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const remove = () => {
    if (disabled) return;
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={["w-full rounded-xl border border-slate-200 bg-white p-4", className ?? ""].join(" ")}>
      <div className="flex items-center gap-2">
        <Upload className="h-4 w-4 text-slate-600" />
        <div className="text-sm font-semibold text-slate-900">{title}</div>
      </div>

      <div
        className={[
          "mt-3 rounded-xl border border-dashed p-6",
          isDragging ? "border-slate-400 bg-slate-50" : "border-slate-200 bg-white",
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer",
        ].join(" ")}
        role="button"
        tabIndex={0}
        onClick={pick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") pick();
        }}
        onDragEnter={(e) => {
          stopDefaults(e);
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          stopDefaults(e);
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          stopDefaults(e);
          setIsDragging(false);
        }}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={accept}
          disabled={disabled}
          onChange={onInputChange}
        />

        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100">
            <Upload className="h-5 w-5 text-slate-600" />
          </div>

          <div className="mt-3 text-sm font-semibold text-slate-900">{subtitle}</div>
          <div className="mt-1 text-xs text-slate-500">{helper}</div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              pick();
            }}
            disabled={disabled}
            className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ backgroundColor: PRIMARY }}
          >
            {buttonLabel}
          </button>

          {value?.name ? (
            <div className="mt-4 flex w-full max-w-[720px] items-center justify-center gap-2 text-xs text-slate-600">
              <span className="truncate">
                <span className="text-slate-500">Selected:</span> {value.name}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  remove();
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                title="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}

          {error ? (
            <div className="mt-3 w-full max-w-[720px] rounded-lg border border-rose-200 bg-rose-50 p-2 text-left text-xs font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          {/* Validation note if you want (optional) */}
          {/* <div className="mt-2 text-xs text-slate-500">PDF only.</div> */}
        </div>
      </div>
    </div>
  );
}
