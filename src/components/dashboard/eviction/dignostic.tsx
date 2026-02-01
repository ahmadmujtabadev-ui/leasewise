/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useMemo, useState } from "react";

type EvictionLike = any;

const badge = (level: string) => {
  switch (level) {
    case "success":
      return "bg-green-100 text-green-700 border-green-200";
    case "error":
      return "bg-red-100 text-red-700 border-red-200";
    case "warn":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    default:
      return "bg-blue-100 text-blue-700 border-blue-200";
  }
};

const yesNo = (v: any) => (v ? "Yes" : "No");

export function EvictionDebugPanel(props: {
  evictionId?: string;
  eviction?: EvictionLike | null;
  loading?: any;
  error?: any;
  entries: { ts: string; level: string; label: string; detail?: string }[];
}) {
  const { evictionId, eviction, loading, error, entries } = props;
  const [open, setOpen] = useState(true);

  const servedIso = eviction?.days_counter || eviction?.even_date || eviction?.date || "";
  const noticeDays = eviction?.leaseData?.Notice_days ?? eviction?.days ?? "";
  const petitionUrl =
    eviction?.eviction_petition_url ??
    eviction?.petition_url ??
    eviction?.cure?.petition_url ??
    null;

  const petitionUpdated =
    eviction?.eviction_petition_updated ??
    eviction?.petition_updated ??
    eviction?.cure?.petition_updated ??
    false;

  const serverLogCount = Array.isArray(eviction?.log) ? eviction.log.length : 0;

  const keyRows = useMemo(
    () => [
      { k: "Eviction ID", v: evictionId || "-" },
      { k: "Status", v: eviction?.status || "-" },
      { k: "Remaining days", v: typeof eviction?.remaining_days === "number" ? eviction.remaining_days : "-" },
      { k: "Served date", v: servedIso ? new Date(servedIso).toLocaleDateString("en-US") : "-" },
      { k: "Notice days", v: noticeDays || "-" },
      { k: "Petition updated", v: yesNo(petitionUpdated) },
      { k: "Petition URL", v: petitionUrl ? "Available" : "Missing" },
      { k: "Proof of service", v: eviction?.proof_of_service ? "Available" : "Missing" },
      { k: "Lease PDF", v: eviction?.lease_url ? "Available" : "Missing" },
      { k: "Server log entries", v: String(serverLogCount) },
      { k: "Updated", v: eviction?.updated_at ? new Date(eviction.updated_at).toLocaleString("en-US") : "-" },
    ],
    [evictionId, eviction, servedIso, noticeDays, petitionUpdated, petitionUrl, serverLogCount]
  );

  return (
    <div className="mt-6 border border-gray-200 rounded-lg bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div>
          <p className="text-sm font-semibold text-gray-900">Diagnostics</p>
          <p className="text-xs text-gray-500">
            Only key state + request lifecycle (no raw payload dump)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-sm px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50"
        >
          {open ? "Hide" : "Show"}
        </button>
      </div>

      {open && (
        <div className="p-4 space-y-4">
          {/* Key Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {keyRows.map((row) => (
              <div key={row.k} className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
                <span className="text-xs text-gray-500">{row.k}</span>
                <span className="text-sm font-medium text-gray-900">{row.v}</span>
              </div>
            ))}
          </div>

          {/* Loading/Error Summary */}
          <div className="rounded-md border border-gray-200 p-3">
            <div className="flex flex-wrap gap-2">
              {loading?.getEvictionById && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("info")}`}>Fetching…</span>
              )}
              {loading?.cure && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("info")}`}>Generating cure…</span>
              )}
              {loading?.submitStep3 && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("info")}`}>Submitting step 3…</span>
              )}

              {error?.getEvictionById && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("error")}`}>Fetch error</span>
              )}
              {error?.cure && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("error")}`}>Cure error</span>
              )}
              {error?.submitStep3 && (
                <span className={`text-xs px-2 py-1 rounded border ${badge("error")}`}>Step 3 error</span>
              )}
            </div>

            {(error?.getEvictionById || error?.cure || error?.submitStep3) && (
              <div className="mt-2 text-xs text-red-700 space-y-1">
                {error?.getEvictionById ? <div>Fetch: {String(error.getEvictionById)}</div> : null}
                {error?.cure ? <div>Cure: {String(error.cure)}</div> : null}
                {error?.submitStep3 ? <div>Step 3: {String(error.submitStep3)}</div> : null}
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="rounded-md border border-gray-200 p-3">
            <p className="text-sm font-semibold text-gray-900 mb-2">Lifecycle</p>

            {entries.length === 0 ? (
              <p className="text-xs text-gray-500">No events yet.</p>
            ) : (
              <ul className="space-y-2">
                {entries.slice(0, 10).map((e, idx) => (
                  <li key={`${e.ts}-${idx}`} className="flex items-start gap-2">
                    <span className="text-[11px] text-gray-500 w-[70px] shrink-0">{e.ts}</span>
                    <span className={`text-[11px] px-2 py-0.5 rounded border ${badge(e.level)} shrink-0`}>
                      {e.level}
                    </span>
                    <div className="text-xs text-gray-800">
                      <span className="font-medium">{e.label}</span>
                      {e.detail ? <span className="text-gray-500"> — {e.detail}</span> : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

=          <div className="rounded-md border border-gray-200 p-3">
            <p className="text-sm font-semibold text-gray-900 mb-2">Server log</p>
            {serverLogCount === 0 ? (
              <p className="text-xs text-gray-500">No server logs.</p>
            ) : (
              <pre className="text-xs bg-gray-50 border border-gray-200 rounded p-2 overflow-auto max-h-48">
                {JSON.stringify(eviction.log.slice(-5), null, 2)}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
