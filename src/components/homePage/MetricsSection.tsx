import React from "react";
import { ASSETS, COLORS } from "@/constants/homepage";

type MetricCardProps = {
  color: string;
  label: string;
  value: string;
  lines: string[];
  logoSrc: string;
  logoAlt: string;
};

function MetricCard({
  color,
  label,
  value,
  lines,
  logoSrc,
  logoAlt,
}: MetricCardProps) {
  return (
    <div
      className="
        h-full min-h-[320px]
        rounded-[34px]
        px-8 pb-8 pt-10 sm:px-10 sm:pb-10 sm:pt-12
        text-white
        shadow-[0_18px_60px_rgba(0,0,0,0.08)]
        flex flex-col
      "
      style={{ backgroundColor: color }}
    >
      <div
        className="inline-flex w-fit items-center rounded-full px-4 py-1 text-[11px] sm:text-[12px] font-semibold tracking-[0.18em]"
        style={{ backgroundColor: COLORS.ink }}
      >
        {label}
      </div>

      <div className="mt-10 sm:mt-12 text-[68px] sm:text-[84px] xl:text-[92px] font-semibold leading-[0.95] tracking-[-0.04em] whitespace-nowrap">
        {value}
      </div>

      <div className="mt-5 sm:mt-6 space-y-1 text-[14px] sm:text-[16px] leading-6 text-white/95 text-pretty">
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>

      <div className="mt-auto pt-8">
        <img
          src={logoSrc}
          alt={logoAlt}
          className="h-7 sm:h-8 xl:h-9 w-auto max-w-[180px] opacity-95"
        />
      </div>
    </div>
  );
}

export function MetricsSection() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-24">
      <h2 className="text-center text-[40px] font-semibold leading-[1.0] tracking-[-0.04em] sm:text-[58px] lg:text-[72px]">
        Faster deals, fewer surprises, and{" "}
        <span className="font-serif italic">measurable value</span>
      </h2>

      {/* 1 col -> 2 col -> 4 col (only on xl so cards don't get squeezed on lg) */}
      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          color={COLORS.green}
          label="ACCELERATION"
          value="75%"
          lines={["reduction in contracting", "time"]}
          logoSrc={ASSETS.hormelLogo}
          logoAlt="Hormel"
        />
        <MetricCard
          color={COLORS.purple}
          label="ADOPTION"
          value="99%"
          lines={["adoption rate within the", "first 71 days"]}
          logoSrc={ASSETS.calmLogo}
          logoAlt="Calm"
        />
        <MetricCard
          color={COLORS.orange}
          label="OPTIMIZATION"
          value="70%"
          lines={["reduction in contracting", "costs"]}
          logoSrc={ASSETS.bitmovinLogo}
          logoAlt="Bitmovin"
        />
        <MetricCard
          color={COLORS.blue}
          label="EFFICIENCY"
          value="1k+"
          lines={["contract templates", "consolidated in 3 months"]}
          logoSrc={ASSETS.orangetheoryLogo}
          logoAlt="Orangetheory Fitness"
        />
      </div>

      <div className="mt-20 flex flex-wrap items-center justify-center gap-16 sm:gap-20">
        <img src={ASSETS.badge3D} alt="Badge" className="h-18 w-auto sm:h-20" />
        <img src={ASSETS.badge3A} alt="Badge" className="h-18 w-auto sm:h-20" />
        <img src={ASSETS.badge3B} alt="Badge" className="h-18 w-auto sm:h-20" />
        <img src={ASSETS.badge3C} alt="Badge" className="h-18 w-auto sm:h-20" />
        <img
          src={ASSETS.badgePeerInsights}
          alt="Gartner Peer Insights Customers' Choice 2023"
          className="h-12 w-auto sm:h-16"
        />
      </div>
    </section>
  );
}
