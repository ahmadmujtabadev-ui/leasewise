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
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2
            className="text-5xl md:text-6xl font-semibold tracking-tight mb-2"
            style={{ color: COLORS.ink }}
          >
            Latest insights and resources for
          </h2>
          <p className="text-4xl md:text-5xl italic font-serif text-gray-700">
            better contract management
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:grid-rows-3">
          {/* LEFT BIG CARD (rounded only top+bottom, flat merge line) */}
          <a
            href="#"
            className="
              group lg:row-span-3 rounded-[32px] overflow-hidden flex flex-col
              transition-shadow hover:shadow-[0_14px_40px_rgba(0,0,0,0.08)]
            "
          >
            {/* TOP SECTION */}
            <div
              className="px-10 pt-10 pb-10"
              style={{ backgroundColor: COLORS.beige }}
            >
              {/* White frame */}
              <div className=" rounded-[26px] p-8">
                {/* Inner canvas */}
                <div className=" rounded-[22px] p-8 flex items-center justify-center">
                  <img
                    src="https://ironcladapp.com/wp-content/uploads/2025/10/AIVision-Blog-Header_920x570.png"
                    alt="AI That Works Where You Work"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {/* BOTTOM SECTION (article) */}
            <div
              className="
                mt-auto px-10 py-10
                bg-white transition-colors duration-200
                group-hover:bg-[#0F172A]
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
                AI That Works Where You Work: Introducing Ironclad&apos;s Next Wave
                of AI Agents
              </h3>
            </div>
          </a>

          {/* RIGHT CARDS */}
          <RightCard
            label="CUSTOMER STORIES"
            title="Rodan + Fields: CLM Maintenance Cut From 3–4 Weeks to 3–4 Minutes"
          />
          <RightCard label="ARTICLES" title="What Is Contract Management? FAQ" />
          <RightCard
            label="ARTICLES"
            title="How to Choose the Best Contract Management Software for You"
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
    <a
      href="#"
      className="
        group rounded-[32px] p-10 h-full
        bg-white transition-all duration-200
        hover:bg-[#0F172A]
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
    </a>
  );
}
