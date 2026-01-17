import { Eye, MoreHorizontal } from "lucide-react";
import React from "react";

export function KebabMenu({
  onView,
  disabled,
}: {
  onView: () => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!open) return;
      const t = e.target as Node | null;
      if (btnRef.current && !btnRef.current.contains(t)) {
        const panel = document.getElementById("actions-popover");
        if (panel && !panel.contains(t)) setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div className="relative inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((s) => !s)}
        className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-600"
        disabled={disabled}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open && (
        <div
          id="actions-popover"
          role="menu"
          className="absolute right-0 mt-0 w-36 origin-top-right rounded-md border border-gray-200 bg-white shadow-lg focus:outline-none z-20"
        >
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onView();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-800 hover:bg-gray-50"
          >
            <Eye className="h-4 w-4 text-gray-600" />
            View
          </button>
        </div>
      )}
    </div>
  );
}