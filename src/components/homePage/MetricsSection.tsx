import React, { useEffect, useRef, useState } from "react";
import { Bolt, BookOpenText, Scale, PiggyBank } from "lucide-react";

const COLORS = {
  primary: "#2d8eef"
};

type Metric = {
  key: string;
  label: string;
  title: string;
  description: string;
  icon: React.ElementType;
};

function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2, ...options }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [options]);

  return { ref, inView };
}

function MetricCard({
  metric,
  index,
  visible,
  accent,
}: {
  metric: Metric;
  index: number;
  visible: boolean;
  accent: string;
}) {
  const Icon = metric.icon;

  return (
    <div
      className={`
        group relative h-full min-h-[260px] overflow-hidden
        rounded-[24px] bg-white border border-black/10
        px-7 pb-7 pt-7 sm:px-8 sm:pb-8 sm:pt-8
        shadow-[0_16px_40px_rgba(0,0,0,0.06)]
        transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(0,0,0,0.10)]
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
      `}
      style={{ transitionDelay: `${index * 90}ms` }}
    >
      {/* left accent bar */}
      <div
        className="absolute left-0 top-0 h-full w-[6px]"
        style={{ backgroundColor: accent }}
      />

      {/* subtle blue glow */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div
          className="absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-[60px]"
          style={{ backgroundColor: `${accent}22` }}
        />
      </div>

      {/* top pill */}
      <div className="relative inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.16em] ring-1 ring-black/10">
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-full"
          style={{ backgroundColor: `${accent}14` }}
        >
          <Icon className="h-4 w-4" style={{ color: accent }} />
        </span>
        <span className="text-[#1C232B]">{metric.label.toUpperCase()}</span>
      </div>

      {/* title */}
      <div className="relative mt-6 text-[20px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#1C232B] sm:text-[22px]">
        {metric.title}
      </div>

      {/* description */}
      <div className="relative mt-3 text-[14px] leading-6 text-[#4A5059] sm:text-[15px]">
        {metric.description}
      </div>

      {/* divider */}
      <div className="relative mt-7 h-[1px] w-full bg-black/10" />

      <div className="relative mt-4 text-[12px] text-[#4A5059]">
        Learn more in the workflow videos above.
      </div>
    </div>
  );
}

export function MetricsSection() {
  const accent = COLORS.primary;

  const metrics: Metric[] = [
    {
      key: "speed",
      label: "Speed",
      title: "Seconds, not days",
      description: "Review leases in a fraction of the time it takes to read manually.",
      icon: Bolt,
    },
    {
      key: "clarity",
      label: "Clarity",
      title: "Plain-English explanations",
      description: "Understand what each clause actually means and why it matters.",
      icon: BookOpenText,
    },
    {
      key: "balance",
      label: "Balance",
      title: "Landlord vs. Tenant fairness insights",
      description: "See how lease terms shift risk and leverage between parties.",
      icon: Scale,
    },
    {
      key: "cost",
      label: "Cost Control",
      title: "Reduce unnecessary legal spending",
      description: "Identify issues early before paying for full legal review.",
      icon: PiggyBank,
    },
  ];

  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-24">
      <div ref={ref}>
        <h2
          className={`
            text-center text-[40px] font-semibold leading-[1.0] tracking-[-0.04em] sm:text-[58px] lg:text-[72px]
            transition-all duration-700
            ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
          `}
        >
          Review leases in seconds{" "}
          <span className="font-serif italic" style={{ color: accent }}>
            not days
          </span>
        </h2>

        <p
          className={`
            mx-auto mt-4 max-w-[900px] text-center text-[14px] leading-6 text-[#4A5059] sm:text-[16px]
            transition-all duration-700 delay-100
            ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}
          `}
        >
          Built to help Landlords and Tenants understand risk, meaning, and leverage—fast.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m, i) => (
            <MetricCard
              key={m.key}
              metric={m}
              index={i}
              visible={inView}
              accent={accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}