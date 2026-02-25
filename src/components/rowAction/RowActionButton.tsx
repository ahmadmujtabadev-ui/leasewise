"use client";

import * as React from "react";
import { MoreVertical } from "lucide-react";

type Props = {
  rowId: string;
  isMenuOpen: boolean;
  onToggleMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

export function RowActionButton({ rowId, isMenuOpen, onToggleMenu }: Props) {
  return (
    <button
      type="button"
      className="h-9 w-9 inline-flex items-center justify-center rounded-md hover:bg-slate-50"
      aria-haspopup="menu"
      aria-expanded={isMenuOpen}
      aria-controls={`row-actions-${rowId}`}
      onClick={onToggleMenu}
    >
      <MoreVertical className="w-4 h-4 text-slate-600" />
    </button>
  );
}