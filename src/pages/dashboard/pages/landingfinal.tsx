import React, { useMemo, useState } from "react";

type DeptTab = "Legal Ops" | "General Counsel" | "Procurement" | "IT" | "Sales";

const COLORS = {
  ink: "#1C212B",
  bg: "#F2F1EE",
  green: "#308970",
  purple: "#BA89E4",
  orange: "#F1643C",
  blue: "#6A85CF",
  soft: "#E7E4DE",
  reportPurple: "#7B56A1",
  sand: "#DCC7AD",
};

const ASSETS = {
  // Brand logos inside metric cards
  hormelLogo: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-2A.svg",
  calmLogo: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-2D.svg",
  bitmovinLogo: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-2C.svg",
  orangetheoryLogo: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-2B.svg",

  // Badge row (your provided URLs)
  badgePeerInsights:
    "https://ironcladapp.com/wp-content/uploads/2025/12/Peer-Insights-Customers-Choice-2023.svg",
  badge3A: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-3A.svg",
  badge3B: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-3B.svg",
  badge3C: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-3C.svg",
  badge3D: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-3D.svg",

  // Workflow diagram
  workflow: "https://ironcladapp.com/wp-content/uploads/2025/12/Homepage-CLM-Fullwidth.svg",

  // Analyst section background photos
  gartnerPhoto: "https://ironcladapp.com/wp-content/uploads/2025/10/GARTNER-BIG%402x.webp",
  forresterPhoto: "https://ironcladapp.com/wp-content/uploads/2025/10/FORRESTER-BIG%402x.webp",
  hackettPhoto: "https://ironcladapp.com/wp-content/uploads/2025/10/HACKETT-BIG%402x.webp",

  // Analyst section logos
  gartnerLogo: "https://ironcladapp.com/wp-content/uploads/2025/04/g3343.svg",
  forresterLogo: "https://ironcladapp.com/wp-content/uploads/2025/04/Forrester_Research_logo.svg",
  hackettLogo: "https://ironcladapp.com/wp-content/uploads/2025/09/hackett.svg",

  // Loved by teams section images (IT + Sales from homepage)
  itIntegrations: "https://ironcladapp.com/wp-content/uploads/2025/10/HOMEPAGE-3D%402x-1.png",
  salesCrm: "https://ironcladapp.com/wp-content/uploads/2025/09/HOMEPAGE-3E%402x.webp",
};

function ArrowRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 12h12m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M10 8.5v7l6-3.5-6-3.5Z" fill="currentColor" />
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path
        d="M7 7h6v4H11v2h2v4H7V7Zm12 0h6v10h-6v-4h2v-2h-2V7ZM7 21h6v4H7v-4Zm12 0h6v4h-6v-4Z"
        fill={COLORS.green}
      />
    </svg>
  );
}

function Pill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "h-10 rounded-full px-5 text-[13px] font-medium transition-colors",
        "border",
        active
          ? "border-transparent bg-[#1C212B] text-white"
          : "border-[#E0DED8] bg-white text-[#1C212B] hover:bg-[#F7F6F3]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function MetricCard({
  color,
  label,
  value,
  lines,
  logoSrc,
  logoAlt,
}: {
  color: string;
  label: string;
  value: string;
  lines: string[];
  logoSrc: string;
  logoAlt: string;
}) {
  return (
    <div
      className="relative rounded-[34px] px-10 pb-10 pt-12 text-white shadow-[0_18px_60px_rgba(0,0,0,0.08)]"
      style={{ backgroundColor: color }}
    >
      <div
        className="inline-flex items-center rounded-full px-4 py-1 text-[12px] font-semibold tracking-[0.18em]"
        style={{ backgroundColor: COLORS.ink }}
      >
        {label}
      </div>

      <div className="mt-12 text-[92px] font-semibold leading-[0.95] tracking-[-0.04em]">
        {value}
      </div>

      <div className="mt-6 space-y-1 text-[16px] leading-6 text-white/95">
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>

      <div className="absolute bottom-10 left-10">
        <img src={logoSrc} alt={logoAlt} className="h-9 w-auto opacity-95" />
      </div>
    </div>
  );
}

/* -------------------------------- Loved mocks -------------------------------- */

