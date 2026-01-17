import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function GetStartedSection() {
  return (
    <section className="relative z-20 mx-auto max-w-[1240px] px-4 sm:px-6 mb-[-80px] sm:mb-[-120px] md:mb-[-140px] lg:mb-[-160px]">
      <div className="relative overflow-hidden rounded-3xl sm:rounded-[44px] bg-gradient-to-br from-blue-50 via-white to-blue-50 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20 shadow-xl shadow-blue-500/10 ring-1 ring-blue-100">
        {/* Decorative gradient orbs */}
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gradient-to-br from-blue-400/20 to-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-gradient-to-br from-blue-300/20 to-blue-500/20 blur-3xl" />
        
        <div className="relative flex flex-col items-center text-center">
          <h3 className="text-[32px] sm:text-[44px] lg:text-[54px] font-bold tracking-[-0.02em] text-gray-900 leading-tight">
            Get started today
          </h3>
          <p className="mt-3 sm:mt-4 max-w-[680px] text-[14px] sm:text-[15px] lg:text-[16px] leading-relaxed text-gray-600">
            Log in or upload a lease to see a review in minutes.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col w-full sm:w-auto sm:flex-row gap-3 sm:gap-4">
            <Link href="/auth/login" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto inline-flex h-12 sm:h-13 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 px-8 lg:px-10 text-[14px] sm:text-[15px] font-semibold text-white shadow-lg shadow-blue-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105">
                Upload a lease <ArrowRight className="h-4 w-4" />
              </button>
            </Link>

            <Link href="/auth/login" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto inline-flex h-12 sm:h-13 items-center justify-center rounded-full border-2 border-blue-600 bg-white px-8 lg:px-10 text-[14px] sm:text-[15px] font-semibold text-blue-600 transition-all duration-200 hover:bg-blue-50 hover:border-blue-700">
                Log in
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}