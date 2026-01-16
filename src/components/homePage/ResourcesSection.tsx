import Link from "next/link";
import React from "react";

const COLORS = {
  bg: "#F5F3EF",
  ink: "#1a1a1a",
  purple: "#6B5CA5",
  beige: "#E9E4DC",
  dark: "#0F172A",
};

export default function ResourcesSection() {
  return (
    <section className="py-24" style={{ backgroundColor: COLORS.bg }}>
      <div className="max-w-[1240px]  mx-auto px-6">
        <div className="text-center mb-16">
          <h2
            className="text-5xl md:text-6xl font-semibold tracking-tight mb-2"
            style={{ color: COLORS.ink }}
          >
            Lease insights and practical guidance
          </h2>
          {/* <p className="text-4xl md:text-5xl italic font-serif text-gray-700">
            better contract management
          </p> */}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:grid-rows-3">
          <Link
            href="#"
            className="
              group lg:row-span-3 rounded-[32px] overflow-hidden flex flex-col
              transition-shadow hover:shadow-[0_14px_40px_rgba(0,0,0,0.08)]
            "
          >
            <div
              className="px-10 pt-10 pb-10"
              style={{ backgroundColor: COLORS.beige }}
            >
              <div className=" rounded-[26px] p-8">
                <div className=" rounded-[22px] p-8 flex items-center justify-center">
                  <img
                    src="https://ironcladapp.com/wp-content/uploads/2025/10/AIVision-Blog-Header_920x570.png"
                    alt="AI That Works Where You Work"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>
            </div>

            <div
              className="
                mt-auto px-10 py-10
                bg-white transition-colors duration-200
                group-hover:bg-[#2d8eef]
              "
            >
              <div
                className="
                  text-[11px] font-semibold uppercase tracking-[0.22em] mb-4
                  text-[#6B5CA5] transition-colors duration-200
                  group-hover:text-white/80
                "
              >
                ARTICLES
              </div>

              <h3
                className="
                  text-2xl md:text-[28px] font-semibold leading-tight
                  text-[#1a1a1a] transition-colors duration-200
                  group-hover:text-white
                "
              >
                Fair Lease Principles
              </h3>
            </div>
          </Link>

          <RightCard
            label="ARTICLES"
            title="Lease Red Flags"
          />
          <RightCard label="ARTICLES" title="Common Tenant Traps" />
          <RightCard
            label="ARTICLES"
            title="Landlord Protection"
          />
        </div>
      </div>
    </section>
  );
}

type RightCardProps = {
  label: string;
  title: string;
};


function RightCard({ label, title }: RightCardProps) {
  return (
    <Link
      href="#"
      className="
        group rounded-[32px] p-10 h-full
        bg-white transition-all duration-200
        hover:bg-[#2d8eef]
        hover:shadow-[0_14px_40px_rgba(0,0,0,0.12)]
      "
    >
      <div
        className="
          text-[11px] font-semibold uppercase tracking-[0.22em] mb-4
          text-[#6B5CA5] transition-colors duration-200
          group-hover:text-white/80
        "
      >
        {label}
      </div>

      <h3
        className="
          text-lg md:text-[22px] font-semibold leading-snug
          text-[#1a1a1a] transition-colors duration-200
          group-hover:text-white
        "
      >
        {title}
      </h3>
    </Link>
  );
}