function LegalOpsMock() {
  return (
    <div
      className="relative h-[420px] w-full rounded-[26px] p-10"
      style={{ backgroundColor: COLORS.green }}
    >
      {/* top card */}
      <div className="absolute left-10 top-10 w-[360px] rounded-[10px] bg-white p-5 shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-[#8C8F96]">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#A7AAB0]">
            <path
              d="M12 3v10m0 0 4-4m-4 4-4-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          WHEN TO APPROVE
        </div>

        <div className="mt-3 flex items-center justify-between rounded-[8px] border border-[#E7E7EA] bg-white px-4 py-3">
          <div className="text-[14px] font-medium text-[#1C212B]">Contract value &gt; $10,000</div>
          <svg width="18" height="18" viewBox="0 0 24 24" className="text-[#1C212B]">
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* second card + dropdown */}
      <div className="absolute left-10 top-[170px] w-[420px] rounded-[10px] bg-white p-5 shadow-[0_18px_50px_rgba(0,0,0,0.18)]">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-[#8C8F96]">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#A7AAB0]">
            <path
              d="M16 11c1.66 0 3-1.34 3-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Z"
              fill="currentColor"
            />
            <path
              d="M16 13c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4Z"
              fill="currentColor"
              opacity="0.35"
            />
          </svg>
          WHO CAN APPROVE
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-[8px] border border-[#E7E7EA] bg-white px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-[8px] border border-[#E7E7EA] bg-[#F6F6F7] px-3 py-2 text-[13px] font-medium text-[#1C212B]">
              <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#7C7F86]">
                <path
                  d="M16 11c1.66 0 3-1.34 3-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Z"
                  fill="currentColor"
                />
                <path
                  d="M16 13c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4Z"
                  fill="currentColor"
                  opacity="0.35"
                />
              </svg>
              Legal
              <span className="ml-1 text-[#8C8F96]">×</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[#8C8F96]">
            <span className="h-6 w-px bg-[#E7E7EA]" />
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
        </div>

        {/* dropdown */}
        <div className="mt-3 w-[320px] rounded-[10px] border border-[#E7E7EA] bg-white shadow-[0_14px_40px_rgba(0,0,0,0.10)]">
          <div className="px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#8C8F96]">
            GROUPS
          </div>
          <div className="border-t border-[#EFEFF2]" />
          <div className="px-0 py-1">
            <div className="flex items-center justify-between bg-[#F2F3F5] px-4 py-3 text-[14px] font-medium text-[#1C212B]">
              Procurement
              <div className="h-5 w-5 rounded-full border border-[#D8DBE0]" />
            </div>
            <div className="px-4 py-3 text-[14px] font-medium text-[#1C212B]">Finance</div>
            <div className="px-4 py-3 text-[14px] font-medium text-[#1C212B]">Compliance</div>
          </div>
        </div>

        {/* cursor */}
        <div className="absolute right-[78px] top-[148px] text-[#1C212B]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M6 2l12 10-7 1 1 7-3-6-4 4 1-16Z" fill="currentColor" opacity="0.95" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function GeneralCounselMock() {
  return (
    <div className="relative h-[420px] w-full rounded-[26px]" style={{ backgroundColor: COLORS.sand }}>
      {/* prompt card */}
      <div className="absolute left-1/2 top-1/2 w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-[12px] bg-white p-6 shadow-[0_18px_50px_rgba(0,0,0,0.16)]">
        <div className="text-[14px] leading-6 text-[#5B616B]">
          Build a table showing the tax treatment of stock options in Mexico, including at grant, exercise a
          <span className="ml-1 inline-block h-[16px] w-[2px] translate-y-[2px] bg-[#1C212B]" />
        </div>

        <button
          type="button"
          aria-label="Send"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: "#141822" }}
        >
          <ArrowRightIcon className="h-5 w-5 text-white" />
        </button>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-[8px] px-4 text-[13px] font-medium"
            style={{ background: "#EDEEF1", color: "#3C414A" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#6B7280]">
              <path
                d="M21 12.5V19a2 2 0 0 1-2 2H7a4 4 0 0 1 0-8h12a2 2 0 0 0 0-4H8a2 2 0 0 0-2 2v9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M17 12h0"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            Add files
          </button>

          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-[8px] px-4 text-[13px] font-medium"
            style={{ background: "#EDEEF1", color: "#3C414A" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#6B7280]">
              <path
                d="M7 8h10M7 12h6M7 16h8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            Prompt library
          </button>
        </div>
      </div>

      {/* small purple strip bottom-left */}
      <div
        className="absolute bottom-0 left-0 h-[10px] w-[110px] rounded-br-[10px]"
        style={{ background: "#8B5CF6" }}
      />
    </div>
  );
}

function ProcurementMock() {
  return (
    <div className="relative h-[420px] w-full rounded-[26px]" style={{ backgroundColor: COLORS.green }}>
      <div
        className="absolute left-1/2 top-1/2 h-[360px] w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[12px] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.16)]"
        style={{ border: "1px solid rgba(0,0,0,0.06)" }}
      >
        <div className="h-[48px]" style={{ background: COLORS.green }} />
        <div className="px-7 pt-5">
          <div className="text-[18px] font-semibold text-[#1C212B]">Upcoming deadlines</div>

          <div className="mt-3 flex items-center gap-2">
            <button className="h-8 w-8 rounded-full bg-[#F0F2F5] text-[#4A5059]" aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" className="mx-auto">
                <path
                  d="M18 6 6 18M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {["Stage", "Type", "Counterparty", "People", "Date", "All (2)"].map((x, i) => (
              <span
                key={x}
                className="inline-flex h-8 items-center rounded-full px-4 text-[12px] font-semibold"
                style={{
                  background: i === 0 ? "#1C212B" : "#F0F2F5",
                  color: i === 0 ? "white" : "#4A5059",
                }}
              >
                {x}
              </span>
            ))}

            <span className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F2F5] text-[#4A5059]">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between text-[11px] font-semibold tracking-[0.10em] text-[#6B7280]">
            <div>NAME</div>
            <div className="pr-2">STATUS</div>
          </div>

          <div className="mt-3 border-t border-[#E7E7EA]" />

          {[
            { name: "Software Agreement with 3degrees", pill: "Expiring - 65d", bg: "#FDE2E0", fg: "#D94841" },
            { name: "NDA with Getty's Goats", pill: "Evergreen", bg: "#DFF6E6", fg: "#2F886F" },
            { name: "Order form with S&W of Las Vegas, LLC", pill: "Auto-renewing - 25d", bg: "#FBE9CF", fg: "#B7791F" },
          ].map((r, idx) => (
            <div key={r.name} className={["py-4", idx === 2 ? "bg-[#F1F2F4] -mx-7 px-7" : ""].join(" ")}>
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-semibold text-[#3C414A]">{r.name}</div>
                <span
                  className="inline-flex items-center rounded-full px-4 py-2 text-[12px] font-semibold"
                  style={{ background: r.bg, color: r.fg }}
                >
                  {r.pill} <span className="ml-2 opacity-70">▾</span>
                </span>
              </div>
            </div>
          ))}

          <div className="mt-1 space-y-6 pb-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-3 w-[220px] rounded-full bg-[#E6E9EE]" />
                <div className="h-3 w-[150px] rounded-full bg-[#E6E9EE]" />
              </div>
            ))}
          </div>

          {/* cursor */}
          <div className="absolute left-[250px] top-[235px] text-[#1C212B]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M6 2l12 10-7 1 1 7-3-6-4 4 1-16Z" fill="currentColor" opacity="0.95" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

function LovedDots({ activeIndex, count }: { activeIndex: number; count: number }) {
  return (
    <div className="mt-7 flex items-center justify-center gap-[7px]">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="h-[5px] w-[5px] rounded-full"
          style={{ backgroundColor: i === activeIndex ? COLORS.green : "#D7D2C9" }}
        />
      ))}
    </div>
  );
}

