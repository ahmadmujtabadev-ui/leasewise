import type * as React from "react";

export type RowActionVariant = "default" | "danger";

export type RowActionIcon =
  | React.ComponentType<{ className?: string }>
  | string; 

export type MenuAction = {
  label: string;
  icon?: RowActionIcon;
  onClick: () => void | Promise<void>;
  show?: boolean;
  disabled?: boolean;
  variant?: RowActionVariant;
};