import { ASSETS } from "@/constants/homepage";
import React from "react";

export function WorkflowSection() {
  return (
    <section className="mx-auto max-w-[1240px] px-6 pb-28">
      <div className="rounded-[56px] bg-white px-8 py-20 shadow-[0_30px_90px_rgba(0,0,0,0.06)] sm:px-16">
        <h2 className="text-center text-[52px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[66px]">
          AI Leases, all in{" "}
          <span className="font-serif italic text-[#2d8eef]">one place</span>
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
  );
}