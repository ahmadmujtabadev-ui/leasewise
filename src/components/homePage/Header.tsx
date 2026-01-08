import React, { useState } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export function Header() {
  const [showBanner, setShowBanner] = useState(true);

  return (
    <header className="w-full">
      {showBanner && (
        <div className="w-full bg-[#2d8eef]">
          <div className="relative mx-auto flex h-[52px] max-w-[1240px] items-center px-6">
            <div className="mx-auto flex items-center gap-4 text-[13px] font-medium text-white/80">
              {/* <span className="whitespace-nowrap">
                Ironclad named a Leader in the Gartner® Magic Quadrant™ for CLM 2025
              </span> */}
              <span className="whitespace-nowrap">
                Fairleases built for landlords and tenants
              </span>
            </div>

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

      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Fairleases Logo" width={50} height={50} />
            <span className="text-[26px] font-semibold tracking-[-0.02em]">Fairleases</span>
          </div>

          <nav className="hidden items-center gap-8 text-[14px] font-medium text-[#1C212B] lg:flex">
            <Link href="#" className="hover:opacity-70">
              How it works
            </Link>
            <Link href="#" className="hover:opacity-70">
              Features
            </Link>
            <Link href="#" className="hover:opacity-70">
              Who it&apos;s for
            </Link>
            <Link href="#" className="hover:opacity-70">
              Pricing
            </Link>
            <Link href="#" className="hover:opacity-70">
              Resources
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link href={'/auth/login'}>
              <button
                type="button"
                className="h-11 rounded-full border border-[#1C212B] bg-white cursor-pointer px-6 text-[14px] font-medium hover:bg-[#2d8eef] hover:text-white transition-all ease-in-out"
              >
                Login
              </button>
            </Link>
            {/* <button
              type="button"
              className="h-11 rounded-full px-6 text-[14px] font-semibold text-white"
              style={{ backgroundColor: COLORS.primary }}
            >
              Request Demo
            </button> */}
          </div>
        </div>
      </div>
    </header>
  );
}
