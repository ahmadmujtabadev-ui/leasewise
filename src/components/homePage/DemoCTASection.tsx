import React from "react";
import { ChevronRight } from "lucide-react";

const COLORS = {
  bg: "#F5F3EF",
  ink: "#1a1a1a",
  teal: "#3D8B7C",
};

export default function DemoCTASection() {
  return (
    <section className="pt-24 pb-24 relative" style={{ backgroundColor: COLORS.bg }}>
      <div className="max-w-7xl mx-auto px-6">
        <div
          className="rounded-[3rem] overflow-hidden relative z-20"
          style={{
            background: "linear-gradient(135deg, #3D8B7C 0%, #4A9D8D 100%)",
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between min-h-[420px]">
            {/* Left Content */}
            <div className="flex-1 px-10 sm:px-14 lg:px-16 py-14 lg:py-16">
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-2 leading-tight">
                Get your
                <br />
                personalized
              </h2>

              <p className="text-3xl sm:text-4xl italic font-serif text-white/95 mb-8">
                demo today
              </p>

              <button
                className="px-8 py-3.5 rounded-full font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity shadow-lg"
                style={{ backgroundColor: COLORS.ink, color: "white" }}
              >
                Request Demo
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Right Image (inset from right like screenshot) */}
            <div className="relative flex-shrink-0 lg:self-stretch flex items-end justify-end pr-10 sm:pr-14 lg:pr-20">
              <img
                src="https://ironcladapp.com/wp-content/uploads/2025/10/HOMEPAGE-FOOTER@2x.webp"
                alt="Professional woman"
                className="h-[420px] w-auto object-contain object-bottom"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
