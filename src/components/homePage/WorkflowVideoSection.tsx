import React, { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Pencil,
  FolderOpen,
  ClipboardList,
  Scale,
  Gavel,
  PenTool,
  HardDrive,
  CreditCard,
  Bell,
  ChevronDown,
} from "lucide-react";

type WorkflowKey =
  | "dashboard"
  | "loi"
  | "draft-lease"
  | "lease-review"
  | "assignments"
  | "amendments"
  | "legal-notices"
  | "e-estoppel"
  | "e-signature"
  | "storage"
  | "billing-plan"
  | "renewal-reminder"
  | "eviction"
  | "demand-letter";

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
    {
      key: "lease-review",
      label: "Lease Review",
      description: "Upload a lease and see issues highlighted in minutes.",
      icon: FileText,
      videoSrc: "/videos/lease-review.mp4",
    },
    {
      key: "draft-lease",
      label: "Draft Lease",
      description: "Generate and refine a draft with guided steps.",
      icon: Pencil,
      videoSrc: "/videos/draft-lease.mp4",
    },
    {
      key: "loi",
      label: "LOI",
      description: "Create and export LOIs quickly with clear fields.",
      icon: ClipboardList,
      videoSrc: "/videos/FAIR_LOI_Walkthrough_v2_FINAL.mp4",
    },
    {
      key: "assignments",
      label: "Assignments",
      description: "Handle assignment workflow with structured inputs.",
      icon: FolderOpen,
      videoSrc: "/videos/assignments.mp4",
    },
    {
      key: "amendments",
      label: "Amendments",
      description: "Manage amendments with trackable steps.",
      icon: Scale,
      videoSrc: "/videos/amendments.mp4",
    },
    {
      key: "legal-notices",
      label: "Legal Notices",
      description: "Generate notices with consistent templates.",
      icon: Gavel,
      videoSrc: "/videos/legal-notices.mp4",
    },
    {
      key: "e-estoppel",
      label: "E-Estoppel",
      description: "Prepare and manage estoppel workflows.",
      icon: FileText,
      videoSrc: "/videos/e-estoppel.mp4",
    },
    {
      key: "e-signature",
      label: "E-Signature",
      description: "Collect signatures and finalize documents.",
      icon: PenTool,
      videoSrc: "/videos/e-signature.mp4",
    },
    {
      key: "dashboard",
      label: "Dashboard",
      description: "Overview of workflows and recent activity.",
      icon: LayoutDashboard,
      videoSrc: "/videos/dashboard.mp4",
    },
    {
      key: "storage",
      label: "Storage",
      description: "Manage uploaded files and completed documents.",
      icon: HardDrive,
      videoSrc: "/videos/storage.mp4",
    },
    {
      key: "billing-plan",
      label: "Billing & Plan",
      description: "Plans, add-ons, and usage.",
      icon: CreditCard,
      videoSrc: "/videos/billing-plan.mp4",
    },
    {
      key: "renewal-reminder",
      label: "Renewal Reminder",
      description: "Set reminders to avoid missed renewals.",
      icon: Bell,
      videoSrc: "/videos/renewal-reminder.mp4",
    },
    {
      key: "demand-letter",
      label: "Demand Letter",
      description: "Generate a demand letter workflow.",
      icon: FileText,
      videoSrc: "/videos/demand-letter.mp4",
    },
    {
      key: "eviction",
      label: "Eviction",
      description: "Eviction workflow walkthrough.",
      icon: Gavel,
      videoSrc: "/videos/FAIR_Eviction_Walkthrough_v2026-05-04 (1).mp4",
    },
  ];

  // ✅ Eviction is now the default selected workflow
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
              Select a feature to preview how the workflow works end-to-end.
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
