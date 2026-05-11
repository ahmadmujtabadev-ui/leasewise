/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEvictionByIdAsync } from "@/services/evicton/asyncthunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

type AnyObj = Record<string, any>;

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const getEvictionId = (ev: AnyObj | null | undefined) =>
  ev?.eviction_id || ev?._id || ev?.id || "";

function formatDateTime(v: any) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString();
}

function isUrl(v: any) {
  return typeof v === "string" && /^https?:\/\//i.test(v);
}

function firstNonBlankString(...values: any[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

function fileNameFromUrl(url: string) {
  try {
    const u = new URL(url);
    const last = u.pathname.split("/").filter(Boolean).pop() || "document";
    return decodeURIComponent(last);
  } catch {
    const parts = url.split("/").filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] || "document");
  }
}

function DocumentRow({
  title,
  url,
}: {
  title: string;
  url?: string | null;
}) {
  if (!url || !isUrl(url)) {
    return (
      <tr className="border-b border-gray-100">
        <td className="py-3 px-4 text-gray-900">{title}</td>
        <td className="py-3 px-4 text-gray-500">Not available</td>
        <td className="py-3 px-4">
          <span className="inline-block px-3 py-1.5 text-sm text-gray-400 bg-gray-100 rounded-md cursor-not-allowed">
            Open
          </span>
        </td>
      </tr>
    );
  }

  const name = fileNameFromUrl(url);

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50">
      <td className="py-3 px-4 text-gray-900 font-medium">{title}</td>
      <td className="py-3 px-4 text-gray-700 break-words text-sm">{name}</td>
      <td className="py-3 px-4">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-block px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors duration-150"
        >
          Open
        </a>
      </td>
    </tr>
  );
}

type Props = {
  onNext?: () => void;
  onBack?: () => void;
};

function Step8Reviews({ onNext }: Props) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const loadingGetById = useAppSelector((s: any) => s.eviction?.loading?.getEvictionById);
  const errorGetById = useAppSelector((s: any) => s.eviction?.error?.getEvictionById);

  const currentEvictionRaw = useAppSelector((s: any) => s.eviction?.currentEviction);

  const ev: AnyObj | null = useMemo(() => {
    const v =
      currentEvictionRaw?.data?.evictions ||
      currentEvictionRaw?.evictions ||
      currentEvictionRaw?.eviction ||
      currentEvictionRaw ||
      null;
    return v;
  }, [currentEvictionRaw]);

  const evictionId = useMemo(() => {
    const fromUrl =
      getParam(router.query.eviction_id) || getParam(router.query.id);
    return fromUrl || getEvictionId(ev || undefined); // URL first, store as fallback
  }, [ev, router.query.eviction_id, router.query.id]);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  const isBusy = Boolean(loadingGetById) && !ev;

  const logs: Array<{ created_at?: string; reason?: string }> = Array.isArray(ev?.log) ? ev.log : [];

  const documents = useMemo(() => {
    const docs: Array<{ title: string; url?: string | null }> = [];
    const proofOfServiceUrl = firstNonBlankString(
      ev?.proof_of_service,
      ev?.proof_of_service_url,
      ev?.eviction_notice_url
    );

    docs.push({ title: "Lease", url: ev?.lease_url });
    docs.push({ title: "Proof of Service", url: proofOfServiceUrl });
    docs.push({ title: "Eviction Petition (PDF)", url: ev?.eviction_petition_url || ev?.petition_url });
    docs.push({ title: "Filing Receipt", url: ev?.upload_fill_receipt });
    docs.push({ title: "Dossier Document", url: ev?.dosier_doc });
    docs.push({ title: "Lease Ledger for Dossier", url: ev?.lease_summary_for_dossior });
    docs.push({ title: "Writ of Possession (Generated)", url: ev?.writ_of_possession });
    docs.push({ title: "Writ of Possession (Uploaded)", url: ev?.uploaded_writ });
    docs.push({ title: "Lock-out Proof", url: ev?.lock_out_proof });

    const supporting = ev?.supporting_documents;
    if (supporting && typeof supporting === "object") {
      Object.entries(supporting).forEach(([key, val]) => {
        docs.push({
          title: `Supporting Document (${key})`,
          url: typeof val === "string" ? val : null,
        });
      });
    }

    return docs;
  }, [ev]);

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Review</h2>
            <p className="text-sm text-gray-600 mt-1">
              Final step shows only documents and logs.
            </p>
          </div>
        </div>

        {isBusy && (
          <div className="mt-6">
            <LoadingOverlay visible />
          </div>
        )}

        {errorGetById && (
          <div className="mt-6 text-sm text-red-600">{errorGetById}</div>
        )}

        {!ev && !isBusy && (
          <div className="mt-6 text-sm text-gray-700">
            No eviction data found. Make sure you have a valid eviction_id in the URL.
          </div>
        )}

        {!!ev && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Status</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">{ev.status ?? "-"}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Title</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">{ev.title ?? "-"}</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="text-xs text-gray-500">Updated</div>
                <div className="text-sm font-semibold text-gray-900 mt-1">
                  {formatDateTime(ev.updated_at)}
                </div>
              </div>
            </div>

            {/* Documents */}
            <div className="bg-white rounded-lg p-4">
              <div className="text-sm font-semibold text-gray-900 mb-3">Documents</div>

              <div className="overflow-auto border border-gray-200 rounded-md">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold">Title</th>
                      <th className="text-left py-3 px-4 font-semibold">File</th>
                      <th className="text-left py-3 px-4 font-semibold">Link</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-900 bg-white">
                    {documents.map((d, idx) => (
                      <DocumentRow key={`${d.title}-${idx}`} title={d.title} url={d.url} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Logs */}
            <div className="bg-white rounded-lg p-4">
              <div className="text-sm font-semibold text-gray-900 mb-3">Logs</div>

              {logs.length === 0 ? (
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
                      {logs
                        .slice()
                        .sort((a, b) => {
                          const da = a.created_at ? new Date(a.created_at).getTime() : 0;
                          const db = b.created_at ? new Date(b.created_at).getTime() : 0;
                          return da - db;
                        })
                        .map((l, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">{formatDateTime(l.created_at)}</td>
                            <td className="py-3 px-4">{l.reason ?? "-"}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          {/* <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
          >
            Back
          </button> */}
          <button
            type="button"
            onClick={onNext}
            className="px-5 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Step8Reviews;
