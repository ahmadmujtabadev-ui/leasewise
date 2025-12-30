"use client";

import React, { useEffect, useState } from "react";
import { ChevronRight, Play } from "lucide-react";

type Testimonial = {
  id: number;
  company: string;
  logo: string;
  quote: string;
  video?: boolean;

  // fallback background (solid/gradient)
  fallbackBg: string;

  // active expanded background asset
  activeBgImage?: string;

  // text color
  textColor: string;

  // special for GONG
  hasGraphic?: boolean;
};

const COLORS = {
  bg: "#F5F3EF",
  ink: "#1a1a1a",
};

const testimonials: Testimonial[] = [
  {
    id: 1,
    company: "Benjamin Moore",
    logo: "△",
    quote:
      "Ironclad takes what was a highly manual, inefficient process and makes it easy and enjoyable to collaborate on contracts across our departments.",
    video: true,
    fallbackBg: "#2D2D2D",
    activeBgImage:
      "https://ironcladapp.com/wp-content/uploads/2025/10/BM-Thumb-1024x588.jpg",
    textColor: "#ffffff",
  },
  {
    id: 2,
    company: "GONG",
    logo: "⚡",
    quote:
      "Our whole team has found the interface to be really user friendly with Ironclad. I feel like I could add anyone to the system, non-lawyer or lawyer, and they could figure out how to use it and how to find things.",
    fallbackBg: "linear-gradient(135deg, #2D1B4E 0%, #5B3A8F 100%)",
    // using the URL you provided (even if it has no extension, it will render if server serves it)
    activeBgImage:
      "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-VIDEO-GONG@2x-1024",
    textColor: "#ffffff",
    hasGraphic: true,
  },
  {
    id: 3,
    company: "Calm",
    logo: "Calm",
    quote:
      "The content team has been blown away by the speed with which we’re able to get contracts done using Ironclad. It’s been a game changer for us.",
    video: true,
    fallbackBg: "#E8E8E8",
    activeBgImage:
      "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-VIDEO-CALM@2x-1024x588.webp",
    textColor: "#ffffff",
  },
];

function useCanHover() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHover(mql.matches);
    sync();

    // Safari fallback
    if (mql.addEventListener) mql.addEventListener("change", sync);
    else mql.addListener(sync);

    return () => {
      if (mql.removeEventListener) mql.removeEventListener("change", sync);
      else mql.removeListener(sync);
    };
  }, []);

  return canHover;
}

function GongGraphic() {
  return (
    <div className="absolute right-8 top-1/2 -translate-y-1/2 w-[360px] h-[360px] pointer-events-none hidden lg:block">
      <div
        className="relative w-full h-full"
        style={{
          transform: "rotateX(20deg) rotateY(-15deg) rotateZ(5deg)",
          transformStyle: "preserve-3d",
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-64 h-64 rounded-3xl relative"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 100%)",
              boxShadow:
                "0 20px 60px rgba(0,0,0,0.35), inset 0 1px 2px rgba(255,255,255,0.2)",
              transform: "translateZ(20px)",
            }}
          >
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full p-8"
              style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.25))" }}
            >
              <path
                d="M50,15 L58,35 L80,35 L62,48 L70,68 L50,55 L30,68 L38,48 L20,35 L42,35 Z"
                fill="#1f1f2a"
                opacity="0.45"
              />
            </svg>
          </div>
        </div>

        <div className="absolute top-12 right-12 w-8 h-8 border-2 border-white/25 rounded-full" />
        <div className="absolute top-24 right-4 w-6 h-6 border-2 border-white/15 rounded-full" />
        <div
          className="absolute bottom-24 right-20 w-4 h-4 bg-white/15"
          style={{ clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)" }}
        />
      </div>
    </div>
  );
}

