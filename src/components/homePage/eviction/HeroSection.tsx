import React, { useState, useEffect } from "react";
import { ArrowRight, Play, CheckCircle2, Shield, Copy, Check, Gavel } from "lucide-react";
import Link from "next/link";
import {
  EVICTION_COUPON_CODE,
  EVICTION_PROMO_EXPIRY,
  EVICTION_PROMO_LONG_DATE,
} from "@/constants/promo";

const COUPON_CODE = EVICTION_COUPON_CODE;
const EXPIRY_DATE = EVICTION_PROMO_EXPIRY;

const COLORS = {
  primary: "#2d8eef",
};

function useCountdown(target: Date) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now());
    return {
      days: Math.floor(diff / 86_400_000),
      hours: Math.floor((diff % 86_400_000) / 3_600_000),
      mins: Math.floor((diff % 3_600_000) / 60_000),
      secs: Math.floor((diff % 60_000) / 1_000),
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const { days, hours, mins, secs } = useCountdown(EXPIRY_DATE);
  const pad = (n: number) => String(n).padStart(2, "0");

  const handleCopy = () => {
    navigator.clipboard.writeText(COUPON_CODE).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative mx-auto w-full max-w-[1240px] overflow-hidden px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 lg:pt-16 pb-14 sm:pb-16 lg:pb-20">
      {/* Background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-140px] -translate-x-1/2 h-[420px] w-[900px] rounded-full blur-[90px] bg-[#2d8eef]/20" />
        <div className="absolute right-[-180px] top-[120px] h-[340px] w-[460px] rounded-full blur-[90px] bg-[#7C3AED]/15" />
        <div className="absolute left-[-180px] top-[220px] h-[340px] w-[460px] rounded-full blur-[90px] bg-[#F59E0B]/10" />
      </div>

      {/* Two-column grid: hero left, document preview right */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-16 items-center">

        {/* ── LEFT: hero content — centered ── */}
        <div className="flex flex-col items-center text-center gap-6">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-2 shadow-sm ring-1 ring-amber-200/60">
            <Gavel className="h-4 w-4 text-amber-700" />
            <span className="text-sm font-semibold text-amber-900">Free This Week for Landlords</span>
            <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          </div>

          {/* Headline */}
          <h1
            className="font-semibold tracking-[-0.05em] leading-[1.05] sm:leading-[1.02] lg:leading-[0.98] text-[#1C232B]"
            style={{ fontSize: "clamp(2.2rem, 4.8vw, 4.6rem)" }}
          >
            <span className="block">Evict a non-paying tenant</span>
            <span
              className="mt-2 block font-serif italic"
              style={{ color: COLORS.primary, fontSize: "clamp(2rem, 4.4vw, 4.2rem)" }}
            >
              free this week
            </span>
          </h1>

          {/* Sub-copy */}
          <p className="text-[15px] sm:text-[17px] leading-7 text-[#2F3640] max-w-[580px]">
            Generate a compliant Texas eviction notice and guided workflow in minutes.
            Use code <span className="font-bold text-[#1C232B]">{COUPON_CODE}</span> at checkout.{" "}
            <span className="font-semibold text-red-600">Offer ends {EVICTION_PROMO_LONG_DATE}.</span>
          </p>

          {/* Promo code + countdown */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <div
              className="flex items-center gap-3 rounded-2xl px-5 py-3"
              style={{ background: "rgba(45,142,239,0.06)", border: "1.5px dashed rgba(45,142,239,0.5)" }}
            >
              <span className="text-[14px] font-black tracking-[0.18em] text-[#1C232B]">
                {COUPON_CODE}
              </span>
              <button
                onClick={handleCopy}
                aria-label={`Copy promo code ${COUPON_CODE}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold cursor-pointer transition-all duration-200"
                style={{ background: copied ? "rgba(16,185,129,0.9)" : "#2d8eef", color: "#fff" }}
              >
                {copied ? <Check size={12} strokeWidth={3} /> : <Copy size={12} strokeWidth={2.5} />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[#4A5059]" role="timer" aria-live="polite">
              <span className="text-[12px] font-semibold uppercase tracking-wide">Expires in</span>
              {[
                { val: pad(days), label: "d" },
                { val: pad(hours), label: "h" },
                { val: pad(mins), label: "m" },
                { val: pad(secs), label: "s" },
              ].map((seg, i) => (
                <React.Fragment key={seg.label}>
                  {i > 0 && <span className="text-[13px] font-bold text-[#CBD5E1]">:</span>}
                  <div
                    className="flex items-baseline gap-[2px] px-2 py-1 rounded-xl"
                    style={{ background: "rgba(45,142,239,0.08)", border: "1px solid rgba(45,142,239,0.18)" }}
                  >
                    <span className="text-[14px] font-black tabular-nums leading-none text-[#1C232B]">{seg.val}</span>
                    <span className="text-[9px] font-semibold text-[#64748B]">{seg.label}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/auth/signup" className="w-full sm:w-auto">
              <button
                type="button"
                className="group inline-flex h-13 w-full sm:w-auto items-center justify-center gap-3 rounded-full px-8 sm:px-10 text-[15px] font-semibold text-white shadow-[0_12px_30px_rgba(45,142,239,0.30)] transition-transform hover:-translate-y-0.5 focus:outline-none"
                style={{ backgroundColor: COLORS.primary }}
              >
                Start my eviction — free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </Link>

            <a href="#how-it-works" className="w-full sm:w-auto">
              <button
                type="button"
                className="inline-flex h-13 w-full sm:w-auto items-center justify-center gap-3 rounded-full border border-[#1C212B] bg-white px-8 sm:px-10 text-[15px] font-semibold shadow-sm transition-transform hover:-translate-y-0.5 focus:outline-none"
              >
                <Play className="h-5 w-5" />
                See a 60-second eviction demo
              </button>
            </a>
          </div>

          {/* Trust signals */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm text-[#4A5059]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span>Texas Property Code §24 compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-500" />
              <span>Attorney reviewed</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-500" />
              <span>Ready-to-file documents</span>
            </div>
          </div>

          {/* Testimonial */}
          {/* <div className="inline-flex items-start gap-4 rounded-2xl bg-white shadow-[0_8px_28px_rgba(0,0,0,0.07)] ring-1 ring-black/5 px-6 py-4 text-left max-w-[520px]">
            <img
              src="https://i.pravatar.cc/80?img=12"
              alt="Landlord avatar"
              className="flex-shrink-0 w-10 h-10 rounded-full object-cover ring-2 ring-[#2d8eef]/20"
            />
            <div>
              <p className="text-[14px] leading-6 text-[#2F3640] italic">
                "Filed my eviction in 20 minutes — saved $400 in attorney fees."
              </p>
              <p className="mt-1 text-[12px] font-semibold text-[#64748B]">
                Landlord, Houston TX
              </p>
            </div>
          </div> */}
        </div>

        {/* ── RIGHT: 3-Day Notice document preview ── */}
        <div className="hidden lg:flex items-center justify-center">
          <div className="relative">
            {/* FREE sticker */}
            <div
              className="absolute -top-4 -left-5 z-10 bg-amber-400 text-amber-900 font-black text-[11px] tracking-[0.08em] uppercase px-3 py-1.5 rounded-lg shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
              style={{ transform: "rotate(-8deg)" }}
            >
              FREE this week
            </div>

            {/* Document card */}
            <div
              className="bg-white rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.18)] p-5 w-[340px] border border-[#E6E3DC]"
              style={{ transform: "rotate(-1.5deg)" }}
            >
              <div className="border border-dashed border-[#D8D4CA] rounded-xl p-5 font-serif text-[#1b1b1b] text-left">
                {/* Document header */}
                <div className="text-center border-b border-[#1b1b1b] pb-3 mb-4">
                  <h5 className="text-[13px] font-bold tracking-[0.05em] uppercase m-0">
                    3-Day Notice to Vacate
                  </h5>
                  <p className="text-[10px] text-[#555] mt-1 m-0">Texas Property Code §24.005</p>
                </div>

                {/* Address block */}
                <div className="text-[11px] leading-[1.5] mb-3 text-[#1b1b1b]">
                  <p className="m-0">To: [Tenant Name]</p>
                  <p className="m-0">[Property Address]</p>
                  <p className="m-0">[City], TX [ZIP]</p>
                </div>

                {/* Body */}
                <p className="text-[11px] leading-[1.5] my-2">
                  You are hereby notified that the rental payment in the amount of{" "}
                  <strong>$[Amount]</strong> for the premises located at [Property Address] is past
                  due as of [Date]. Under Texas Property Code §24.005…
                </p>
                <p className="text-[11px] leading-[1.5] my-2">
                  You have <strong>three (3) days</strong> from the date of this notice to vacate
                  the premises or cure the default…
                </p>
                <p className="text-[11px] leading-[1.5] my-2 font-semibold" style={{ color: COLORS.primary, fontFamily: "inherit" }}>
                  Failure to comply will result in the filing of a forcible entry and detainer
                  action…
                </p>

                {/* Signature */}
                <div className="mt-4 text-[11px] leading-[1.6]">
                  <p className="m-0">Sincerely,</p>
                  <p className="m-0">[Landlord Name]</p>
                  <p className="m-0">[Date]</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-50 sm:hidden px-4 pb-4 pt-2 bg-white/90 backdrop-blur-sm border-t border-black/5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <Link href="/auth/signup">
          <button
            type="button"
            className="w-full h-12 rounded-full bg-[#2d8eef] text-white text-[15px] font-semibold shadow-[0_8px_20px_rgba(45,142,239,0.3)] flex items-center justify-center gap-2"
          >
            Start my eviction free →
          </button>
        </Link>
      </div>
    </section>
  );
}
