import React, { useState, useCallback, useEffect } from "react";
import { X, Copy, Check, Zap } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
    EVICTION_COUPON_CODE,
    EVICTION_PROMO_EXPIRY,
    EVICTION_PROMO_SHORT_DATE,
} from "@/constants/promo";

const COUPON_CODE = EVICTION_COUPON_CODE;
const EXPIRY_DATE = EVICTION_PROMO_EXPIRY;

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

const navLinkClass = "hover:opacity-70";

export function Header() {
    const [showBanner, setShowBanner] = useState(true);
    const [copied, setCopied] = useState(false);
    const { days, hours, mins, secs } = useCountdown(EXPIRY_DATE);
    const pad = (n: number) => String(n).padStart(2, "0");

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(COUPON_CODE).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
    }, []);

    return (
        <header className="w-full">
            {showBanner && (
                <div
                    className="w-full"
                    style={{
                        background: "linear-gradient(90deg, #1a6fd4 0%, #2d8eef 50%, #1a6fd4 100%)",
                        borderBottom: "1px solid rgba(255,255,255,0.1)",
                    }}
                >
                    {/* ── Tighter banner (reduced py from 2.5 → 1.5) ── */}
                    <div className="relative mx-auto flex items-center justify-center max-w-[1240px] px-4 sm:px-10 py-1.5 gap-2 sm:gap-3 flex-wrap">

                        {/* Left label */}
                        <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-white/20">
                                <Zap size={11} color="#fff" fill="#fff" strokeWidth={0} />
                            </div>
                            {/* Updated copy: shorter & action-oriented */}
                            <span className="text-[12px] font-semibold text-white whitespace-nowrap">
                                {COUPON_CODE} — free eviction workflow · ends {EVICTION_PROMO_SHORT_DATE}
                            </span>
                        </div>

                        {/* Divider */}
                        <div className="hidden sm:block w-[1px] h-4" style={{ background: "rgba(255,255,255,0.25)" }} />

                        {/* Code box */}
                        <div
                            className="flex items-center px-3 py-0.5 rounded-lg"
                            style={{
                                background: "rgba(255,255,255,0.12)",
                                border: "1.5px dashed rgba(255,255,255,0.5)",
                            }}
                        >
                            <span className="text-[12px] font-black tracking-[0.2em] text-white">
                                {COUPON_CODE}
                            </span>
                        </div>

                        {/* Copy button */}
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-1.5 px-3 py-0.5 rounded-lg text-[11px] font-bold border-none cursor-pointer transition-all duration-200"
                            style={{
                                background: copied ? "rgba(16,185,129,0.9)" : "rgba(255,255,255,0.95)",
                                color: copied ? "#fff" : "#1a6fd4",
                                boxShadow: copied
                                    ? "0 2px 8px rgba(16,185,129,0.4)"
                                    : "0 2px 8px rgba(0,0,0,0.1)",
                            }}
                        >
                            {copied ? <Check size={11} strokeWidth={3} /> : <Copy size={11} strokeWidth={2.5} />}
                            {copied ? "Copied!" : "Copy code"}
                        </button>

                        {/* Divider */}
                        <div className="hidden sm:block w-[1px] h-4" style={{ background: "rgba(255,255,255,0.25)" }} />

                        {/* Countdown */}
                        <div className="hidden sm:flex items-center gap-1">
                            {[
                                { val: pad(days), label: "d" },
                                { val: pad(hours), label: "h" },
                                { val: pad(mins), label: "m" },
                                { val: pad(secs), label: "s" },
                            ].map((seg, i) => (
                                <React.Fragment key={seg.label}>
                                    {i > 0 && (
                                        <span className="text-[12px] font-bold text-white/40 mb-1">:</span>
                                    )}
                                    <div
                                        className="flex items-baseline gap-[2px] px-1.5 py-0.5 rounded"
                                        style={{
                                            background: "rgba(255,255,255,0.12)",
                                            border: "1px solid rgba(255,255,255,0.18)",
                                        }}
                                    >
                                        <span className="text-[12px] font-black tabular-nums leading-none text-white">
                                            {seg.val}
                                        </span>
                                        <span className="text-[9px] font-semibold text-white/60">
                                            {seg.label}
                                        </span>
                                    </div>
                                </React.Fragment>
                            ))}
                        </div>

                        {/* Banner CTA — "Start now" links straight to sign-up */}
                        <Link href="/auth/signup">
                            <button
                                type="button"
                                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-0.5 rounded-lg text-[11px] font-bold border-none cursor-pointer transition-all duration-200"
                                style={{
                                    background: "rgba(255,255,255,0.95)",
                                    color: "#1a6fd4",
                                }}
                            >
                                Start now →
                            </button>
                        </Link>

                        {/* Close */}
                        <button
                            type="button"
                            onClick={() => setShowBanner(false)}
                            className="absolute right-4 inline-flex h-7 w-7 items-center justify-center rounded-full border-none cursor-pointer transition-all"
                            style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
                            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.2)")}
                            onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
                            aria-label="Close announcement"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── Main nav ── */}
            <div className="mx-auto max-w-[1240px] px-6">
                <div className="flex items-center justify-between py-5">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <Image src="/logo.png" alt="Fairleases Logo" width={70} height={70} className="w-8 h-8 sm:w-12 sm:h-12 lg:w-[70px] lg:h-[70px]" />
                        <span className="text-[18px] sm:text-[22px] lg:text-[26px] font-semibold tracking-[-0.02em]">Fairleases</span>
                    </div>

                    <nav className="hidden items-center gap-8 text-[22px] font-medium text-[#1C212B] lg:flex">
                        <Link href="#how-it-works" className={navLinkClass}>How it works</Link>
                        <Link href="#features" className={navLinkClass}>Features</Link>
                        <Link href="#pricing" className={navLinkClass}>Pricing</Link>
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link href="/auth/login">
                            <button
                                type="button"
                                className="h-9 sm:h-11 rounded-full border border-[#1C212B] bg-white cursor-pointer px-4 sm:px-6 text-[13px] sm:text-[14px] font-medium hover:bg-[#2d8eef] hover:text-white transition-all ease-in-out whitespace-nowrap"
                            >
                                Login
                            </button>
                        </Link>
                        <Link href="/auth/signup">
                            <button
                                type="button"
                                className="h-9 sm:h-11 rounded-full bg-[#2d8eef] text-white cursor-pointer px-4 sm:px-6 text-[13px] sm:text-[14px] font-semibold shadow-[0_4px_14px_rgba(45,142,239,0.35)] hover:bg-[#1a6fd4] transition-all ease-in-out whitespace-nowrap"
                            >
                                <span className="sm:hidden">Sign up</span>
                                <span className="hidden sm:inline">Sign up free</span>
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
