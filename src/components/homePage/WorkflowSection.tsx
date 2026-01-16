import React from "react";
import {
  FileText,
  Sparkles,
  Scale,
  Shield,
  PencilRuler,
  Building2,
} from "lucide-react";

const items = [
  { title: "Lease Review", desc: "Upload and get a structured review in minutes.", icon: Sparkles },
  { title: "Lease Draft", desc: "Generate and refine lease drafts with guided steps.", icon: PencilRuler },
  { title: "Estoppels", desc: "Create, review, and finalize estoppel certificates.", icon: FileText },
  { title: "Evictions", desc: "Generate notices and stay organized through the workflow.", icon: Shield },
  { title: "Assignments / Amendments", desc: "Track revisions and key obligations clearly.", icon: Scale },
  { title: "Commercial / Residential", desc: "Support multiple lease types and scenarios.", icon: Building2 },
];

function MoreComingSoon() {
  return (
    <div className="mt-10">
      <div
        className="
          relative overflow-hidden rounded-3xl border border-black/10 bg-white
          px-6 py-5 shadow-[0_12px_32px_rgba(0,0,0,0.04)]
        "
      >
        {/* subtle background accent */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(45,142,239,0.12),transparent_55%)]"
        />

        <div className="relative flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2d8eef]/10">
              <Sparkles className="h-5 w-5 text-[#2d8eef]" />
            </div>
            <div>
              <div className="text-[16px] font-semibold text-[#1C232B]">
                More coming soon...
              </div>
              {/* <div className="mt-1 text-[14px] leading-6 text-[#4A5059]">
                We’re actively shipping new modules and improvements—stay tuned.
              </div> */}
            </div>
          </div>

          {/* <div className="inline-flex items-center gap-2 rounded-2xl bg-black/5 px-4 py-2 text-[13px] font-medium text-[#1C232B]">
            View roadmap <ArrowRight className="h-4 w-4" />
          </div> */}
        </div>
      </div>
    </div>
  );
}

export function WorkflowSection() {
  return (
    <section id="features" className="mx-auto max-w-[1240px] px-6 pb-24">
      <div className="rounded-[48px] bg-white px-8 py-16 shadow-[0_30px_90px_rgba(0,0,0,0.06)] sm:px-16">
        <h2 className="text-center text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[62px]">
          Features built for{" "}
          <span className="font-serif italic text-[#2d8eef]">real workflows</span>
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x) => {
            const Icon = x.icon;
            return (
              <div
                key={x.title}
                className="rounded-3xl border border-black/10 bg-white p-6 shadow-[0_12px_32px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/5">
                    <Icon className="h-5 w-5 text-[#1C232B]" />
                  </div>
                  <div className="text-[16px] font-semibold text-[#1C232B]">
                    {x.title}
                  </div>
                </div>
                <div className="mt-3 text-[14px] leading-6 text-[#4A5059]">
                  {x.desc}
                </div>
              </div>
            );
          })}
        </div>

        <MoreComingSoon />
      </div>
    </section>
  );
}
