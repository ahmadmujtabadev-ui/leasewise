import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEvictionByIdAsync } from "@/services/evicton/asyncthunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

type EvictionIdSource = {
  eviction_id?: string;
  _id?: string;
  id?: string;
};

interface EvictionState {
  loading?: {
    getById?: boolean;
    submitStep2?: boolean;
  };
  error?: {
    getById?: string | null;
  };
  currentEviction: unknown;
}

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const getEvictionId = (eviction: EvictionIdSource | null | undefined) =>
  eviction?.eviction_id || eviction?._id || eviction?.id || "";

function formatDateTime(v: any) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}

function isUrl(v: any) {
  return typeof v === "string" && /^https?:\/\//i.test(v);
}

function KeyValueRow({ k, v }: { k: string; v: any }) {
  const value =
    v === null || v === undefined ? "-" : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v);

  return (
    <div className="grid grid-cols-12 gap-3 py-2 border-b border-gray-100">
      <div className="col-span-4 text-sm font-medium text-gray-700 break-words">{k}</div>
      <div className="col-span-8 text-sm text-gray-900 break-words">
        {isUrl(v) ? (
          <a className="text-blue-600 hover:underline" href={v} target="_blank" rel="noreferrer">
            Open link
          </a>
        ) : (
          value
        )}
      </div>
    </div>
  );
}

function ObjectTable({ title, obj }: { title: string; obj: Record<string, any> | null | undefined }) {
  const entries = obj ? Object.entries(obj) : [];
  if (!entries.length) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="text-sm font-semibold text-gray-900 mb-3">{title}</div>
      <div className="space-y-0">
        {entries.map(([k, v]) => (
          <KeyValueRow key={k} k={k} v={v} />
        ))}
      </div>
    </div>
  );
}

function Step8Reviews() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const loading = useAppSelector((state) => (state.eviction as EvictionState).loading);
  const error = useAppSelector((state) => (state.eviction as EvictionState).error);
  const currentEviction = useAppSelector(
    (state) => (state.eviction as EvictionState).currentEviction
  );
  console.log("currentEvent",currentEviction)

  const evictionId = useMemo(() => {
    const fromStore = getEvictionId(currentEviction as EvictionIdSource | null);
    return fromStore || getParam(router.query.eviction_id);
  }, [currentEviction, router.query.eviction_id]);

  
  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  const ev = (currentEviction || null) as any;

  const isBusy = Boolean(loading?.getById) && !ev;

  const logs: Array<{ created_at?: string; reason?: string }> = Array.isArray(ev?.log) ? ev.log : [];
  const scheduleList: Array<any> = Array.isArray(ev?.schedule_record_list) ? ev.schedule_record_list : [];

  const hiddenTopLevelKeys = new Set([
    "leaseData",
    "supporting_documents",
    "months_in_defected",
    "log",
    "schedule_record_list",
    "eviction_petition_html",
    "eviction_petition_preview_txt",
  ]);

  const topLevelObject: Record<string, any> = ev
    ? Object.fromEntries(Object.entries(ev).filter(([k]) => !hiddenTopLevelKeys.has(k)))
    : {};

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Review</h2>
            <p className="text-sm text-gray-600 mt-1">
              Review all API response fields and logs before finalizing.
            </p>
          </div>
        </div>

        {isBusy && (
          <div className="mt-6">
            <LoadingOverlay visible />
          </div>
        )}

        {error?.getById && (
          <div className="mt-6 text-sm text-red-600">{error.getById}</div>
        )}

        {!ev && !isBusy && (
          <div className="mt-6 text-sm text-gray-700">
            No eviction data found. Make sure you have a valid eviction_id in the URL.
          </div>
        )}

        {!!ev && (
          <div className="mt-6 space-y-6">
            {/* Quick Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Status</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">{ev.status ?? "-"}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Jurisdiction / County</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">
                  {(ev.juridiction ?? "-") + " / " + (ev.county ?? "-")}
                </div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Updated</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">
                  {formatDateTime(ev.updated_at)}
                </div>
              </div>
            </div>

            <ObjectTable title="Eviction Details (Top-Level Fields)" obj={topLevelObject} />

            {ev?.leaseData && (
              <ObjectTable title="Lease Data" obj={ev.leaseData as Record<string, any>} />
            )}

            {ev?.supporting_documents && (
              <ObjectTable
                title="Supporting Documents"
                obj={ev.supporting_documents as Record<string, any>}
              />
            )}

            {ev?.months_in_defected && (
              <ObjectTable
                title="Months In Defected"
                obj={ev.months_in_defected as Record<string, any>}
              />
            )}

            {ev?.eviction_petition_preview_txt && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="text-sm font-semibold text-gray-900 mb-3">
                  Eviction Petition Preview (Text)
                </div>
                <pre className="whitespace-pre-wrap text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded p-3 max-h-[380px] overflow-auto">
                  {String(ev.eviction_petition_preview_txt)}
                </pre>
              </div>
            )}

            {scheduleList.length > 0 && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="text-sm font-semibold text-gray-900 mb-3">Schedule Records</div>
                <div className="overflow-auto">
                  <table className="min-w-full text-sm">
                    <thead className="text-gray-600">
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 pr-3">Lock Out Date</th>
                        <th className="text-left py-2 pr-3">Lock Out Time</th>
                        <th className="text-left py-2 pr-3">Confirm Date</th>
                        <th className="text-left py-2 pr-3">Confirm Time</th>
                        <th className="text-left py-2 pr-3">Created At</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-900">
                      {scheduleList.map((r, idx) => (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-2 pr-3">{formatDateTime(r.lock_out_date)}</td>
                          <td className="py-2 pr-3">{String(r.lock_out_time ?? "-")}</td>
                          <td className="py-2 pr-3">{r.confirm_date ? "Yes" : "No"}</td>
                          <td className="py-2 pr-3">{r.confirm_time ? "Yes" : "No"}</td>
                          <td className="py-2 pr-3">{formatDateTime(r.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="text-sm font-semibold text-gray-900 mb-3">Logs</div>

              {logs.length === 0 ? (
                <div className="text-sm text-gray-600">No logs found.</div>
              ) : (
                <div className="overflow-auto">
                  <table className="min-w-full text-sm">
                    <thead className="text-gray-600">
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 pr-3">Created At</th>
                        <th className="text-left py-2 pr-3">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-900">
                      {logs
                        .slice()
                        .sort((a, b) => {
                          const da = a.created_at ? new Date(a.created_at).getTime() : 0;
                          const db = b.created_at ? new Date(b.created_at).getTime() : 0;
                          return db - da;
                        })
                        .map((l, idx) => (
                          <tr key={idx} className="border-b border-gray-100">
                            <td className="py-2 pr-3">{formatDateTime(l.created_at)}</td>
                            <td className="py-2 pr-3">{l.reason ?? "-"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Step8Reviews;
