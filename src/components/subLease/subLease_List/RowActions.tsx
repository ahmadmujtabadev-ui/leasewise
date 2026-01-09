"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreVertical, Eye, Pencil, Trash2 } from "lucide-react";
import type { SubLeaseEntity } from "@/types/subLease";

export default function RowActions({
  row,
  onView,
  onEdit,
  onDelete,
  isOpen,
  setOpenId,
}: {
  row: SubLeaseEntity;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  isOpen: boolean;
  setOpenId: (id: string | null) => void;
}) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const computePos = () => {
    const btn = btnRef.current;
    if (!btn) return;

    const r = btn.getBoundingClientRect();
    const gap = 8;
    const menuW = 160; // w-40 = 10rem = 160px

    // right-edge anchored (because of translateX(-100%))
    const left = Math.min(window.innerWidth - 8, Math.max(8 + menuW, r.right));
    const top = Math.min(window.innerHeight - 8, r.bottom + gap);

    setPos({ top, left });
  };

  useEffect(() => {
    if (!isOpen) return;

    computePos();
    const onScrollOrResize = () => computePos();

    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handler = (e: MouseEvent) => {
      const t = e.target as Node;
      const btn = btnRef.current;
      const menu = menuRef.current;

      if (btn?.contains(t)) return;
      if (menu?.contains(t)) return;

      setOpenId(null);
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, setOpenId]);

  return (
    <div className="relative inline-flex justify-end">
      <button
        ref={btnRef}
        type="button"
        className="rounded-lg p-2 hover:bg-slate-50"
        onClick={() => setOpenId(isOpen ? null : row.id)}
        title="Actions"
      >
        <MoreVertical size={18} className="text-slate-500" />
      </button>

      {isOpen && pos && typeof document !== "undefined"
        ? createPortal(
            <>
              <div className="fixed inset-0 z-[9998]" onClick={() => setOpenId(null)} />

              <div
                ref={menuRef}
                className="fixed z-[9999] w-40 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
                style={{
                  top: pos.top,
                  left: pos.left,
                  transform: "translateX(-100%)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onView();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={16} /> View
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onEdit();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Pencil size={16} /> Edit
                </button>

                <div className="h-px bg-slate-200" />

                <button
                  type="button"
                  onClick={() => {
                    setOpenId(null);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </>,
            document.body,
          )
        : null}
    </div>
  );
}
