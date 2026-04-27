import React from "react";
import {
  Gavel,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import {
  EVICTION_COUPON_CODE,
  EVICTION_PROMO_LONG_DATE,
} from "@/constants/promo";

// Secondary features grid — all except Eviction
// const items = [
//   { title: "Lease Review", desc: "Upload and get a structured review in minutes.", icon: Sparkles },
//   { title: "Lease Draft", desc: "Generate and refine lease drafts with guided steps.", icon: PencilRuler },
//   { title: "Estoppels", desc: "Create, review, and finalize estoppel certificates.", icon: FileText },
//   { title: "Assignments / Amendments", desc: "Track revisions and key obligations clearly.", icon: Scale },
//   { title: "Commercial / Residential", desc: "Support multiple lease types and scenarios.", icon: Building2 },
//   { title: "Legal Notices", desc: "Generate and send compliant legal notice documents.", icon: Shield },
// ];

// function MoreComingSoon() {
//   return (
//     <div className="mt-10">
//       <div
//         className="
//           relative overflow-hidden rounded-3xl border border-black/10 bg-white
//           px-6 py-5 shadow-[0_12px_32px_rgba(0,0,0,0.04)]
//         "
//       >
//         <div
//           aria-hidden
//           className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(45,142,239,0.12),transparent_55%)]"
//         />

//         <div className="relative flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
//           <div className="flex items-center gap-3">
//             <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2d8eef]/10">
//               <Sparkles className="h-5 w-5 text-[#2d8eef]" />
//             </div>
//             <div>
//               <div className="text-[16px] font-semibold text-[#1C232B]">
//                 More coming soon...
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

export function WorkflowSection() {
  return (
    <section id="features" className="mx-auto max-w-[1240px] px-6 pb-24">
      <div className="rounded-[48px] bg-white px-8 py-16 shadow-[0_30px_90px_rgba(0,0,0,0.06)] sm:px-16">
        <h2 className="text-center text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[62px]">
          Features built for{" "}
          <span className="font-serif italic text-[#2d8eef]">real workflows</span>
        </h2>

        {/* ── Eviction hero card (promoted above the grid) ── */}
        <div className="mt-12 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a6fd4] to-[#2d8eef] p-8 sm:p-10 text-white shadow-[0_20px_60px_rgba(45,142,239,0.30)]">
          {/* Background texture */}
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-10"
            style={{ backgroundImage: "radial-gradient(circle at 70% 30%, #fff 0%, transparent 60%)" }}
          />

          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex-1">
              {/* Free badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white mb-4 ring-1 ring-white/30">
                <span className="h-1.5 w-1.5 rounded-full bg-green-300 animate-pulse" />
                Free this week · {EVICTION_COUPON_CODE}
              </div>

              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <Gavel className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em]">
                  Evictions
                </h3>
              </div>

              <p className="text-white/80 text-[15px] leading-6 max-w-[560px] mb-5">
                Generate a Texas-compliant eviction notice and complete the guided workflow in minutes.
                Ready-to-file documents — no attorney required.
              </p>

              {/* Bullet points */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                {[
                  "Texas-compliant notices",
                  "Guided step-by-step workflow",
                  "Ready-to-file documents",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-[13px] text-white/90">
                    <CheckCircle2 className="h-4 w-4 text-green-300 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="flex-shrink-0">
              <Link href="/auth/signup">
                <button
                  type="button"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-white text-[#1a6fd4] px-7 py-3.5 text-[15px] font-bold shadow-[0_8px_24px_rgba(0,0,0,0.15)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-0.5"
                >
                  Start free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </Link>
              <p className="mt-2 text-[11px] text-white/60 text-center">
                Ends {EVICTION_PROMO_LONG_DATE}
              </p>
            </div>
          </div>
        </div>

        {/* ── Secondary features grid ── */}
      
{/* 
        <MoreComingSoon /> */}
      </div>
    </section>
  );
}
