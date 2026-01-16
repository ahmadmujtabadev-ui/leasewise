import React, { useMemo } from "react";

import { COLORS, DeptTab } from "@/constants/homepage";
import { GeneralCounselMock, ITMock, LegalOpsMock, ProcurementMock, SalesMock } from "./LovedMocks";
import { Pill } from "./Pill";
import { ArrowRightIcon } from "./Icons";

interface LovedSectionProps {
  activeTab: DeptTab;
  setActiveTab: (tab: DeptTab) => void;
}

function LovedIllustration({ tab }: { tab: DeptTab }) {
  if (tab === "Legal Ops") return <LegalOpsMock />;
  if (tab === "General Counsel") return <GeneralCounselMock />;
  if (tab === "Procurement") return <ProcurementMock />;
  if (tab === "IT") return <ITMock />;
  return <SalesMock />;
}

function LovedDots({ activeIndex, count }: { activeIndex: number; count: number }) {
  return (
    <div className="mt-7 flex items-center justify-center gap-[7px]">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="h-[5px] w-[5px] rounded-full"
          style={{ backgroundColor: i === activeIndex ? COLORS.primary : "#D7D2C9" }}
        />
      ))}
    </div>
  );
}

export function LovedSection({ activeTab, setActiveTab }: LovedSectionProps) {
  const tabs: DeptTab[] = ["Legal Ops", "General Counsel", "Procurement", "IT", "Sales"];
  const activeIndex = tabs.indexOf(activeTab);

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
          "Get a clear view of all your contracts to control costs\nand reduce risk. Track what suppliers owe you and what\nyou've negotiated to make sure you're getting the\nsavings you agreed to.",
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

  return (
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

          <LovedIllustration tab={activeTab} />
        </div>
      </div>

      <LovedDots activeIndex={activeIndex} count={tabs.length} />
    </section>
  );
}