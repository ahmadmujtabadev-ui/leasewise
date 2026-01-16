import React from "react";
import { ArrowRight, Play, CheckCircle2, Shield, Zap } from "lucide-react";

const COLORS = {
  primary: "#2d8eef",
};

export function HeroSection() {
  return (
    <section className="relative mx-auto w-full max-w-[1240px] overflow-hidden px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 lg:pt-16 pb-14 sm:pb-16 lg:pb-20">
      {/* Background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Center glow */}
        <div
          className="
            absolute left-1/2 top-[-140px] -translate-x-1/2 rounded-full blur-[90px]
            h-[260px] w-[520px]
            sm:h-[340px] sm:w-[720px]
            lg:h-[420px] lg:w-[900px]
            bg-[#2d8eef]/20
          "
        />
        {/* Right glow */}
        <div
          className="
            absolute right-[-180px] top-[120px] rounded-full blur-[90px]
            h-[220px] w-[280px]
            sm:h-[300px] sm:w-[380px]
            lg:h-[340px] lg:w-[460px]
            bg-[#7C3AED]/15
          "
        />
        {/* Left glow */}
        <div
          className="
            absolute left-[-180px] top-[220px] rounded-full blur-[90px]
            h-[220px] w-[280px]
            sm:h-[300px] sm:w-[380px]
            lg:h-[340px] lg:w-[460px]
            bg-[#F59E0B]/10
          "
        />
      </div>

      <div className="text-center">
        {/* Top badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-50 to-cyan-50 px-3 sm:px-4 py-2 shadow-sm ring-1 ring-blue-200/50">
          <svg
            className="h-4 w-4 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span className="text-xs sm:text-sm font-semibold text-blue-900">
            AI-Powered Lease Intelligence
          </span>
          <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
        </div>

        <div className="mt-6 sm:mt-7 lg:mt-8 flex flex-col gap-5 sm:gap-6">
          {/* Headline (fluid responsive) */}
          <h1
            className="
              mx-auto max-w-[980px]
              font-semibold tracking-[-0.05em]
              leading-[1.05] sm:leading-[1.02] lg:leading-[0.98]
              text-[#1C232B]
            "
            style={{
              fontSize: "clamp(2.2rem, 5.6vw, 5.4rem)", // ~35px → ~86px
            }}
          >
            <span className="block">Understand Any Lease</span>

            <span
              className="mt-2 block font-serif italic"
              style={{
                color: COLORS.primary,
                fontSize: "clamp(2rem, 5.1vw, 5rem)", // slightly smaller but fluid
              }}
            >
              before you sign
            </span>
          </h1>

          <p className="mx-auto max-w-[900px] text-[15px] sm:text-[18px] leading-7 text-[#2F3640] px-1 sm:px-0">
            Upload a lease and get it reviewed within minutes, not days. Plain-English explanations and fair-clause
            suggestions for <span className="font-semibold">Landlords</span> and{" "}
            <span className="font-semibold">Tenants</span>.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="mt-8 sm:mt-10 flex flex-col items-center justify-center gap-3 sm:gap-4 sm:flex-row">
          <button
            type="button"
            className="
              group inline-flex h-12 w-full sm:w-auto
              items-center justify-center gap-3
              rounded-full px-7 sm:px-8
              text-[14px] font-semibold text-white
              shadow-[0_12px_30px_rgba(45,142,239,0.25)]
              transition-transform hover:-translate-y-0.5
              focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
            "
            style={{
              backgroundColor: COLORS.primary,
              // keep ring same vibe as brand
              // "--tw-ring-color": COLORS.primary,
            }}
          >
            Upload a lease
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
          </button>

          <a href="#how-it-works" className="w-full sm:w-auto">
            <button
              type="button"
              className="
                inline-flex h-12 w-full sm:w-auto
                items-center justify-center gap-3
                rounded-full border border-[#1C212B]
                bg-white px-7 sm:px-8
                text-[14px] font-semibold
                shadow-sm transition-transform hover:-translate-y-0.5
                focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
              "
            >
              <Play className="h-5 w-5" />
              Watch workflow
            </button>
          </a>
        </div>

        {/* Trust indicators */}
        <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm text-[#4A5059]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span>Secure & Confidential</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            <span>Bank-level Encryption</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            <span>Results in Seconds</span>
          </div>
        </div>
      </div>
    </section>
  );
}
