import { COLORS } from "@/constants/homepage";
import React from "react";
import { ArrowRightIcon, PlayIcon } from "./Icons";


export function HeroSection() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-20 pt-10">
      <div className="text-center">
        <div className="text-[18px] font-medium" style={{ color: COLORS.green }}>
          AI Contract Lifecycle Management
        </div>

        <h1 className="mx-auto mt-6 max-w-[980px] text-[72px] font-semibold leading-[0.96] tracking-[-0.04em] sm:text-[88px]">
          <span className="block">Keep Contracts Moving,</span>
          <span className="block">
            <span className="font-serif italic" style={{ color: COLORS.green }}>
              and Business Growing
            </span>
          </span>
        </h1>

        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            type="button"
            className="inline-flex h-12 items-center justify-center gap-3 rounded-full px-8 text-[14px] font-semibold text-white"
            style={{ backgroundColor: COLORS.green }}
          >
            Request Demo <ArrowRightIcon className="h-5 w-5" />
          </button>

          <button
            type="button"
            className="inline-flex h-12 items-center justify-center gap-3 rounded-full border border-[#1C212B] bg-white px-8 text-[14px] font-semibold"
          >
            <PlayIcon className="h-5 w-5" />
            Watch Overview
          </button>
        </div>
      </div>
    </section>
  );
}