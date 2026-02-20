"use client";

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { AppDispatch, RootState } from "@/redux/store";
import { clearCurrentRenewal } from "@/redux/slices/reminderSlice";
import { StatusBadge } from "@/components/dashboard/amendments/components/StatusBadge";

// ─── Timeline Event ────────────────────────────────────────────────────────────

interface TimelineEvent {
  label: string;
  detail: string;
  time: string;
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    label: "Assignment.eSign.Executed",
    detail: "System — Executed via simulation.",
    time: "26/09/2025, 17:52:16",
  },
  {
    label: "Assignment.Consent.Sent",
    detail: "You — Consent package dispatched.",
    time: "26/09/2025, 17:52:12",
  },
  {
    label: "Assignment.Review.Completed",
    detail: "You",
    time: "26/09/2025, 17:52:09",
  },
  {
    label: "Assignment.Review.Entered",
    detail: "You",
    time: "26/09/2025, 17:52:05",
  },
  {
    label: "Assignment.eSign.Executed",
    detail: "System — Executed via simulation.",
    time: "26/09/2025, 00:33:51",
  },
];

// ─── Amendment PDF Row ─────────────────────────────────────────────────────────

interface AmendmentPDFRowProps {
  url: string;
}

const AmendmentPDFRow: React.FC<AmendmentPDFRowProps> = ({ url }) => (
  <a
    href={url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
  >
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
    Amendment PDF
  </a>
);

// ─── Main Page ─────────────────────────────────────────────────────────────────

const ExecutedDetail: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { currentRenewal } = useSelector((s: RootState) => s.renewal);

  const handleFinish = () => {
    dispatch(clearCurrentRenewal( ));
    router.push("/dashboard/renewal");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-4">
        {/* ── Header card ─────────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-base font-semibold text-gray-900">Renewal</h1>
              <p className="text-sm text-gray-500 max-w-lg">
                Download the executed agreement and certificate. Lease version
                bumped automatically and stored in Lease Folder → Assignments.
              </p>
            </div>
            <StatusBadge status="Executed" />
          </div>
        </div>

        {/* ── Amendment block ──────────────────────────────────────────────── */}
        {currentRenewal?.Doc_url && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
            <AmendmentPDFRow url={currentRenewal.Doc_url} />

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="text-blue-500 text-base">↺</span>
                <span>Responsibility Transfer Date:</span>
                <span className="font-medium">2028-01-01</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <span className="text-blue-500 text-base">↺</span>
                <span>Notice Addresses Updated For All Parties.</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Timeline & Audit ─────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">
          <p className="text-sm font-semibold text-gray-900">
            Timeline &amp; Audit
          </p>

          {currentRenewal?.Doc_url && (
            <AmendmentPDFRow url={currentRenewal.Doc_url} />
          )}

          <div className="space-y-4">
            {TIMELINE_EVENTS.map((event, i) => (
              <div key={i} className="space-y-0.5">
                <p className="text-sm font-medium text-gray-800">
                  {event.label}
                </p>
                <p className="text-xs text-gray-400">
                  {event.time} • {event.detail}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 pt-2 border-t border-gray-100">
            Lease version incremented. View history in Lease Folder →
            Amendments.
          </p>
        </div>

        {/* ── Footer action ─────────────────────────────────────────────────── */}
        <div className="flex justify-end">
          <button
            onClick={handleFinish}
            className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Finish
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutedDetail;