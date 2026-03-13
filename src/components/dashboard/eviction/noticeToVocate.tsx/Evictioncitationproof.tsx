import { useEffect } from "react";
import { useField } from "formik";
import { useFileUpload } from "@/hooks/useFileUpload";
import { FILE_RULES } from "@/utils/fileValidation";
import Toast from "@/components/Toast";

const ACCEPTED = ".png,.jpg,.jpeg,.pdf";

export default function EvictionCitationProof() {
    const [, meta, helpers] = useField<File | string | null>("eviction_citation_proof");
    const value = meta.value ?? null;
    const isError = meta.touched && !!meta.error;

    const {
        fileUpload,
        setUploadedFile,
        dragActive,
        fileInputRef,
        pick,
        drag,
        clear,
    } = useFileUpload({
        rule: FILE_RULES.IMAGE_OR_PDF,
        onInvalid: (message) => {
            Toast.fire({
                icon: "error",
                title: message,
            });
            helpers.setTouched(true);
            helpers.setError(message);
            helpers.setValue(null);
        },
    });

    const isExistingUrl = typeof value === "string" && value.trim() !== "";
    const isNewFile = value instanceof File;
    const isPdf = isNewFile
        ? value.type === "application/pdf" || /\.pdf$/i.test(value.name)
        : isExistingUrl && /\.pdf(\?.*)?$/i.test(value);

    useEffect(() => {
        if (value instanceof File) {
            const sizeKB = value.size / 1024;

            setUploadedFile({
                name: value.name,
                size: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(2)} MB` : `${sizeKB.toFixed(2)} KB`,
                type: value.type,
                file: value,
            });
            return;
        }

        if (typeof value === "string" && value.trim()) {
            const fileName = decodeURIComponent(
                value.split("/").pop()?.split("?")[0] || "eviction_citation_proof"
            );

            setUploadedFile({
                name: fileName,
                size: "",
                type: /\.pdf$/i.test(fileName) ? "application/pdf" : "image/*",
                file: undefined as unknown as File,
            });
            return;
        }

        setUploadedFile(null);
    }, [value, setUploadedFile]);

    const handlePickFile = (file?: File) => {
        if (!file) return;

        helpers.setTouched(true);
        helpers.setError(undefined);

        pick(file);
    };

    useEffect(() => {
        if (fileUpload?.file instanceof File) {
            helpers.setValue(fileUpload.file);
            helpers.setError(undefined);
        }
    }, [fileUpload, helpers]);

    const handleRemove = () => {
        clear();
        helpers.setTouched(true);
        helpers.setError(undefined);
        helpers.setValue(null);
    };

    const displayName = isExistingUrl
        ? decodeURIComponent(value.split("/").pop()?.split("?")[0] || "eviction_citation_proof")
        : isNewFile
            ? value.name
            : "";

    const FileIcon = ({ pdf, colorClass }: { pdf: boolean; colorClass: string }) =>
        pdf ? (
            <svg className={`w-5 h-5 shrink-0 ${colorClass}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
            </svg>
        ) : (
            <svg className={`w-5 h-5 shrink-0 ${colorClass}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
            </svg>
        );

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Eviction Citation Proof{" "}
                <span className="text-gray-400 font-normal text-xs">(single file · PNG, JPG, JPEG or PDF)</span>
            </label>

            {isExistingUrl && (
                <div className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                        {isPdf ? (
                            <FileIcon pdf colorClass="text-emerald-600" />
                        ) : (
                            <img
                                src={value}
                                alt="Eviction Citation Proof"
                                className="w-8 h-8 rounded object-cover border border-emerald-200 shrink-0"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = "none";
                                }}
                            />
                        )}

                        <span className="text-sm text-gray-700 truncate">{displayName}</span>
                        <span className="text-xs text-emerald-600 font-medium shrink-0">✓ Uploaded</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-2">
                        <a
                            href={value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                            View
                        </a>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-amber-600 hover:text-amber-800 font-medium"
                        >
                            Replace
                        </button>

                        <button
                            type="button"
                            onClick={handleRemove}
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                            Remove
                        </button>
                    </div>
                </div>
            )}

            {isNewFile && (
                <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                        <FileIcon pdf={isPdf} colorClass={isPdf ? "text-red-500" : "text-blue-500"} />
                        <span className="text-sm text-gray-700 truncate">{value.name}</span>
                        <span className="text-xs text-gray-400 shrink-0">({(value.size / 1024).toFixed(0)} KB)</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                            Replace
                        </button>

                        <button
                            type="button"
                            onClick={handleRemove}
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                            Remove
                        </button>
                    </div>
                </div>
            )}

            {!isExistingUrl && !isNewFile && (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragEnter={drag.onEnter}
                    onDragOver={drag.onOver}
                    onDragLeave={drag.onLeave}
                    onDrop={(e) => {
                        helpers.setTouched(true);
                        drag.onDrop(e);
                    }}
                    className={[
                        "flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-4 py-6 cursor-pointer transition-colors",
                        dragActive ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50",
                        isError ? "border-red-400 bg-red-50" : "",
                    ].join(" ")}
                >
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                    </svg>
                    <p className="text-sm text-blue-600 font-medium">Click to upload or drag &amp; drop</p>
                    <p className="text-xs text-gray-400">PNG, JPG, JPEG or PDF</p>
                </div>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED}
                className="hidden"
                onChange={(e) => handlePickFile(e.target.files?.[0])}
            />

            {isError && <p className="mt-1 text-xs text-red-600">{meta.error as string}</p>}
        </div>
    );
}
