import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";

export default function EstoppelRowActions({
    estoppelId,
    onDelete,
    onDownload,
}: {
    estoppelId: string;
    onDelete: () => void;
    onDownload: () => void;
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    // close on outside click
    useEffect(() => {
        function onDocMouseDown(e: MouseEvent) {
            if (!open) return;
            const target = e.target as Node;
            if (wrapRef.current && !wrapRef.current.contains(target)) {
                setOpen(false);
            }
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

    return (
        <div ref={wrapRef} className="relative inline-block text-left">
            <button
                type="button"
                className="h-9 w-9 rounded-md hover:bg-gray-100 flex items-center justify-center"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
            >
                ⋮
            </button>

            {open && (
                <div
                    role="menu"
                    aria-label="Row actions"
                    className="absolute right-0 mt-2 w-40 rounded-md border bg-white shadow-md z-50"
                >
                    <MenuItem
                        label="View"
                        onClick={() => {
                            setOpen(false);
                            router.push(`/estoppels/${estoppelId}`);
                        }}
                    />
                    <MenuItem
                        label="Download"
                        onClick={() => {
                            setOpen(false);
                            onDownload();
                        }}
                    />
                    <MenuItem
                        label="Delete"
                        danger
                        onClick={() => {
                            setOpen(false);
                            onDelete();
                        }}
                    />
                </div>
            )}
        </div>
    );
}

function MenuItem({
    label,
    onClick,
    danger,
}: {
    label: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            type="button"
            role="menuitem"
            className={[
                "w-full text-left px-3 py-2 text-sm",
                "hover:bg-gray-50",
                danger ? "text-red-600" : "text-gray-900",
            ].join(" ")}
            onClick={onClick}
        >
            {label}
        </button>
    );
}
