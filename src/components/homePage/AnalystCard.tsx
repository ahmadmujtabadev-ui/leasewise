import React from "react";
import { COLORS } from "@/constants/homepage";
import { ArrowRightIcon } from "./Icons";

interface AnalystCardProps {
  photoSrc: string;
  logoSrc: string;
  logoAlt: string;
  title: string;
  description?: string;
  showButton?: boolean;

  // new
  isActive?: boolean;
  isDimmed?: boolean;
  onEnter?: () => void;
}

export function AnalystCard({
  photoSrc,
  logoSrc,
  logoAlt,
  title,
  description,
  showButton,

  isActive = false,
  isDimmed = false,
  onEnter,
}: AnalystCardProps) {
  const reveal = isActive && (Boolean(description) || Boolean(showButton));

  return (
    <article
      tabIndex={0}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      className={[
        "relative overflow-hidden rounded-[28px] bg-white",
        "border border-black/5",
        "transition-all duration-500 ease-out",
        // baseline shadow
        "shadow-[0_18px_55px_rgba(0,0,0,0.08)]",
        // focus/active treatment (lift + stronger shadow)
        isActive ? "z-10 -translate-y-2 shadow-[0_30px_90px_rgba(0,0,0,0.16)]" : "",
        // de-emphasize others when one is active
        isDimmed ? "opacity-[0.98] hover:opacity-100" : "",
      ].join(" ")}
    >
      {/* Media */}
      <div className="relative h-[230px] overflow-hidden">
        <img
          src={photoSrc}
          alt={logoAlt}
          className={[
            "h-full w-full object-cover",
            "transition-transform duration-700 ease-out",
            isActive ? "scale-[1.05]" : "scale-100",
          ].join(" ")}
        />

        {/* overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/28 to-black/22" />

        {/* logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img src={logoSrc} alt={logoAlt} className="h-10 w-auto opacity-95" />
        </div>
      </div>

      {/* Content (fixed height so non-active cards keep the same layout like the screenshot) */}
      <div className="px-8 py-8">
        <div className="text-[18px] font-semibold tracking-[-0.01em] text-[#1C232B]">
          {title}
        </div>

        {/* reserve space like the screenshot (blank when not active) */}
        <div className="mt-3 min-h-[92px]">
          {description ? (
            <p
              className={[
                "text-[13px] leading-6 text-[#4A5059]",
                "transition-all duration-500 ease-out",
                reveal ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2",
              ].join(" ")}
            >
              {description}
            </p>
          ) : (
            <div aria-hidden className="h-[72px]" />
          )}
        </div>

        {/* CTA slot (reserved height; only shows for active cards that have showButton) */}
        <div className="min-h-[44px]">
          {showButton ? (
            <button
              type="button"
              className={[
                "inline-flex h-10 items-center gap-2 rounded-full px-5",
                "text-[11px] font-semibold tracking-[0.18em]",
                "transition-all duration-500 ease-out",
                reveal
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 translate-y-2 pointer-events-none",
              ].join(" ")}
              style={{ backgroundColor: COLORS.soft, color: COLORS.ink }}
            >
              GET THE REPORT <ArrowRightIcon className="h-4 w-4" />
            </button>
          ) : (
            <div aria-hidden className="h-10" />
          )}
        </div>
      </div>
    </article>
  );
}
