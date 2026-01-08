import { COLORS } from "@/constants/homepage";
import React from "react";
import { ArrowRightIcon, PlayIcon } from "./Icons";
import Link from "next/link";


export function HeroSection() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-20 pt-10">
      <div className="text-center">
        <div className="text-[18px] font-medium" style={{ color: COLORS.primary }}>
          AI Leases All In One
        </div>
        <div className="flex flex-col gap-6">
          <h1 className="mx-auto mt-6 max-w-[980px] text-[72px] font-semibold leading-[0.96] tracking-[-0.04em] sm:text-[88px]">
            <span className="block">Understand Any Lease</span>
            <span className="block mt-2">
              <span className="font-serif italic" style={{ color: COLORS.primary }}>
                Before You Sign-In
              </span>
              {/* <span className="font-serif italic" style={{ color: COLORS.primary }}>
              Upload a lease and get instant risk flags. Plain English explanations and fair clause suggestions for landlords and tenants.
            </span> */}
            </span>
          </h1>
          <p className="text-lg md:text-xl  text-gray-800">Upload a lease and get instant risk flags. Plain English explanations and fair clause suggestions for landlords and tenants.</p>
        </div>
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href={'/auth/login'}>
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-3 rounded-full px-8 text-[14px] font-semibold text-white cursor-pointer"
              style={{ backgroundColor: COLORS.primary }}
            >
              Upload a lease
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          </Link>

          <button
            type="button"
            className="inline-flex h-12  items-center justify-center gap-3 rounded-full border border-[#1C212B] bg-white px-8 text-[14px] font-semibold cursor-pointer"
          >
            <PlayIcon className="h-5 w-5" />
            Watch Overview
          </button>
        </div>
      </div>
    </section>
  );
}