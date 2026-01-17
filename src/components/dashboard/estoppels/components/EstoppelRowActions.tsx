import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { Eye, Download, PenLine, Trash2, MoreVertical } from "lucide-react";

type Props = {
  estoppelId: string;
  onDelete: () => void;
  onDownload: () => void;

  // optional (only show if you pass it)
  onSendForSign?: () => void;
};

export default function EstoppelRowActions({
  estoppelId,
  onDelete,
  onDownload,
  onSendForSign,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // close on outside click + esc
  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!open) return;
      const target = e.target as Node;
      if (wrapRef.current && !wrapRef.current.contains(target)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const items = useMemo(
    () => [
      {
        key: "view",
        label: "View",
        icon: Eye,
        onClick: () => router.push(`/estoppels/${estoppelId}`),
        tone: "normal" as const,
      },
      {
        key: "download",
        label: "Download",
        icon: Download,
        onClick: onDownload,
        tone: "normal" as const,
      },
      ...(onSendForSign
        ? [
            {
              key: "send",
              label: "Send for Sign",
              icon: PenLine,
              onClick: onSendForSign,
              tone: "normal" as const,
            },
          ]
        : []),
      {
        key: "delete",
        label: "Delete",
        icon: Trash2,
        onClick: onDelete,
        tone: "danger" as const,
      },
    ],
    [router, estoppelId, onDownload, onDelete, onSendForSign],
  );

  return (
    <div ref={wrapRef} className="relative inline-flex justify-end">
      {/* Trigger */}
      <button
        type="button"
        className={[
          "inline-flex h-9 w-9 items-center justify-center rounded-md",
          "border border-transparent",
          "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          "focus:outline-none focus:ring-2 focus:ring-blue-500/30",
        ].join(" ")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <MoreVertical size={18} />
      </button>

      {/* Backdrop (makes it feel like a proper popup) */}
      {open && (
        <button
          type="button"
          aria-label="Close actions"
          className="fixed inset-0 z-40 cursor-default bg-black/30"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Menu */}
      {open && (
        <div
          role="menu"
          aria-label="Row actions"
          className={[
            "absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden",
            "rounded-xl border border-slate-200 bg-white shadow-xl",
          ].join(" ")}
        >
          <div className="divide-y divide-slate-200/70">
            {items.map((it) => (
              <ActionRow
                key={it.key}
                label={it.label}
                Icon={it.icon}
                danger={it.tone === "danger"}
                onClick={() => {
                  setOpen(false);
                  it.onClick();
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ActionRow({
  label,
  Icon,
  onClick,
  danger,
}: {
  label: string;
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={[
        "flex w-full items-center gap-3 px-4 py-3 text-left",
        "text-base",
        "hover:bg-slate-50",
        "focus:outline-none focus:bg-slate-50",
        danger ? "text-red-600" : "text-slate-900",
      ].join(" ")}
    >
      <Icon size={20} className={danger ? "text-red-600" : "text-slate-900"} />
      <span className="font-medium">{label}</span>
    </button>
  );
}
