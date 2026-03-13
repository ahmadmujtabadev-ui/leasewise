import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FileData } from "@/types/loi";
import { validateFile, type FileRule } from "@/utils/fileValidation";
import Toast from "@/components/Toast";

type UseFileUploadOptions = {
  rule: FileRule;
  onInvalid?: (message: string) => void;
  initialFile?: FileData | null;
};

function formatFileSize(bytes: number) {
  const sizeKB = bytes / 1024;
  return sizeKB > 1024
    ? `${(sizeKB / 1024).toFixed(2)} MB`
    : `${sizeKB.toFixed(2)} KB`;
}

export function useFileUpload({
  rule,
  onInvalid,
  initialFile = null,
}: UseFileUploadOptions) {
  const [fileUpload, setUploadedFile] = useState<FileData | null>(initialFile);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUploadedFile(initialFile);
  }, [initialFile]);

  const clear = useCallback(() => {
    setUploadedFile(null);
    setUploading(false);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const pick = useCallback(
    (file?: File) => {
      if (!file) return;

      const res = validateFile(file, rule);

      if (!res.ok) {
        if (onInvalid) onInvalid(res.message);
        else Toast.fire({ icon: "error", title: res.message });

        clear();
        return;
      }

      setUploadedFile({
        name: file.name,
        size: formatFileSize(file.size),
        type: file.type,
        file,
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [rule, onInvalid, clear]
  );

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

      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) pick(droppedFile);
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
    clear,
  };
}
