import { ASSETS, COLORS } from "@/constants/homepage";
import React from "react";

export function LegalOpsMock() {
  return (
    <div
      className="relative h-[420px] w-full rounded-[26px] p-10"
      style={{ backgroundColor: COLORS.primary }}
    >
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

        <div className="absolute right-[78px] top-[148px] text-[#1C212B]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M6 2l12 10-7 1 1 7-3-6-4 4 1-16Z" fill="currentColor" opacity="0.95" />
          </svg>
        </div>
      </div>
    </div>
  );
}

export function GeneralCounselMock() {
  return (
    <div className="relative h-[420px] w-full rounded-[26px]" style={{ backgroundColor: COLORS.sand }}>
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
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none">
            <path
              d="M5 12h12m0 0-5-5m5 5-5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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

      <div
        className="absolute bottom-0 left-0 h-[10px] w-[110px] rounded-br-[10px]"
        style={{ background: "#8B5CF6" }}
      />
    </div>
  );
}

export function ProcurementMock() {
  return (
    <div className="relative h-[420px] w-full rounded-[26px]" style={{ backgroundColor: COLORS.primary }}>
      <div
        className="absolute left-1/2 top-1/2 h-[360px] w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[12px] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.16)]"
        style={{ border: "1px solid rgba(0,0,0,0.06)" }}
      >
        <div className="h-[48px]" style={{ background: COLORS.primary }} />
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

export function ITMock() {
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

export function SalesMock() {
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