import React from "react";
import { LogoMark } from "./Icons";
import { COLORS } from "@/constants/homepage";

export function Header() {
  return (
    <header className="mx-auto max-w-[1240px] px-6">
      <div className="flex items-center justify-between py-6">
        <div className="flex items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="text-[26px] font-semibold tracking-[-0.02em]">Ironclad</span>
        </div>

        <nav className="hidden items-center gap-8 text-[14px] font-medium text-[#1C212B] lg:flex">
          <a href="#" className="hover:opacity-70">Why Ironclad</a>
          <a href="#" className="hover:opacity-70">Products</a>
          <a href="#" className="hover:opacity-70">Solutions</a>
          <a href="#" className="hover:opacity-70">Resources</a>
          <a href="#" className="hover:opacity-70">About</a>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="h-11 rounded-full border border-[#1C212B] bg-white px-6 text-[14px] font-medium"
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
    </header>
  );
}