"use client";

import React from "react";
import { createPortal } from "react-dom";
import { MoreVertical } from "lucide-react";

export type MenuAction = {
    label: string;
    icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
    onClick: () => void;
    variant?: "default" | "danger";
    show?: boolean;
    disabled?: boolean;
};

export const useRowActionMenu = () => {
    const [menuState, setMenuState] = React.useState<{ id: string | null; x: number; y: number }>({
        id: null,
        x: 0,
        y: 0,
    });

    const closeMenu = React.useCallback(() => {
        setMenuState({ id: null, x: 0, y: 0 });
    }, []);

    const toggleMenu = React.useCallback((id: string, e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        setMenuState((cur) => (cur.id === id ? { id: null, x: 0, y: 0 } : { id, x: rect.left, y: rect.bottom }));
    }, []);

    return { menuState, toggleMenu, closeMenu };
};

export const RowActionButton: React.FC<{
    isMenuOpen: boolean;
    rowId?: string; // ✅ add this
    onToggleMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
}> = ({ isMenuOpen, onToggleMenu }) => (
    <button
        type="button"
        className="h-9 w-9 inline-flex items-center justify-center rounded-md border-slate-200 hover:bg-slate-50 transition-colors"
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
        onClick={onToggleMenu}
    >
        <MoreVertical className="w-4 h-4 text-slate-600" />
    </button>
);

export const RowActionMenu: React.FC<{
    open: boolean;
    x: number;
    y: number;
    onClose: () => void;
    actions: MenuAction[];
    width?: number;
}> = ({ open, x, y, onClose, actions, width = 176 }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => setMounted(true), []);

    React.useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            const el = ref.current;
            if (!el) return;

            // ✅ super robust "inside" check
            const path = (e.composedPath?.() ?? []) as EventTarget[];
            const clickedInside = path.includes(el);

            if (!clickedInside) onClose();
        };

        const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();

        window.addEventListener("pointerdown", onPointerDown, true);
        window.addEventListener("keydown", onEsc);

        return () => {
            window.removeEventListener("pointerdown", onPointerDown, true);
            window.removeEventListener("keydown", onEsc);
        };
    }, [open, onClose]);

    const visible = actions.filter((a) => a.show !== false);
    if (!open || !mounted || visible.length === 0) return null;

    const left = Math.min(Math.max(8, x - 8), window.innerWidth - width - 8);
    const approxHeight = 28 + visible.length * 34;
    const top = Math.min(y + 8, window.innerHeight - approxHeight - 8);

    const menu = (
        <div
            ref={ref}
            style={{ position: "fixed", top, left, zIndex: 9999, width }}
            className="rounded-[6px] border border-slate-200 bg-white shadow-[0_6px_18px_rgba(15,23,42,0.08)] antialiased overflow-hidden"
            role="menu"
            aria-label="Actions"
        >
            <div className="px-[10px] py-[6px] text-[11px] font-semibold text-slate-500">Actions</div>

            {visible.map((action, idx) => {
                const isLast = idx === visible.length - 1;
                const isDanger = action.variant === "danger";

                const Icon = action.icon;
                const iconNode = React.isValidElement(Icon)
                    ? Icon
                    : typeof Icon === "function"
                        ? <Icon className="w-[14px] h-[14px]" />
                        : null;

                return (
                    <React.Fragment key={`${action.label}-${idx}`}>
                        <button
                            type="button"
                            role="menuitem"
                            disabled={action.disabled}
                            className={[
                                "flex w-full items-center gap-[10px] px-[10px] py-[6px] text-[13px] leading-[18px]",
                                isDanger ? "text-rose-600 hover:bg-rose-50" : "text-slate-800 hover:bg-slate-50",
                                action.disabled ? "opacity-50 cursor-not-allowed hover:bg-transparent" : "",
                            ].join(" ")}
                            onClick={() => {
                                if (action.disabled) return;
                                action.onClick();
                                onClose();
                            }}
                        >
                            {iconNode}
                            {action.label}
                        </button>

                        {!isLast && <div className="mx-[6px] h-px bg-slate-100" />}
                    </React.Fragment>
                );
            })}
        </div>
    );

    return createPortal(menu, document.body);
};
