import { COLORS } from "@/constants/homepage";
import React from "react";

interface MetricCardProps {
  color: string;
  label: string;
  value: string;
  lines: string[];
  logoSrc: string;
  logoAlt: string;
}

export function MetricCard({
  color,
  label,
  value,
  lines,
  logoSrc,
  logoAlt,
}: MetricCardProps) {
  return (
    <div
      className="relative rounded-[34px] px-10 pb-10 pt-12 text-white shadow-[0_18px_60px_rgba(0,0,0,0.08)]"
      style={{ backgroundColor: color }}
    >
      <div
        className="inline-flex items-center rounded-full px-4 py-1 text-[12px] font-semibold tracking-[0.18em]"
        style={{ backgroundColor: COLORS.ink }}
      >
        {label}
      </div>

      <div className="mt-12 text-[92px] font-semibold leading-[0.95] tracking-[-0.04em]">
        {value}
      </div>

      <div className="mt-6 space-y-1 text-[16px] leading-6 text-white/95">
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>

      <div className="absolute bottom-10 left-10">
        <img src={logoSrc} alt={logoAlt} className="h-9 w-auto opacity-95" />
      </div>
    </div>
  );
}