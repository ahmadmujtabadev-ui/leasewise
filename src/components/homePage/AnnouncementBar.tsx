import { COLORS } from "@/constants/homepage";
import React from "react";
import { ArrowRightIcon } from "./Icons";


export function AnnouncementBar() {
  return (
    <div className="w-full" style={{ backgroundColor: COLORS.ink }}>
      <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-3 px-6 py-3 text-[13px] text-white/90">
        <span className="hidden sm:inline">
          Ironclad named a Leader in the Gartner® Magic Quadrant™ for CLM 2025
        </span>
        <span className="hidden sm:inline text-white/45">|</span>
        <a href="#" className="inline-flex items-center gap-2 text-white">
          Get the Report <ArrowRightIcon className="h-4 w-4" />
        </a>
        <button
          type="button"
          aria-label="Close announcement"
          className="ml-auto text-white/65 hover:text-white"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 6 6 18M6 6l12 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}