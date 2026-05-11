import type React from "react";
import { useCallback, useState } from "react";

type UseDragAndDropOptions = {
  disabled?: boolean;
  onPick: (file: File) => void;     // what to do when a file is dropped
  multiple?: boolean;              // if you want later
};

export function useDragAndDrop({ disabled, onPick, multiple }: UseDragAndDropOptions) {
  const [dragActive, setDragActive] = useState(false);

  const onEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragActive(true);
  }, [disabled]);

  const onOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragActive(true);
  }, [disabled]);

  const onLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragActive(false);
  }, [disabled]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;

    const files = Array.from(e.dataTransfer.files ?? []);
    if (!files.length) return;

    if (multiple) {
      onPick(files[0]);
      return;
    }

    onPick(files[0]);
  }, [disabled, multiple, onPick]);

  return {
    dragActive,
    dragProps: {
      onDragEnter: onEnter,
      onDragOver: onOver,
      onDragLeave: onLeave,
      onDrop,
    } satisfies React.HTMLAttributes<HTMLElement>,
  };
}
