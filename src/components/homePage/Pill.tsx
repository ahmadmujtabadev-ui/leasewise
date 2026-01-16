import React from "react";

interface PillProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function Pill({ children, active, onClick }: PillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "h-10 rounded-full px-5 text-[13px] font-medium transition-colors",
        "border",
        active
          ? "border-transparent bg-[#1C212B] text-white"
          : "border-[#E0DED8] bg-white text-[#1C212B] hover:bg-[#F7F6F3]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}