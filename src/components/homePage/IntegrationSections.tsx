import React from "react";
import { ChevronRight } from "lucide-react";

const COLORS = {
  bg: "#F5F3EF",
  ink: "#1a1a1a",
  blue:"#2d8eef"
};

const integrations = [
  {
    name: "Salesforce",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/salesforce_no-drop-shadow_integration_app-logo.svg",
  },
  {
    name: "Slack",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/slack_no-drop-shadow_integration_app-logo.svg",
  },

  {
    name: "Zapier",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/zapier_no-drop-shadow_integration_app-logo.svg",
  },
  {
    name: "Zip",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/zip_no-drop-shadow_integration_app-logo.svg",
  },

  {
    name: "Adobe Sign",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/adobe-sign_no-drop-shadow_integration_app-logo.svg",
  },
  {
    name: "Ashby",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/ashby_no-drop-shadow_integration_app-logo.svg",
  },
  {
    name: "Box",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/box_no-drop-shadow_integration_app-logo.svg",
  },
  {
    name: "Coupa",
    src: "https://ironcladapp.com/wp-content/uploads/2025/09/coupa_no-drop-shadow_integration_app-logo.svg",
  },
];

export default function IntegrationsSection() {
  return (
    <section className="py-24" style={{ backgroundColor: COLORS.bg }}>
      <div className="max-w-8xl mx-auto px-6">
        {/* Card */}
        <div className="bg-white rounded-[44px] px-6 py-16 md:px-16 md:py-20 shadow-[0_14px_50px_rgba(0,0,0,0.06)]">
          {/* Heading */}
          <div className="text-center mb-10">
            <h2
              className="text-4xl md:text-5xl font-semibold tracking-tight mb-2"
              style={{ color: COLORS.ink }}
            >
              Contracts that work
            </h2>
            <p className="text-3xl md:text-4xl italic font-serif text-[#2d8eef]">
              where you work
            </p>
          </div>

          <div className="relative mb-10">
            <div className="marquee">
              <div className="marquee__group">
                {integrations.map((it) => (
                  <div
                    key={it.name}
                    className="logoTile"
                    title={it.name}
                    aria-label={it.name}
                  >
                    <img src={it.src} alt={it.name} className="logoImg" />
                  </div>
                ))}
              </div>

              <div className="marquee__group" aria-hidden="true">
                {integrations.map((it) => (
                  <div key={`${it.name}-dup`} className="logoTile" title={it.name}>
                    <img src={it.src} alt="" className="logoImg" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent" />
          </div>

          <div className="text-center">
            <p className="text-base md:text-lg text-gray-600 mb-8">
              Seamlessly integrate with all your favorite tools like
              <br />
              Salesforce, Coupa, Ramp, and so many more.
            </p>

            <button
              className="px-7 py-3 rounded-full cursor-pointer font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
              style={{ backgroundColor: COLORS.blue, color: "white" }}
            >
              Explore Our Integrations
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .marquee {
          display: flex;
          overflow: hidden;
          user-select: none;
          gap: 18px;
          padding: 6px 0;
        }

        .marquee__group {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 18px;
          width: max-content;
          animation: marqueeScroll 18s linear infinite;
        }

        /* Right -> Left scroll (matches the video) */
        @keyframes marqueeScroll {
          from { transform: translateX(0); }
          to { transform: translateX(-100%); }
        }

        .logoTile {
          width: 60px;
          height: 60px;
          border-radius: 14px;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 24px rgba(0,0,0,0.08);
        }

        .logoImg {
          width: 72%;
          height: 72%;
          object-fit: contain;
        }

        /* Responsive sizing */
        @media (max-width: 640px) {
          .logoTile {
            width: 52px;
            height: 52px;
            border-radius: 12px;
          }
          .marquee, .marquee__group {
            gap: 14px;
          }
        }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .marquee__group {
            animation: none;
          }
          .marquee {
            overflow: visible;
            justify-content: center;
            flex-wrap: wrap;
          }
        }
      `}</style>
    </section>
  );
}
