// components/shared/RowActionMenu.tsx
import React, { useEffect, useMemo, useRef } from "react";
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

type RowActionMenuProps = {
  open: boolean;
  x: number;
  y: number;
  onClose: () => void;
  actions: MenuAction[];
  width?: number; // default 176
};

export const RowActionMenu: React.FC<RowActionMenuProps> = ({
  open,
  x,
  y,
  onClose,
  actions,
  width = 176,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", onClose, { passive: true });
    window.addEventListener("resize", onClose);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [open, onClose]);

  const visibleActions = useMemo(
    () => actions.filter((a) => a.show !== false),
    [actions]
  );

  if (!open || !mounted || visibleActions.length === 0) return null;

  // Keep inside viewport
  const left = Math.min(Math.max(8, x - 8), window.innerWidth - width - 8);
  const approxHeight = 28 + visibleActions.length * 36; // header + rows
  const top = Math.min(y + 8, window.innerHeight - approxHeight - 8);

  const content = (
    <div
      ref={menuRef}
      style={{ position: "fixed", top, left, zIndex: 9999, width }}
      className="rounded-[6px] border border-slate-200 bg-white
                 shadow-[0_6px_18px_rgba(15,23,42,0.08)] antialiased overflow-hidden"
      role="menu"
      aria-label="Actions"
    >
      <div className="px-[10px] py-[6px] text-[11px] font-semibold text-slate-500">
        Actions
      </div>

      {visibleActions.map((action, idx) => {
        const isLast = idx === visibleActions.length - 1;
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

  return createPortal(content, document.body);
};

type RowActionButtonProps = {
  isMenuOpen: boolean;
  onToggleMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

export const RowActionButton: React.FC<RowActionButtonProps> = ({
  isMenuOpen,
  onToggleMenu,
}) => {
  return (
    <button
      type="button"
      className="h-9 w-9 inline-flex items-center justify-center rounded-md
                 border-slate-200 hover:bg-slate-50 transition-colors"
      aria-haspopup="menu"
      aria-expanded={isMenuOpen}
      onClick={onToggleMenu}
      aria-label="Open actions menu"
    >
      <MoreVertical className="w-4 h-4 text-slate-600" />
    </button>
  );
};

export const useRowActionMenu = () => {
  const [menuState, setMenuState] = React.useState<{
    id: string | null;
    x: number;
    y: number;
  }>({ id: null, x: 0, y: 0 });

  const closeMenu = React.useCallback(() => {
    setMenuState({ id: null, x: 0, y: 0 });
  }, []);

  const toggleMenu = React.useCallback(
    (id: string, e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      setMenuState((cur) =>
        cur.id === id ? { id: null, x: 0, y: 0 } : { id, x: rect.left, y: rect.bottom }
      );
    },
    []
  );

  return { menuState, toggleMenu, closeMenu };
};
