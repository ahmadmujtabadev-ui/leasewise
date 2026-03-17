"use client";

import type { MenuAction, RowActionIcon } from "@/types/row_actions";
import * as React from "react";
import { createPortal } from "react-dom";

function IconRenderer({ icon, className }: { icon?: RowActionIcon; className?: string }) {
  if (!icon) return null;
  if (typeof icon === "function") {
    const Cmp = icon;
    return <Cmp className={className} />;
  }
  return <img src={icon} alt="" className={className} />;
}

type Props = {
  open: boolean;
  x: number;
  y: number;
  anchorRight?: number;
  onClose: () => void;
  actions: MenuAction[];
  id?: string;
};

const MARGIN = 8;
const GAP = 8;

export function RowActionMenu({ open, x, y, anchorRight, onClose, actions, id }: Props) {
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState({ top: 0, left: 0 });
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  React.useLayoutEffect(() => {
    if (!open) return;
    const el = menuRef.current;
    if (!el) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const menuW = el.offsetWidth || 176;
    const menuH = el.offsetHeight || 140;

    // ✅ align to RIGHT edge of kebab button
    let left = typeof anchorRight === "number" ? anchorRight - menuW : x;

    // below by default
    let top = y + GAP;

    // clamp X
    if (left + menuW + MARGIN > vw) left = vw - menuW - MARGIN;
    if (left < MARGIN) left = MARGIN;

    // flip Y if overflow
    if (top + menuH + MARGIN > vh) top = y - menuH - GAP;
    if (top < MARGIN) top = MARGIN;

    setPos({ top, left });
  }, [open, x, y, anchorRight]);

  React.useEffect(() => {
    if (!open) return;

    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && onClose();

    window.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onEsc);
    window.addEventListener("scroll", onClose, { passive: true });
    window.addEventListener("resize", onClose);

    return () => {
      window.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onEsc);
      window.removeEventListener("scroll", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [open, onClose]);

  if (!open) return null;

  const visible = actions.filter((a) => a.show !== false);

  const menu = (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      aria-label="Row actions"
      style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 9999 }}
      className="w-[176px] rounded-[8px] border border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.12)] overflow-hidden"
    >
      <div className="px-3 py-2 text-[11px] font-semibold text-slate-500 bg-slate-50 border-b border-slate-100">
        Actions
      </div>

      {visible.map((a, idx) => {
        const danger = a.variant === "danger";
        const itemClass = danger ? "text-rose-600 hover:bg-rose-50" : "text-slate-800 hover:bg-slate-50";

        return (
          <React.Fragment key={`${a.label}-${idx}`}>
            <button
              type="button"
              role="menuitem"
              disabled={a.disabled}
              className={[
                "flex w-full items-center gap-2 px-3 py-2 text-[13px] leading-[18px] text-left",
                itemClass,
                a.disabled ? "opacity-50 cursor-not-allowed" : "",
              ].join(" ")}
              onClick={async () => {
                if (a.disabled) return;
                await a.onClick();
                onClose();
              }}
            >
              <IconRenderer icon={a.icon} className="w-4 h-4" />
              <span className="truncate">{a.label}</span>
            </button>

            {idx !== visible.length - 1 && <div className="mx-2 h-px bg-slate-100" />}
          </React.Fragment>
        );
      })}
    </div>
  );

  // ✅ portal avoids “table container / overflow / stacking context” issues
  return mounted ? createPortal(menu, document.body) : menu;
}