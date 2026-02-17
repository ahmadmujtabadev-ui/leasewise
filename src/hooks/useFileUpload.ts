import type React from "react";
import { useRef, useState } from "react";
import { FileData } from "@/types/loi";
import { validateFile, type FileRule } from "@/utils/fileValidation";
import Toast from "@/components/Toast";

type UseFileUploadOptions = {
  rule: FileRule;
  onInvalid?: (message: string) => void; // override toast if needed
};

export function useFileUpload({ rule, onInvalid }: UseFileUploadOptions) {
  const [fileUpload, setUploadedFile] = useState<FileData | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pick = (file?: File) => {
    if (!file) return;

    const res = validateFile(file, rule);
    if (!res.ok) {
      if (onInvalid) onInvalid(res.message);
      else Toast.fire({ icon: "error", title: res.message });

      setUploadedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    const sizeKB = file.size / 1024;
    setUploadedFile({
      name: file.name,
      size: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(2)} MB` : `${sizeKB.toFixed(2)} KB`,
      type: file.type,
      file,
    });
  };

  const drag = {
    onEnter: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(true);
    },
    onOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(true);
    },
    onLeave: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const f = e.dataTransfer.files?.[0];
      if (f) pick(f);
    },
  };

  return {
    fileUpload,
    setUploadedFile,
    dragActive,
    uploading,
    setUploading,
    progress,
    setProgress,
    fileInputRef,
    pick,
    drag,
  };
}
