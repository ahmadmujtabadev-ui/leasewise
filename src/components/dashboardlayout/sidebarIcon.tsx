/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";

const REACT_FORWARD_REF = Symbol.for("react.forward_ref");
const REACT_MEMO = Symbol.for("react.memo");

function isReactComponentType(x: unknown): x is React.ElementType {
  if (!x) return false;
  if (typeof x === "function") return true;
  if (typeof x === "object" && (x as any).$$typeof) {
    const t = (x as any).$$typeof;
    return t === REACT_FORWARD_REF || t === REACT_MEMO;
  }
  return false;
}

export function SidebarIcon({
  icon,
  active,
  size = 24,
  className,
}: {
  icon: unknown;
  active: boolean;
  size?: number;
  className?: string;
}) {
  if (isReactComponentType(icon)) {
    const Comp = icon as React.ElementType;
    return (
      <span className={className ?? "shrink-0"} style={{ width: size, height: size }}>
        <Comp aria-hidden="true" className={`w-full h-full overflow-visible ${active ? "text-white" : "text-[#6B7280]"}`} />
      </span>
    );
  }

  let src: string | null = null;

  if (typeof icon === "string") src = icon;
  else if (icon && typeof icon === "object") {
    const anyIcon = icon as any;
    if (typeof anyIcon?.default === "string") src = anyIcon.default;
    if (!src && typeof anyIcon?.src === "string") src = anyIcon.src;
    if (!src && typeof anyIcon?.default?.src === "string") src = anyIcon.default.src;
  }

  if (src) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={className ?? "h-6 w-6 shrink-0"}
        style={{ filter: active ? "brightness(0) invert(1)" : "none" }}
        draggable={false}
      />
    );
  }

  return <span className={className ?? "h-6 w-6 shrink-0"} aria-hidden="true" />;
}
