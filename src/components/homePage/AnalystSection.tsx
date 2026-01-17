import React from "react";
import { ASSETS } from "@/constants/homepage";
import { AnalystCard } from "./AnalystCard";

export function AnalystSection() {
  const [activeIndex, setActiveIndex] = React.useState<number>(0);

  const cards = [
    {
      photoSrc: ASSETS.gartnerPhoto,
      logoSrc: ASSETS.gartnerLogo,
      logoAlt: "Balanced",
      title: "Landlord and Tenant Balanced",
      description:
        "Fair leases named a Leader in the 2025 Gartner Magic Quadrant™ for Contract Lifecycle Management™.",
      showButton: true,
    },
    {
      photoSrc: ASSETS.forresterPhoto,
      logoSrc: ASSETS.forresterLogo,
      logoAlt: "Disclaimer",
      title: "Not a Law Firm",
      description:
        "Fair leases has been positioned in the Leaders category in The Forrester Wave™: Contract Lifecycle Management Platforms, Q1 2025.",
      showButton: true,
    },
    {
      photoSrc: ASSETS.hackettPhoto,
      logoSrc: ASSETS.hackettLogo,
      logoAlt: "Practical",
      title: "Practical, not Academic",
      description: "Fair leases has been positioned in the Leaders category in The Forrester Wave™: Contract Lifecycle Management Platforms, Q1 2025.",
      showButton: true,
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#F6F5F2] py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(900px_260px_at_50%_0%,rgba(255,255,255,0.9),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-140px] mx-auto h-[340px] w-[85%] rounded-full bg-black/10 blur-[70px] opacity-[0.10]"
      />

      <div className="relative mx-auto max-w-[1240px] px-6">
        {/* <h2 className="text-center text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] text-[#1C232B] sm:text-[66px]">
          Proven, vetted <span className="font-serif italic">industry leader</span>
        </h2> */}
        <h2 className="text-center text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] text-[#1C232B] sm:text-[66px]">
          Built by real estate lawyers, designed for <span className="font-serif italic text-[#2d8eef]">Real People</span>
        </h2>

        {/* <p className="mx-auto mt-4 max-w-[820px] text-center text-[14px] leading-6 text-[#4A5059]">
          Fair leases is proud to be recognized by industry analysts for intelligent contract management that drives results
          across the enterprise.
        </p> */}
        <p className="mx-auto mt-4 max-w-[820px] text-center text-[14px] leading-6 text-[#4A5059]">
          Expertise you can trust, simplified for everyone.
        </p>

        <div
          className="relative mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3"
          onMouseLeave={() => setActiveIndex(0)}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -bottom-14 mx-auto hidden h-44 w-[92%] rounded-full bg-black/10 blur-3xl opacity-[0.14] lg:block"
          />

          {cards.map((card, idx) => (
            <AnalystCard
              key={card.logoAlt}
              {...card}
              isActive={activeIndex === idx}
              isDimmed={activeIndex !== idx}
              onEnter={() => setActiveIndex(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
