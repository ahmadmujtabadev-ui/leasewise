/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAppDispatch } from "@/hooks/hooks";
import { uploadSupportingDocumentsAsync } from "@/services/evicton/asyncthunk";
import React, { useRef, useState, useCallback, useEffect } from "react";
import Toast from "@/components/Toast";
import { FILE_RULES, validateFile } from "@/utils/fileValidation";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SavedDocument {
  key: string;
  file_uploaded_links: string[];
  file_count: number;
  created_at: string;
}

interface DocumentGroup {
  id: string;
  label: string;
  files: File[];
  isEditing: boolean;
}

interface SupportingDocumentsUploadProps {
  evictionId: string;
  existingDocuments?: Record<string, SavedDocument> | null;
  onSuccess?: (documents: Record<string, any>) => void;
  onError?: (error: string) => void;
}

const ACCEPTED = ".png,.jpg,.jpeg,.pdf";
const uid = () => Math.random().toString(36).slice(2, 8);
const labelToKey = (label: string) =>
  label.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
const filenameFromUrl = (url: string) =>
  decodeURIComponent(url.split("/").pop()?.split("?")[0] ?? url);

const SUPPORTING_FILE_RULE = {
  ...FILE_RULES.IMAGE_OR_PDF,
  exts: ["png", "jpg", "jpeg", "pdf"],
  mimes: ["image/png", "image/jpeg", "application/pdf"],
  label: "PNG / JPG / JPEG / PDF",
};

const isPdfFile = (fileNameOrUrl: string) => /\.pdf($|\?)/i.test(fileNameOrUrl);

// ─── Saved URL Row (read-only, from API) ─────────────────────────────────────

function SavedFileRow({ url }: { url: string }) {
  const name = filenameFromUrl(url);
  const isPdf = isPdfFile(name);
  const ext = isPdf ? "PDF" : name.split(".").pop()?.toUpperCase() ?? "FILE";

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 rounded-md border px-3 py-2 group transition-colors bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
    >
      <div
        className={[
          "w-7 h-7 rounded border flex items-center justify-center shrink-0",
          isPdf ? "bg-red-50 border-red-200" : "bg-emerald-100 border-emerald-200",
        ].join(" ")}
      >
        <span
          className={[
            "text-[9px] font-bold tracking-tight",
            isPdf ? "text-red-600" : "text-emerald-700",
          ].join(" ")}
        >
          {ext}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-700 truncate">{name}</p>
        <p className="text-[10px] text-emerald-600">Uploaded · click to view</p>
      </div>

      <svg
        className="w-3.5 h-3.5 text-emerald-400 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
        />
      </svg>
    </a>
  );
}

// ─── New File Row (local File object, removable) ──────────────────────────────

