/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useRef, useState } from "react";
import { useField } from "formik";

export type ProofUploadProps = {
 
  accept: string;

  value: File | null;

  onChange: (file: File | null) => void;

  onRemove: () => void;

  maxSize?: number;

  helperText?: string;

  disabled?: boolean;

 
  error?: string;

  onValidationError?: (msg?: string) => void;
};

export default function ProofUpload({
  accept,
  maxSize = 25 * 1024 * 1024,
  helperText = "PDF",
  disabled = false,
}: ProofUploadProps) {
  const [field, meta, helpers] = useField<File | null>("proof_of_service");
  const proof = field.value;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isError = meta.touched && !!meta.error;

  const acceptTokens = useMemo(() => {
    return accept
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }, [accept]);

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const setError = (msg?: string) => {
    helpers.setError(msg as any);
    helpers.setTouched(true, false);
  };

  const isFileAccepted = (file: File) => {
    if (!acceptTokens.length) return true;

    // if accept includes wildcards like image/*
    if (acceptTokens.some((t) => t.endsWith("/*"))) {
      const wildcards = acceptTokens.filter((t) => t.endsWith("/*"));
      const ok = wildcards.some((w) => file.type.startsWith(w.replace("/*", "/")));
      if (ok) return true;
    }

    // direct MIME types like application/pdf
    if (acceptTokens.includes(file.type)) return true;

    // extensions like .pdf
    const lowerName = file.name.toLowerCase();
    const extOk = acceptTokens
      .filter((t) => t.startsWith("."))
      .some((ext) => lowerName.endsWith(ext.toLowerCase()));

    return extOk;
  };

  const onPick = (file: File | null) => {
    if (disabled) return;
    if (!file) return;

    // validate size
    if (maxSize && file.size > maxSize) {
      helpers.setValue(null);
      setError(`File size exceeds ${(maxSize / (1024 * 1024)).toFixed(0)}MB.`);
      resetInput();
      return;
    }

    // validate type
    if (!isFileAccepted(file)) {
      helpers.setValue(null);
      setError("Invalid file type. Please upload an allowed file.");
      resetInput();
      return;
    }

    // success
    helpers.setValue(file);
    helpers.setTouched(true, false);
    helpers.setError(undefined as any); // ✅ clear old error immediately
    resetInput();
  };

  const onRemove = () => {
    if (disabled) return;
    helpers.setValue(null);
    helpers.setTouched(true, false);
    helpers.setError(undefined as any);
    resetInput();
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Upload Proof of Service <span className="text-red-500">*</span>
      </label>

      <div
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (disabled) return;
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          if (disabled) return;
          e.preventDefault();
          setIsDragging(false);
          onPick(e.dataTransfer.files?.[0] ?? null);
        }}
        className={[
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
          disabled ? "opacity-60 cursor-not-allowed" : "",
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50",
          isError ? "border-red-300" : "",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          id="proof-of-service"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
          className="hidden"
          accept={accept}
          onClick={resetInput}
          disabled={disabled}
        />

        {!proof ? (
          <label
            htmlFor={disabled ? undefined : "proof-of-service"}
            className={[
              "flex flex-col items-center",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            ].join(" ")}
          >
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">{helperText}</p>
            {maxSize ? (
              <p className="text-[11px] text-gray-400 mt-1">
                Max {(maxSize / (1024 * 1024)).toFixed(0)}MB
              </p>
            ) : null}
          </label>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">{proof.name}</p>
              <p className="text-xs text-gray-500">{(proof.size / 1024).toFixed(2)} KB</p>
            </div>
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="text-red-600 hover:text-red-800 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {isError ? <div className="mt-1 text-xs text-red-600">{meta.error}</div> : null}
    </div>
  );
}
