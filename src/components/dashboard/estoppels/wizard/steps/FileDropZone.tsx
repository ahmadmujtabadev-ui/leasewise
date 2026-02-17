// src/components/dashboard/estoppels/wizard/steps/FileDropZone.tsx
import React, { useMemo, useRef } from "react";
import { FileText, Upload, X } from "lucide-react";
import Toast from "@/components/Toast";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";

type FileRule = typeof FILE_RULES.PDF_ONLY | typeof FILE_RULES.PDF_DOCX;

type Props = {
  id: string;
  label: string;

  // ✅ Prefer rule over raw accept (keeps validation + accept in sync)
  rule?: FileRule;

  // Optional: keep for legacy/custom use-cases
  accept?: string;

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
  rule,
  accept,
  disabled = false,
  file,
  onFile,
  onRemove,
  hint,
  iconVariant = "upload",
  activeClassName = "border-blue-500 bg-blue-50",
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const computedAccept = useMemo(() => {
    if (accept) return accept;
    if (rule) return rule.exts.map((e) => `.${e}`).join(",");
    return ".pdf"; // safe default
  }, [accept, rule]);

  const pickFile = (f?: File | null) => {
    if (!f || disabled) return;

    if (rule) {
      const res = validateFile(f, rule);
      if (!res.ok) {
        Toast.fire({ icon: "error", title: res.message });
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
    }

    onFile(f);
    if (inputRef.current) inputRef.current.value = "";
  };

  const { dragActive, dragProps } = useDragAndDrop({
    disabled,
    onPick: (f) => pickFile(f), // ✅ validates on drop
  });

  const borderCls = dragActive ? activeClassName : "border-gray-300";
  const clickableCls = disabled
    ? "opacity-50 cursor-not-allowed"
    : "cursor-pointer hover:border-gray-400";

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 mb-1.5 block">{label}</label>

      <div
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${borderCls} ${clickableCls}`}
        {...dragProps} // ✅ global drag/drop handlers
        onClick={() => {
          if (disabled) return;
          if (inputRef.current) inputRef.current.value = "";
          inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-disabled={disabled}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (inputRef.current) inputRef.current.value = "";
            inputRef.current?.click();
          }
        }}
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

        <input
          ref={inputRef}
          id={id}
          type="file"
          className="hidden"
          accept={computedAccept}
          disabled={disabled}
          onClick={(e) => {
            // allow selecting same file again
            (e.currentTarget as HTMLInputElement).value = "";
          }}
          onChange={(e) => pickFile(e.currentTarget.files?.[0] ?? null)}
        />
      </div>
    </div>
  );
}
