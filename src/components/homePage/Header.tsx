
import React, { useState } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const navLinkClass = "hover:opacity-70";

export function Header() {
  const [showBanner, setShowBanner] = useState(true);

  return (
    <header className="w-full">
      {showBanner && (
        <div className="w-full bg-[#2d8eef]">
          <div className="relative mx-auto flex h-[52px] max-w-[1240px] items-center px-6">
            <div className="mx-auto flex items-center gap-4 text-[13px] font-medium text-white/90">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Image src="/leasewise.png" alt="Leasewise" width={96} height={34} className="h-8 w-auto object-contain" />
                is built for <span className="font-semibold">Landlords</span> and{" "}
                <span className="font-semibold">Tenants</span>.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowBanner(false)}
              className="absolute right-6 inline-flex h-8 w-8 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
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
            <Image src="/leasewise.png" alt="Leasewise Logo" width={180} height={64} priority className="h-14 w-auto object-contain" />
          </div>

          {/* ✅ Only: How it works / Features / Pricing */}
          <nav className="hidden  items-center gap-8 text-[22px] font-medium text-[#1C212B] lg:flex">
            <Link href="#how-it-works" className={navLinkClass}>
              How it works
            </Link>
            <Link href="#features" className={navLinkClass}>
              Features
            </Link>
            <Link href="#pricing" className={navLinkClass}>
              Pricing
            </Link>
        </nav>

          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <button
                type="button"
                className="h-11 rounded-full border border-[#1C212B] bg-white cursor-pointer px-6 text-[14px] font-medium hover:bg-[#2d8eef] hover:text-white transition-all ease-in-out"
              >
                Login
              </button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