function LovedIllustration({ tab }: { tab: DeptTab }) {
  if (tab === "Legal Ops") return <LegalOpsMock />;
  if (tab === "General Counsel") return <GeneralCounselMock />;
  if (tab === "Procurement") return <ProcurementMock />;

  if (tab === "IT") {
    return (
      <div className="w-full">
        <img
          src={ASSETS.itIntegrations}
          alt="Integrations illustration"
          className="h-[420px] w-full rounded-[26px] object-cover"
        />
      </div>
    );
  }

  // Sales
  return (
    <div className="w-full">
      <img
        src={ASSETS.salesCrm}
        alt="CRM illustration"
        className="h-[420px] w-full rounded-[26px] object-cover"
      />
    </div>
  );
}

function ReportCta() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-28">
      <div
        className="flex items-center justify-between overflow-hidden rounded-[44px] px-14 py-14"
        style={{ background: COLORS.reportPurple }}
      >
        <div>
          <div className="text-[28px] font-semibold leading-[1.12] text-white">
            2025 State of AI in
            <div className="font-serif italic font-medium text-white/95">Legal report</div>
          </div>

          <button
            type="button"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full px-5 text-[12px] font-semibold tracking-[0.10em]"
            style={{ background: "#141822", color: "white" }}
          >
            Download Now <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        {/* right circular visual (CSS-built, no external image needed) */}
        <div className="relative h-[160px] w-[280px]">
          <div className="absolute right-6 top-1/2 h-[150px] w-[150px] -translate-y-1/2 rounded-full bg-[#6B4A8E] shadow-[0_18px_60px_rgba(0,0,0,0.20)]" />
          <div className="absolute right-6 top-1/2 h-[150px] w-[150px] -translate-y-1/2 overflow-hidden rounded-full">
            <div className="relative h-full w-full">
              {/* tablet */}
              <div className="absolute left-1/2 top-1/2 h-[110px] w-[86px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] bg-[#0D0F14] shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
                <div className="absolute left-1/2 top-[10px] h-[6px] w-[28px] -translate-x-1/2 rounded-full bg-white/10" />
                <div className="absolute inset-[10px] rounded-[12px] bg-[linear-gradient(135deg,#0EA5E9,transparent_55%),linear-gradient(225deg,#34D399,transparent_55%),linear-gradient(180deg,#111827,#111827)]">
                  <div className="p-2">
                    <div className="text-[10px] font-semibold text-white/90">State of AI</div>
                    <div className="text-[10px] font-semibold text-[#34D399]">in Legal</div>
                  </div>
                  <div className="absolute right-2 top-2 h-8 w-8 rounded-[10px] bg-[radial-gradient(circle_at_35%_30%,#FBBF24,transparent_50%),radial-gradient(circle_at_65%_55%,#60A5FA,transparent_55%),radial-gradient(circle_at_45%_70%,#F472B6,transparent_55%)]" />
                </div>
              </div>

              {/* hands-ish shapes */}
              <div className="absolute left-[18px] top-[92px] h-[42px] w-[54px] rotate-[-16deg] rounded-[26px] bg-[#D5B39C] opacity-95" />
              <div className="absolute right-[14px] top-[92px] h-[42px] w-[54px] rotate-[16deg] rounded-[26px] bg-[#D5B39C] opacity-95" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Page component -------------------------------- */

