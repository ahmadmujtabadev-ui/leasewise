import React, { useEffect, useRef, useState } from "react";
import {
//   LayoutDashboard,
//   FileText,
//   Pencil,
//   FolderOpen,
//   ClipboardList,
//   Scale,
  Gavel,
//   PenTool,
//   HardDrive,
//   CreditCard,
//   Bell,
  ChevronDown,
//   Mail,
} from "lucide-react";

type WorkflowKey =
  | "eviction"
  | "demand-letter"
  | "lease-review"
  | "draft-lease"
  | "loi"
  | "assignments"
  | "amendments"
  | "legal-notices"
  | "e-estoppel"
  | "e-signature"
  | "dashboard"
  | "storage"
  | "billing-plan"
  | "renewal-reminder";

type WorkflowVideo = {
  key: WorkflowKey;
  label: string;
  description: string;
  icon: React.ElementType;
  videoSrc: string;
};

export function WorkflowVideoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const workflows: WorkflowVideo[] = [
    // ✅ Eviction is FIRST in the list and default selected
    {
      key: "eviction",
      label: "Eviction",
      description: "Texas-compliant eviction notices and guided workflow — ready-to-file documents.",
      icon: Gavel,
      videoSrc: "/videos/FAIR_Eviction_Walkthrough_v2026-05-04 (1).mp4",
    },
  ];

  // ✅ Eviction is now the default selected workflow AND first in the dropdown
  const [selectedKey, setSelectedKey] = useState<WorkflowKey>("eviction");
  const selected = workflows.find((w) => w.key === selectedKey) ?? workflows[0];
  const SelectedIcon = selected.icon;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const keepVideoMuted = () => {
      video.muted = true;
      video.volume = 0;
    };

    keepVideoMuted();
    video.addEventListener("volumechange", keepVideoMuted);

    return () => {
      video.removeEventListener("volumechange", keepVideoMuted);
    };
  }, [selected.videoSrc]);

  return (
    <section id="how-it-works" className="w-full py-10">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="rounded-[44px] bg-white p-6 shadow-[0_14px_32px_rgba(0,0,0,0.06)] ring-1 ring-black/5 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-[36px] font-semibold tracking-[-0.04em] text-[#1C232B] sm:text-[52px]">
              Watch a workflow overview
            </h2>

            <p className="mt-3 max-w-[860px] text-[14px] leading-6 text-[#4A5059] sm:text-[16px]">
              Select a feature to preview how the workflow works end-to-end. Start with the free eviction demo below.
            </p>

            {/* Dropdown */}
            <div className="mt-7 w-full max-w-[560px] text-left">
              <label className="mb-2 block text-[12px] font-semibold tracking-[0.12em] text-[#1C232B]">
                FEATURE WORKFLOW
              </label>

              <div className="relative">
                <select
                  value={selectedKey}
                  onChange={(e) => setSelectedKey(e.target.value as WorkflowKey)}
                  className="w-full appearance-none rounded-2xl border border-black/10 bg-white px-5 py-4 pr-12 text-[14px] font-medium text-[#1C232B] shadow-sm focus:outline-none focus:ring-2 focus:ring-black/10"
                >
                  {workflows.map((w) => (
                    <option key={w.key} value={w.key}>
                      {w.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#1C232B]/70" />
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[#F6F7FB] p-4">
                <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-white ring-1 ring-black/5">
                  <SelectedIcon className="h-5 w-5 text-[#1C232B]" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-[#1C232B]">{selected.label}</div>
                  <div className="mt-0.5 text-[13px] leading-5 text-[#4A5059]">{selected.description}</div>
                </div>
              </div>
            </div>

            {/* Video */}
            <div className="mt-8 w-full">
              <div className="overflow-hidden rounded-3xl bg-black shadow-[0_18px_60px_rgba(0,0,0,0.12)]">
                <video
                  ref={videoRef}
                  key={selected.videoSrc}
                  className="w-full"
                  controls
                  autoPlay
                  muted
                  preload="auto"
                  // On mobile show the short looping eviction preview
                  loop={selectedKey === "eviction"}
                >
                  <source src={selected.videoSrc} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="mt-3 text-[13px] text-[#4A5059]">
                Now playing: <span className="font-semibold text-[#1C232B]">{selected.label}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
