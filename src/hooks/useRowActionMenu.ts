"use client";

import * as React from "react";

export type RowMenuState = {
  id: string | null;
  x: number;
  y: number;
  anchorRight: number;
};

export function useRowActionMenu() {
  const [menuState, setMenuState] = React.useState<RowMenuState>({
    id: null,
    x: 0,
    y: 0,
    anchorRight: 0,
  });

  const closeMenu = React.useCallback(() => {
    setMenuState({ id: null, x: 0, y: 0, anchorRight: 0 });
  }, []);

  const toggleMenu = React.useCallback((rowId: string, e: React.MouseEvent<HTMLElement>) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();

    setMenuState((cur) =>
      cur.id === rowId
        ? { id: null, x: 0, y: 0, anchorRight: 0 }
        : { id: rowId, x: r.left, y: r.bottom, anchorRight: r.right }
    );
  }, []);

  return { menuState, toggleMenu, closeMenu };
}