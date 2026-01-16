/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { Upload, X } from "lucide-react";

type Props = {
  label: string;
  value: File | null;
  onPickFile: () => void; // opens file picker
  onDropFile: (file: File) => void; // receives valid PDF file
  onRemove: () => void;
  error?: string | null;
  disabled?: boolean;
  hint?: string;
};

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

export default function PdfDropField({
  label,
  value,
  onPickFile,
  onDropFile,
  onRemove,
  error,
  disabled,
  hint,
}: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string>("");

  const finalError = error || localError;

  const dropLabel = useMemo(() => {
    if (disabled) return "Disabled";
    return value ? "PDF selected" : "Drag & drop a PDF here, or click to upload";
  }, [disabled, value]);

  const handleDragOver: React.DragEventHandler<HTMLDivElement> = (e) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();

    // Indicate copy action
    e.dataTransfer.dropEffect = "copy";
    setIsDragging(true);
  };

  const handleDragLeave: React.DragEventHandler<HTMLDivElement> = (e) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop: React.DragEventHandler<HTMLDivElement> = (e) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);
    setLocalError("");

    const file = e.dataTransfer.files?.[0] ?? null;
    if (!file) return;

    if (!isPdf(file)) {
      setLocalError("Only PDF files are allowed.");
      return;
    }

    onDropFile(file);
  };

  const handleClick = () => {
    if (disabled) return;
    setLocalError("");
    onPickFile();
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div>
      <div className="text-xs font-medium text-slate-600">{label}</div>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled ? "true" : "false"}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          " w-full rounded-lg border bg-white px-3 py-2 transition",
          "outline-none focus:ring-2 focus:ring-blue-500/30",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          isDragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50",
        ].join(" ")}
      >
        {!value ? (
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-700">
            <Upload size={16} />
            <span className="text-center text-xs" >{dropLabel}</span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 break-all text-xs text-slate-700">{value.name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLocalError("");
                onRemove();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
            >
              <X size={14} /> Remove
            </button>
          </div>
        )}
      </div>

      {hint ? <div className="mt-1 text-xs text-slate-500">{hint}</div> : null}
      {finalError ? <div className="mt-2 text-xs font-semibold text-red-600">{finalError}</div> : null}
    </div>
  );
}