export default function IroncladFullPageMock() {
  const [activeTab, setActiveTab] = useState<DeptTab>("Legal Ops");

  const tabCopy = useMemo(() => {
    const map: Record<DeptTab, { title: string; desc: string }> = {
      "Legal Ops": {
        title: "Scale results without\nscaling resources",
        desc:
          "Build automated processes so contracting can\nscale efficiently. Give your team visibility into the\nentire contract process so they can better\nsupport business growth.",
      },
      "General Counsel": {
        title: "Accelerate growth without\nincreasing risk",
        desc:
          "Manage your contracts more efficiently with software\nthat streamlines processes, reduces legal risk, and helps\nyour team support business goals faster.",
      },
      Procurement: {
        title: "Drive strategic cost savings\nwith more visibility",
        desc:
          "Get a clear view of all your contracts to control costs\nand reduce risk. Track what suppliers owe you and what\nyou’ve negotiated to make sure you’re getting the\nsavings you agreed to.",
      },
      IT: {
        title: "Drive adoption across your\nentire contracting tech stack",
        desc:
          "Work within your current systems to handle contracts from\nstart to finish. Easy to buy, set up, and maintain while\nkeeping your data secure and meeting compliance\nrequirements.",
      },
      Sales: {
        title: "Create and sign contracts\ndirectly in your CRM",
        desc:
          "Generate, negotiate, and execute contracts without ever\nleaving your favorite tools. Close deals faster and reach\nyour sales targets sooner.",
      },
    };
    return map[activeTab];
  }, [activeTab]);

  const tabs: DeptTab[] = ["Legal Ops", "General Counsel", "Procurement", "IT", "Sales"];
  const activeIndex = tabs.indexOf(activeTab);

  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.bg, color: COLORS.ink }}>
      {/* Top announcement bar */}
      <div className="w-full" style={{ backgroundColor: COLORS.ink }}>
        <div className="mx-auto flex max-w-[1240px] items-center justify-center gap-3 px-6 py-3 text-[13px] text-white/90">
          <span className="hidden sm:inline">
            Ironclad named a Leader in the Gartner® Magic Quadrant™ for CLM 2025
          </span>
          <span className="hidden sm:inline text-white/45">|</span>
          <a href="#" className="inline-flex items-center gap-2 text-white">
            Get the Report <ArrowRightIcon className="h-4 w-4" />
          </a>
          <button
            type="button"
            aria-label="Close announcement"
            className="ml-auto text-white/65 hover:text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6 6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Header */}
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

      {/* Hero */}
      <section className="mx-auto max-w-[1240px] px-6 pb-20 pt-10">
        <div className="text-center">
          <div className="text-[18px] font-medium" style={{ color: COLORS.green }}>
            AI Contract Lifecycle Management
          </div>

          <h1 className="mx-auto mt-6 max-w-[980px] text-[72px] font-semibold leading-[0.96] tracking-[-0.04em] sm:text-[88px]">
            <span className="block">Keep Contracts Moving,</span>
            <span className="block">
              <span className="font-serif italic" style={{ color: COLORS.green }}>
                and Business Growing
              </span>
            </span>
          </h1>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-3 rounded-full px-8 text-[14px] font-semibold text-white"
              style={{ backgroundColor: COLORS.green }}
            >
              Request Demo <ArrowRightIcon className="h-5 w-5" />
            </button>

            <button
              type="button"
              className="inline-flex h-12 items-center justify-center gap-3 rounded-full border border-[#1C212B] bg-white px-8 text-[14px] font-semibold"
            >
              <PlayIcon className="h-5 w-5" />
              Watch Overview
            </button>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="mx-auto max-w-[1240px] px-6 pb-24">
        <h2 className="text-center text-[58px] font-semibold leading-[1.0] tracking-[-0.04em] sm:text-[72px]">
          Faster deals, fewer surprises, and{" "}
          <span className="font-serif italic">measurable value</span>
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-4">
          <MetricCard
            color={COLORS.green}
            label="ACCELERATION"
            value="75%"
            lines={["reduction in contracting", "time"]}
            logoSrc={ASSETS.hormelLogo}
            logoAlt="Hormel"
          />
          <MetricCard
            color={COLORS.purple}
            label="ADOPTION"
            value="99%"
            lines={["adoption rate within the", "first 71 days"]}
            logoSrc={ASSETS.calmLogo}
            logoAlt="Calm"
          />
          <MetricCard
            color={COLORS.orange}
            label="OPTIMIZATION"
            value="70%"
            lines={["reduction in contracting", "costs"]}
            logoSrc={ASSETS.bitmovinLogo}
            logoAlt="Bitmovin"
          />
          <MetricCard
            color={COLORS.blue}
            label="EFFICIENCY"
            value="1k+"
            lines={["contract templates", "consolidated in 3 months"]}
            logoSrc={ASSETS.orangetheoryLogo}
            logoAlt="Orangetheory Fitness"
          />
        </div>

        {/* badges row */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-10">
          <img src={ASSETS.badge3D} alt="Badge" className="h-16 w-auto" />
          <img src={ASSETS.badge3A} alt="Badge" className="h-16 w-auto" />
          <img src={ASSETS.badge3B} alt="Badge" className="h-16 w-auto" />
          <img src={ASSETS.badge3C} alt="Badge" className="h-16 w-auto" />
          <img
            src={ASSETS.badgePeerInsights}
            alt="Gartner Peer Insights Customers’ Choice 2023"
            className="h-16 w-auto"
          />
        </div>
      </section>

      {/* Workflow */}
      <section className="mx-auto max-w-[1240px] px-6 pb-28">
        <div className="rounded-[56px] bg-white px-8 py-20 shadow-[0_30px_90px_rgba(0,0,0,0.06)] sm:px-16">
          <h2 className="text-center text-[52px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[66px]">
            All things contracts, all in{" "}
            <span className="font-serif italic">one place</span>
          </h2>

          <div className="mt-14 flex items-center justify-center">
            <img
              src={ASSETS.workflow}
              alt="Ironclad workflow"
              className="w-full max-w-[980px]"
            />
          </div>
        </div>
      </section>

      {/* Analyst section */}
      <section className="mx-auto max-w-[1240px] px-6 pb-28">
        <h2 className="text-center text-[54px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[66px]">
          Proven, vetted <span className="font-serif italic">industry leader</span>
        </h2>
        <p className="mx-auto mt-4 max-w-[820px] text-center text-[14px] leading-6 text-[#4A5059]">
          Ironclad is proud to be recognized by industry analysts for intelligent contract management that drives results
          across the enterprise.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Gartner */}
          <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.08)]">
            <div className="relative h-[230px]">
              <img src={ASSETS.gartnerPhoto} alt="Gartner" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/35" />
              <div className="absolute left-0 top-0 flex h-full w-full items-center justify-center">
                <img src={ASSETS.gartnerLogo} alt="Gartner" className="h-10 w-auto opacity-95" />
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="text-[18px] font-semibold tracking-[-0.01em]">Named a Leader by Gartner</div>
            </div>
          </div>

          {/* Forrester */}
          <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.08)]">
            <div className="relative h-[230px]">
              <img src={ASSETS.forresterPhoto} alt="Forrester" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute left-0 top-0 flex h-full w-full items-start justify-center pt-10">
                <img src={ASSETS.forresterLogo} alt="Forrester" className="h-9 w-auto opacity-95" />
              </div>
            </div>

            <div className="px-8 py-8">
              <div className="text-[18px] font-semibold tracking-[-0.01em]">Named a Leader by Forrester</div>
              <p className="mt-3 text-[13px] leading-6 text-[#4A5059]">
                Ironclad has been positioned in the Leaders category in The Forrester Wave™: Contract Lifecycle
                Management Platforms, Q1 2025.
              </p>

              <button
                type="button"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-[0.18em]"
                style={{ backgroundColor: COLORS.soft, color: COLORS.ink }}
              >
                GET THE REPORT <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Hackett */}
          <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_20px_70px_rgba(0,0,0,0.08)]">
            <div className="relative h-[230px]">
              <img src={ASSETS.hackettPhoto} alt="Hackett" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-black/35" />
              <div className="absolute left-0 top-0 flex h-full w-full items-center justify-center">
                <img src={ASSETS.hackettLogo} alt="The Hackett Group" className="h-9 w-auto opacity-95" />
              </div>
            </div>
            <div className="px-8 py-8">
              <div className="text-[18px] font-semibold tracking-[-0.01em]">Named a Leader by Hackett</div>
            </div>
          </div>
        </div>
      </section>

      {/* Loved by teams (tabs) */}
      <section className="mx-auto max-w-[1240px] px-6 pb-16">
        <h2 className="text-center text-[52px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[64px]">
          Contract management that teams{" "}
          <span className="font-serif italic">actually love</span>
        </h2>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {tabs.map((t) => (
            <Pill key={t} active={t === activeTab} onClick={() => setActiveTab(t)}>
              {t}
            </Pill>
          ))}
        </div>

        <div className="mt-10 rounded-[56px] bg-white p-10 shadow-[0_30px_90px_rgba(0,0,0,0.06)] sm:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            {/* Left copy */}
            <div className="pl-2">
              <h3 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[44px]">
                {tabCopy.title.split("\n").map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h3>

              <p className="mt-5 whitespace-pre-line text-[14px] leading-6 text-[#4A5059]">
                {tabCopy.desc}
              </p>

              <button
                type="button"
                className="mt-8 inline-flex h-10 items-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-[0.18em]"
                style={{ backgroundColor: COLORS.soft, color: COLORS.ink }}
              >
                LEARN MORE <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Right visual */}
            <LovedIllustration tab={activeTab} />
          </div>
        </div>

        <LovedDots activeIndex={activeIndex} count={tabs.length} />
      </section>

      {/* Report CTA (added) */}
      <ReportCta />

      {/* Spacer bottom */}
      <div className="h-16" />
    </div>
  );
}