function NewFileRow({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isPdf = file.type === "application/pdf" || isPdfFile(file.name);
  const ext = isPdf ? "PDF" : file.name.split(".").pop()?.toUpperCase() ?? "FILE";
  const size =
    file.size < 1024 * 1024
      ? `${(file.size / 1024).toFixed(0)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <div className="flex items-center gap-2 rounded-md bg-white border border-gray-200 px-3 py-2 group">
      <div
        className={[
          "w-7 h-7 rounded border flex items-center justify-center shrink-0",
          isPdf ? "bg-red-50 border-red-200" : "bg-blue-50 border-blue-100",
        ].join(" ")}
      >
        <span
          className={[
            "text-[9px] font-bold tracking-tight",
            isPdf ? "text-red-600" : "text-blue-600",
          ].join(" ")}
        >
          {ext}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-700 truncate">{file.name}</p>
        <p className="text-[10px] text-gray-400">{size}</p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Drop Zone ────────────────────────────────────────────────────────────────

function DropZone({
  onFiles,
  onInvalid,
}: {
  onFiles: (files: File[]) => void;
  onInvalid?: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handle = (list: FileList | null) => {
    if (!list) return;

    const files = Array.from(list);
    const validFiles: File[] = [];
    const invalidMessages: string[] = [];

    for (const file of files) {
      const result = validateFile(file, SUPPORTING_FILE_RULE);

      if (result.ok) {
        validFiles.push(file);
      } else {
        invalidMessages.push(`${file.name}: ${result.message}`);
      }
    }

    if (invalidMessages.length > 0) {
      const joined = invalidMessages.join("\n");

      Toast.fire({
        icon: "error",
        title: invalidMessages[0],
      });

      onInvalid?.(joined);
    }

    if (validFiles.length > 0) {
      onFiles(validFiles);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      className={[
        "flex flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed px-4 py-3 text-center cursor-pointer transition-all",
        dragging
          ? "border-blue-400 bg-blue-50"
          : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50",
      ].join(" ")}
    >
      <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 12l-4-4m0 0l-4 4m4-4v12"
        />
      </svg>

      <p className="text-xs text-gray-500">
        <span className="font-medium text-blue-600">Click to upload</span> or drag & drop
      </p>

      <p className="text-[10px] text-gray-400">PNG, JPG, JPEG, PDF</p>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple
        className="sr-only"
        onChange={(e) => {
          handle(e.target.files);
          (e.target as HTMLInputElement).value = "";
        }}
      />
    </div>
  );
}

// ─── Saved Group Card (read-only, from existing data) ─────────────────────────

function SavedGroupCard({ doc }: { doc: SavedDocument }) {
  const [expanded, setExpanded] = useState(true);
  const date = new Date(doc.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="rounded-lg border border-emerald-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border-b border-emerald-200">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 text-emerald-400 hover:text-emerald-600 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform duration-150 ${expanded ? "rotate-90" : "rotate-0"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <p className="flex-1 text-sm font-medium text-gray-800 truncate capitalize">
          {doc.key.replace(/_/g, " ")}
        </p>

        <span className="shrink-0 rounded-full bg-emerald-100 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          {doc.file_count} {doc.file_count === 1 ? "file" : "files"}
        </span>

        <span className="shrink-0 text-[10px] text-gray-400">{date}</span>

        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Saved
        </span>
      </div>

      {expanded && (
        <div className="px-4 py-3 space-y-1.5">
          {doc.file_uploaded_links.map((url, i) => (
            <SavedFileRow key={i} url={url} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── New Group Card (editable, for new uploads) ───────────────────────────────

function NewGroupCard({
  group,
  onLabelChange,
  onLabelCommit,
  onAddFiles,
  onRemoveFile,
  onDelete,
  onInvalid,
}: {
  group: DocumentGroup;
  onLabelChange: (val: string) => void;
  onLabelCommit: () => void;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (idx: number) => void;
  onDelete: () => void;
  onInvalid?: (message: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg
            className={`w-4 h-4 transition-transform duration-150 ${expanded ? "rotate-90" : "rotate-0"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {group.isEditing ? (
          <input
            autoFocus
            value={group.label}
            onChange={(e) => onLabelChange(e.target.value)}
            onBlur={onLabelCommit}
            onKeyDown={(e) => e.key === "Enter" && onLabelCommit()}
            placeholder="Enter label name…"
            className="flex-1 bg-transparent border-0 border-b border-blue-400 outline-none text-sm font-medium text-gray-800 placeholder-gray-400 pb-0.5"
          />
        ) : (
          <button
            type="button"
            onClick={() => onLabelChange(group.label)}
            title="Click to rename"
            className="flex-1 text-left text-sm font-medium text-gray-800 hover:text-blue-600 transition-colors truncate"
          >
            {group.label || <span className="text-gray-400 italic">Untitled group</span>}
          </button>
        )}

        {group.files.length > 0 && (
          <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
            {group.files.length} {group.files.length === 1 ? "file" : "files"}
          </span>
        )}

        <button
          type="button"
          onClick={onDelete}
          className="shrink-0 ml-1 text-gray-300 hover:text-red-500 transition-colors"
          title="Remove group"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>

      {expanded && (
        <div className="px-4 py-3 space-y-2">
          {group.files.length > 0 && (
            <div className="space-y-1.5">
              {group.files.map((f, i) => (
                <NewFileRow key={`${f.name}-${i}`} file={f} onRemove={() => onRemoveFile(i)} />
              ))}
            </div>
          )}

          <DropZone onFiles={onAddFiles} onInvalid={onInvalid} />
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SupportingDocumentsUpload({
  evictionId,
  existingDocuments,
  onSuccess,
  onError,
}: SupportingDocumentsUploadProps) {
  const dispatch = useAppDispatch();
  const [groups, setGroups] = useState<DocumentGroup[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    message: string;
    details?: string[];
  } | null>(null);

  const savedDocs: SavedDocument[] = existingDocuments ? Object.values(existingDocuments) : [];

  useEffect(() => {
    setResult(null);
  }, [existingDocuments]);

  const addGroup = () => {
    setGroups((prev) => [...prev, { id: uid(), label: "", files: [], isEditing: true }]);
    setResult(null);
  };

  const updateLabel = (id: string, val: string) => {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, label: val, isEditing: true } : g)));
  };

  const commitLabel = (id: string) => {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, isEditing: false } : g)));
  };

  const addFiles = useCallback((id: string, incoming: File[]) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              files: [...g.files, ...incoming],
            }
          : g
      )
    );
    setResult(null);
  }, []);

  const removeFile = (id: string, idx: number) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, files: g.files.filter((_, i) => i !== idx) } : g))
    );
  };

  const deleteGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
  };

  const totalNewFiles = groups.reduce((s, g) => s + g.files.length, 0);

  const handleUpload = async () => {
    if (!groups.length) {
      setResult({ type: "error", message: "Add at least one document group before uploading." });
      return;
    }

    if (totalNewFiles === 0) {
      setResult({ type: "error", message: "Please attach at least one file." });
      return;
    }

    setUploading(true);
    setResult(null);

    const SINGLE_KEYS = new Set(["eviction_citation_proof"]);
    const keyMap: Record<string, File[]> = {};

    groups.forEach((g) => {
      if (!g.files.length) return;
      const key = labelToKey(g.label) || g.id;
      if (!keyMap[key]) keyMap[key] = [];
      keyMap[key].push(...g.files);
    });

    try {
      const payload: any = { eviction_id: evictionId };

      Object.entries(keyMap).forEach(([key, files]) => {
        payload[key] = SINGLE_KEYS.has(key) ? files[0] : files;
      });

      const action = await dispatch(uploadSupportingDocumentsAsync(payload));

      if (uploadSupportingDocumentsAsync.fulfilled.match(action)) {
        const { documents, errors } = action.payload;
        onSuccess?.(documents);

        const created = Object.keys(documents);

        setResult({
          type: "success",
          message: `Uploaded successfully to ${created.length} group${created.length !== 1 ? "s" : ""}.`,
          details: errors.length ? errors : undefined,
        });

        setGroups([]);
      } else {
        const msg = typeof action.payload === "string" ? action.payload : "Upload failed.";
        setResult({ type: "error", message: msg });
        onError?.(msg);
      }
    } catch (e: any) {
      const msg = e?.message ?? "Unexpected error.";
      setResult({ type: "error", message: msg });
      onError?.(msg);
    } finally {
      setUploading(false);
    }
  };

  const hasSaved = savedDocs.length > 0;
  const hasNewGroups = groups.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-800">Additional Supporting Evidence</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {hasSaved
              ? `${savedDocs.length} saved group${savedDocs.length !== 1 ? "s" : ""} · add more below`
              : "Create labeled groups and upload files under each one"}
          </p>
        </div>

        <button
          type="button"
          onClick={addGroup}
          className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 hover:border-blue-400 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Field
        </button>
      </div>

      {hasSaved && (
        <div className="space-y-2">
          {savedDocs.map((doc) => (
            <SavedGroupCard key={doc.key} doc={doc} />
          ))}
        </div>
      )}

      {hasSaved && hasNewGroups && (
        <div className="flex items-center gap-2 py-1">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">New uploads</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
      )}

      {!hasSaved && !hasNewGroups && (
        <div
          className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-200 py-8 text-center cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all"
          role="button"
          tabIndex={0}
          onClick={addGroup}
          onKeyDown={(e) => e.key === "Enter" && addGroup()}
        >
          <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600">No document groups yet</p>
            <p className="text-xs text-gray-400 mt-0.5">Click Add Field or here to create one</p>
          </div>
        </div>
      )}

      {hasNewGroups && (
        <div className="space-y-2">
          {groups.map((g) => (
            <NewGroupCard
              key={g.id}
              group={g}
              onLabelChange={(val) => updateLabel(g.id, val)}
              onLabelCommit={() => commitLabel(g.id)}
              onAddFiles={(files) => addFiles(g.id, files)}
              onRemoveFile={(idx) => removeFile(g.id, idx)}
              onDelete={() => deleteGroup(g.id)}
              onInvalid={(message) => {
                setResult({
                  type: "error",
                  message: "Some files were skipped.",
                  details: message.split("\n"),
                });
              }}
            />
          ))}
        </div>
      )}

      {result && (
        <div
          className={[
            "rounded-md px-4 py-3 text-sm",
            result.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-700",
          ].join(" ")}
        >
          <p className="font-medium">{result.message}</p>
          {result.details?.map((d, i) => (
            <p key={i} className="mt-0.5 text-xs opacity-75">
              {d}
            </p>
          ))}
        </div>
      )}

      {hasNewGroups && (
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-gray-400">
            {totalNewFiles === 0
              ? "No files attached"
              : `${totalNewFiles} new file${totalNewFiles !== 1 ? "s" : ""} ready to upload`}
          </p>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading || totalNewFiles === 0}
            className={[
              "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white transition-colors",
              uploading || totalNewFiles === 0
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800",
            ].join(" ")}
          >
            {uploading ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Uploading…
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 16.5V19a2 2 0 002 2h14a2 2 0 002-2v-2.5M16 12l-4-4m0 0l-4 4m4-4v12"
                  />
                </svg>
                Upload Documents
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}