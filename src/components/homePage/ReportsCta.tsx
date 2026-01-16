import { COLORS } from "@/constants/homepage";
import React from "react";
import { ArrowRightIcon } from "./Icons";


export function ReportCta() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-28">
      <div
        className="flex items-center justify-between overflow-hidden rounded-[44px] px-14 py-14"
        style={{ background: COLORS.reportPurple }}
      >
        <div>
          <div className="text-[28px] font-semibold leading-[1.12] text-white">
            2025 State of AI in
            <div className="font-serif italic font-medium text-white/95">Legal report</div>
          </div>

          <button
            type="button"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full px-5 text-[12px] font-semibold tracking-[0.10em]"
            style={{ background: "#141822", color: "white" }}
          >
            Download Now <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="relative h-[160px] w-[280px]">
          <div className="absolute right-6 top-1/2 h-[150px] w-[150px] -translate-y-1/2 rounded-full bg-[#6B4A8E] shadow-[0_18px_60px_rgba(0,0,0,0.20)]" />
          <div className="absolute right-6 top-1/2 h-[150px] w-[150px] -translate-y-1/2 overflow-hidden rounded-full">
            <div className="relative h-full w-full">
              <div className="absolute left-1/2 top-1/2 h-[110px] w-[86px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-[#0D0F14] shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
                <div className="absolute left-1/2 top-[10px] h-[6px] w-[28px] -translate-x-1/2 rounded-full bg-white/10" />
                <div className="absolute inset-[10px] rounded-[12px] bg-[linear-gradient(135deg,#0EA5E9,transparent_55%),linear-gradient(225deg,#34D399,transparent_55%),linear-gradient(180deg,#111827,#111827)]">
                  <div className="p-2">
                    <div className="text-[10px] font-semibold text-white/90">State of AI</div>
                    <div className="text-[10px] font-semibold text-[#34D399]">in Legal</div>
                  </div>
                  <div className="absolute right-2 top-2 h-8 w-8 rounded-[10px] bg-[radial-gradient(circle_at_35%_30%,#FBBF24,transparent_50%),radial-gradient(circle_at_65%_55%,#60A5FA,transparent_55%),radial-gradient(circle_at_45%_70%,#F472B6,transparent_55%)]" />
                </div>
              </div>

              <div className="absolute left-[18px] top-[92px] h-[42px] w-[54px] rotate-[-16deg] rounded-[26px] bg-[#D5B39C] opacity-95" />
              <div className="absolute right-[14px] top-[92px] h-[42px] w-[54px] rotate-[16deg] rounded-[26px] bg-[#D5B39C] opacity-95" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}