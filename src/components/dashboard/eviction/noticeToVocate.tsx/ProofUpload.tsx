import { useRef, useState } from "react";
import { useField } from "formik";

export default function ProofUpload({ accept }: { accept: string }) {
  const [field, meta, helpers] = useField<File | null>("proof_of_service");
  const proof = field.value;

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  const onPick = (file: File | null) => {
    if (!file) return;
    helpers.setValue(file);
    helpers.setTouched(true);
    resetInput();
  };

  const isError = meta.touched && !!meta.error;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Upload Proof of Service <span className="text-red-500">*</span>
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          onPick(e.dataTransfer.files?.[0] ?? null);
        }}
        className={[
          "relative border-2 border-dashed rounded-lg p-6 transition-colors",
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
        />

        {!proof ? (
          <label htmlFor="proof-of-service" className="flex flex-col items-center cursor-pointer">
            <p className="text-sm text-gray-600 mb-1">
              <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">PDF / DOC / DOCX / JPG / PNG</p>
          </label>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">{proof.name}</p>
              <p className="text-xs text-gray-500">{(proof.size / 1024).toFixed(2)} KB</p>
            </div>
            <button type="button" onClick={() => helpers.setValue(null)} className="text-red-600 hover:text-red-800">
              Remove
            </button>
          </div>
        )}
      </div>

      {isError ? <div className="mt-1 text-xs text-red-600">{meta.error}</div> : null}
    </div>
  );
}
