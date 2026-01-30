/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { cureAsync, getEvictionByIdAsync } from "@/services/evicton/asyncthunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

/** =========================
 * Helpers
 * ========================= */
const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const toUSDateTime = (iso?: string | null) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-US");
};

type DiagLevel = "info" | "success" | "warn" | "error";
type DiagEntry = { ts: string; level: DiagLevel; label: string; detail?: string };

const tsNow = () =>
  new Date().toLocaleTimeString("en-US", { hour12: false });

const badgeClass = (level: DiagLevel) => {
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

/** =========================
 * Page
 * ========================= */
const EvictionCurePage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const evictionId = useMemo(
    () => getParam(router.query.eviction_id),
    [router.query.eviction_id]
  );

  const { loading, error, currentEviction } = useAppSelector((s) => s.eviction);

  /**
   * Your API/store shows these fields:
   * - eviction_petition_url, eviction_petition_updated, eviction_petition_html, eviction_petition_preview_txt
   * But some older code also used petition_url/petition_text/petition_html.
   * So we normalize both.
   */
  const petition = useMemo(() => {
    const ev = currentEviction as any;
    if (!ev) return null;

    // In some cases, eviction might be nested. Try a few known shapes.
    const base =
      ev?.data?.evictions ??
      ev?.evictions ??
      ev?.eviction ??
      ev;

    // Petition fields sometimes live directly on eviction (as in your pasted object)
    // or under `cure` etc. Keep a safe fallback.
    return base?.cure || base?.curePetition || base?.petition || base;
  }, [currentEviction]);

  const petitionUrl = useMemo(() => {
    return (
      petition?.eviction_petition_url ||
      petition?.petition_url ||
      null
    ) as string | null;
  }, [petition]);

  const petitionHtml = useMemo(() => {
    return (
      petition?.eviction_petition_html ||
      petition?.petition_html ||
      null
    ) as string | null;
  }, [petition]);

  const petitionText = useMemo(() => {
    return (
      petition?.eviction_petition_preview_txt ||
      petition?.petition_text ||
      null
    ) as string | null;
  }, [petition]);

  const petitionUpdated = useMemo(() => {
    return Boolean(
      petition?.eviction_petition_updated ??
      petition?.petition_updated ??
      false
    );
  }, [petition]);

  const hasPetition = useMemo(() => {
    return Boolean(petitionUrl || petitionText || petitionHtml);
  }, [petitionUrl, petitionText, petitionHtml]);

  /** =========================
   * Prevent infinite cureAsync loop
   * ========================= */
  const cureRequestedRef = useRef<string | null>(null);

  // Reset guard when eviction changes
  useEffect(() => {
    cureRequestedRef.current = null;
  }, [evictionId]);

  /** =========================
   * Diagnostics (important only)
   * ========================= */
  const [diag, setDiag] = useState<DiagEntry[]>([]);
  const pushDiag = useCallback((entry: Omit<DiagEntry, "ts">) => {
    setDiag((prev) => [{ ts: tsNow(), ...entry }, ...prev].slice(0, 30));
  }, []);

  // Log on evictionId set
  useEffect(() => {
    if (!evictionId) return;
    pushDiag({ level: "info", label: "Eviction selected", detail: `eviction_id=${evictionId}` });
  }, [evictionId, pushDiag]);

  // Track loading transitions (fetch)
  const prevFetchRef = useRef(false);
  useEffect(() => {
    const curr = Boolean(loading?.getEvictionById);
    const prev = prevFetchRef.current;

    if (!prev && curr) pushDiag({ level: "info", label: "Fetch started" });
    if (prev && !curr) {
      const e = error?.getEvictionById ? String(error.getEvictionById) : "";
      if (e) pushDiag({ level: "error", label: "Fetch failed", detail: e });
      else pushDiag({ level: "success", label: "Fetch completed" });
    }

    prevFetchRef.current = curr;
  }, [loading?.getEvictionById, error?.getEvictionById, pushDiag]);

  // Track loading transitions (cure)
  const prevCureRef = useRef(false);
  useEffect(() => {
    const curr = Boolean(loading?.cure);
    const prev = prevCureRef.current;

    if (!prev && curr) pushDiag({ level: "info", label: "Cure generation started" });
    if (prev && !curr) {
      const e = error?.cure ? String(error.cure) : "";
      if (e) pushDiag({ level: "error", label: "Cure generation failed", detail: e });
      else pushDiag({ level: "success", label: "Cure generation completed" });
    }

    prevCureRef.current = curr;
  }, [loading?.cure, error?.cure, pushDiag]);

  // Log petition availability
  const prevUrlRef = useRef<string>("");
  useEffect(() => {
    const url = petitionUrl || "";
    if (url && prevUrlRef.current !== url) {
      prevUrlRef.current = url;
      pushDiag({ level: "success", label: "Petition URL available" });
    }
  }, [petitionUrl, pushDiag]);

  /** =========================
   * Fetch eviction
   * ========================= */
  useEffect(() => {
    if (!router.isReady || !evictionId) return;
    dispatch(getEvictionByIdAsync(evictionId));
  }, [router.isReady, evictionId, dispatch]);

  /** =========================
   * Auto-generate cure petition ONCE if missing
   * ========================= */
  useEffect(() => {
    if (!router.isReady || !evictionId) return;
    if (hasPetition) return;
    if (loading?.cure) return;

    // prevent repeated requests
    if (cureRequestedRef.current === evictionId) return;
    cureRequestedRef.current = evictionId;

    dispatch(cureAsync({ eviction_id: evictionId }));
  }, [router.isReady, evictionId, hasPetition, loading?.cure, dispatch]);

  /** =========================
   * Actions
   * ========================= */
  const handleBack = useCallback(() => router.back(), [router]);

  const handleOpenPdf = useCallback(() => {
    if (!petitionUrl) return;
    window.open(petitionUrl, "_blank", "noopener,noreferrer");
  }, [petitionUrl]);

  const handleRefresh = useCallback(() => {
    if (!evictionId) return;
    // Allow manual re-run
    cureRequestedRef.current = null;
    pushDiag({ level: "info", label: "Manual refresh clicked" });
    dispatch(cureAsync({ eviction_id: evictionId }));
  }, [dispatch, evictionId, pushDiag]);

  /** =========================
   * Key info from your pasted object
   * ========================= */
  const status = (currentEviction as any)?.status || "-";
  const remainingDays =
    typeof (currentEviction as any)?.remaining_days === "number"
      ? (currentEviction as any).remaining_days
      : "-";
  const updatedAt = (currentEviction as any)?.updated_at || null;

  const serverLogCount = Array.isArray((currentEviction as any)?.log)
    ? (currentEviction as any).log.length
    : 0;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="w-full mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Eviction Logs</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Eviction ID: <span className="font-medium">{evictionId || "-"}</span>
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-200">
                    Status: <span className="font-semibold">{status}</span>
                  </span>
                  <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-200">
                    Total Logs: <span className="font-semibold">{serverLogCount}</span>
                  </span>
                  <span className="text-xs px-2 py-1 rounded border bg-gray-100 text-gray-700 border-gray-200">
                    Updated: <span className="font-semibold">{toUSDateTime(updatedAt)}</span>
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleBack}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  type="button"
                >
                  Back
                </button>

                <button
                  onClick={handleOpenPdf}
                  disabled={!petitionUrl}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                  type="button"
                >
                  Open PDF
                </button>
              </div>
            </div>

            {/* Loading */}
            {loading?.getEvictionById && (
              <div className="mt-6">
                <LoadingOverlay visible />
              </div>
            )}

            {/* Errors */}
            {error?.getEvictionById && (
              <div className="mt-4 text-sm text-red-600">{String(error.getEvictionById)}</div>
            )}

            {/* Logs */}
            <div className="mt-6 bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-sm font-semibold text-gray-900 mb-3">Logs</div>

              {serverLogCount === 0 ? (
                <div className="text-sm text-gray-600">No logs found.</div>
              ) : (
                <div className="overflow-auto border border-gray-200 rounded-md">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold">Created At</th>
                        <th className="text-left py-3 px-4 font-semibold">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-900 bg-white">
                      {((currentEviction as any)?.log || [])
                        .slice()
                        .sort((a: any, b: any) => {
                          const da = a.created_at ? new Date(a.created_at).getTime() : 0;
                          const db = b.created_at ? new Date(b.created_at).getTime() : 0;
                          return da - db;
                        })
                        .map((l: any, idx: number) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">{toUSDateTime(l.created_at)}</td>
                            <td className="py-3 px-4">{l.reason ?? "-"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EvictionCurePage;