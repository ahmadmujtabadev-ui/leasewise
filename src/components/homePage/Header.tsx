import React, { useState } from "react";
import { LogoMark } from "./Icons";
import { COLORS } from "@/constants/homepage";
import { useRouter } from "next/router";
import { X, ArrowRight } from "lucide-react";

export function Header() {
  const router = useRouter();
  const [showBanner, setShowBanner] = useState(true);

  return (
    <header className="w-full">
      {/* Top announcement bar (like screenshot) */}
      {showBanner && (
        <div className="w-full bg-[#0F172A]">
          <div className="relative mx-auto flex h-[52px] max-w-[1240px] items-center px-6">
            {/* Centered content */}
            <div className="mx-auto flex items-center gap-4 text-[13px] font-medium text-white/80">
              <span className="whitespace-nowrap">
                Ironclad named a Leader in the Gartner® Magic Quadrant™ for CLM 2025
              </span>

              {/* green divider */}
              <span
                className="h-5 w-px"
                style={{ backgroundColor: COLORS.green }}
                aria-hidden="true"
              />

              <a
                href="#"
                className="inline-flex items-center gap-2 whitespace-nowrap text-white hover:opacity-90"
              >
                Get the Report <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            {/* Close button (right) */}
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              className="absolute right-6 inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close announcement"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main header */}
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <LogoMark className="h-8 w-8" />
            <span className="text-[26px] font-semibold tracking-[-0.02em]">Ironclad</span>
          </div>

          <nav className="hidden items-center gap-8 text-[14px] font-medium text-[#1C212B] lg:flex">
            <a href="#" className="hover:opacity-70">
              Why Ironclad
            </a>
            <a href="#" className="hover:opacity-70">
              Products
            </a>
            <a href="#" className="hover:opacity-70">
              Solutions
            </a>
            <a href="#" className="hover:opacity-70">
              Resources
            </a>
            <a href="#" className="hover:opacity-70">
              About
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <button
              type="button"
              className="h-11 rounded-full border border-[#1C212B] bg-white px-6 text-[14px] font-medium"
              onClick={() => router.push("/auth/login")}
            >
              Sign In
            </button>
            <button
              type="button"
              className="h-11 rounded-full px-6 text-[14px] font-semibold text-white"
              style={{ backgroundColor: COLORS.green }}
            >
              Request Demo
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