function AccordionCard({
  t,
  active,
  canHover,
  onActivate,
}: {
  t: Testimonial;
  active: boolean;
  canHover: boolean;
  onActivate: () => void;
}) {
  // RESPONSIVE collapsed width
  const collapsedBasis = "clamp(64px, 7vw, 110px)";

  return (
    <button
      type="button"
      className={[
        "relative overflow-hidden rounded-3xl",
        "h-[360px] sm:h-[420px] lg:h-[480px]",
        "transition-[flex-basis] duration-500 ease-in-out",
        "outline-none focus-visible:ring-2 focus-visible:ring-black/30",
        "shrink-0",
      ].join(" ")}
      style={{
        flexBasis: active ? "auto" : collapsedBasis,
        flexGrow: active ? 1 : 0,
        flexShrink: active ? 1 : 0,
        minWidth: active ? 0 : undefined,
        background: t.fallbackBg,
      }}
      onMouseEnter={canHover ? onActivate : undefined}
      onClick={!canHover ? onActivate : onActivate}
      onFocus={canHover ? onActivate : undefined}
      aria-label={`Open testimonial: ${t.company}`}
    >
      {/* ACTIVE (big center card) */}
      {active ? (
        <>
          {/* Background asset */}
          <div className="absolute inset-0">
            {t.activeBgImage && (
              <img
                src={t.activeBgImage}
                alt={t.company}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )}
            {/* left overlay (like screenshot) */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
          </div>

          <div className="relative z-10 p-8 sm:p-10 h-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center font-bold text-2xl text-white">
                {t.logo}
              </div>
              <div
                className={`text-lg ${
                  t.company === "Calm" ? "font-serif italic" : "font-bold"
                }`}
                style={{ color: "#fff" }}
              >
                {t.company}
              </div>
            </div>

            <blockquote className="mt-6 text-[16px] sm:text-[18px] leading-snug text-white/95 max-w-[520px]">
              “{t.quote}”
            </blockquote>

            {t.video && (
              <div className="absolute right-8 bottom-8">
                <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center hover:bg-white/25 transition-all">
                  <Play className="w-5 h-5 text-white fill-white ml-1" />
                </div>
              </div>
            )}

            {t.company === "GONG" && <GongGraphic />}
          </div>
        </>
      ) : (
        /* COLLAPSED (thin gallery bars) */
        <>
          <div className="absolute inset-0">
            {t.activeBgImage ? (
              <img
                src={t.activeBgImage}
                alt={t.company}
                className="w-full h-full object-cover scale-110 blur-sm grayscale"
                style={{ opacity: 0.35 }}
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full" style={{ background: t.fallbackBg }} />
            )}
            <div className="absolute inset-0 bg-white/45" />
          </div>

          <div className="relative z-10 h-full w-full flex flex-col items-center justify-between py-6">
            <div className="w-12 h-12 rounded-full bg-white/75 flex items-center justify-center">
              <span className={t.company === "Calm" ? "font-serif italic" : "font-bold"}>
                {t.company === "Calm" ? "C" : t.logo}
              </span>
            </div>

            <div
              className="text-sm tracking-wide text-black/70"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {t.company}
            </div>

            <div className="w-12 h-12 rounded-full bg-black/10 flex items-center justify-center">
              {t.video ? (
                <Play className="w-5 h-5 text-black/60 fill-black/30 ml-0.5" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-black/20" />
              )}
            </div>
          </div>
        </>
      )}
    </button>
  );
}

export function TestimonialsSection() {
  const canHover = useCanHover();

  // default active (center)
  const [activeId, setActiveId] = useState<number>(testimonials[1]?.id ?? testimonials[0].id);

  return (
    <div style={{ backgroundColor: COLORS.bg }} className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold" style={{ color: COLORS.ink }}>
            The world is leading companies{" "}
            <span className="italic font-serif">trust Ironclad</span>
          </h2>
        </div>

        {/* Desktop/tablet accordion */}
        <div className="hidden md:flex items-stretch gap-4 lg:gap-6 overflow-hidden">
          {testimonials.map((t) => (
            <AccordionCard
              key={t.id}
              t={t}
              active={activeId === t.id}
              canHover={canHover}
              onActivate={() => setActiveId(t.id)}
            />
          ))}
        </div>

        {/* Mobile: stacked (tap friendly) */}
        <div className="md:hidden grid grid-cols-1 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-3xl overflow-hidden"
              style={{ background: t.fallbackBg }}
            >
              <div className="relative h-[340px]">
                {t.activeBgImage && (
                  <img
                    src={t.activeBgImage}
                    alt={t.company}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
                <div className="relative z-10 p-7 h-full flex flex-col justify-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center font-bold text-2xl text-white">
                      {t.logo}
                    </div>
                    <div className={`text-lg ${t.company === "Calm" ? "font-serif italic" : "font-bold"}`} style={{ color: "#fff" }}>
                      {t.company}
                    </div>
                  </div>

                  <blockquote className="mt-5 text-[16px] leading-snug text-white/95">
                    “{t.quote}”
                  </blockquote>

                  {t.video && (
                    <div className="mt-6">
                      <div className="w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center">
                        <Play className="w-5 h-5 text-white fill-white ml-1" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10 sm:mt-12">
          <button
            className="px-6 py-3 rounded-full font-semibold inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
            style={{ backgroundColor: COLORS.ink, color: "white" }}
          >
            More Customer Stories
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
