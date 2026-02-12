/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  downloadAssignmentTemplateAsync,
  downloadCertificareAssignmentTemplateAsync,
  getAssignmentDetailsAsync,
} from "@/services/assignment/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import { DashboardLayout } from "@/components/layouts";
import { LeaseContextCard } from "@/components/dashboard/assignments/shared/leaseContextCard";

const card = "rounded-xl border border-gray-200 bg-white";

const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d
    .toLocaleDateString(undefined, { year: "numeric", month: "2-digit", day: "2-digit" })
    .split("/")
    .reverse()
    .join("-");
};

const formatDT = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

type TimelineItem = {
  id: string;
  title: string;
  at: string;
  actor: string;
  detail?: string;
};

function openBlobOrUrl(result: any, filename: string) {
  // supports: url string OR Blob (from thunk)
  if (typeof result === "string") {
    window.open(result, "_blank", "noopener,noreferrer");
    return;
  }

  if (result && typeof result === "object" && "size" in result && "type" in result) {
    const blob = result as Blob;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return;
  }

  // fallback
  console.error("Unexpected download format:", result);
}

const mapSignersFromApi = (details: any) => {
  // API has signers_details: { landlord, assignee, assignor, tenant? }
  const sd = details?.signers_details || details?.signature_details || {};
  const entries = Object.entries(sd || {});
  if (!entries.length) return [];

  return entries
    .map(([key, v]: any) => {
      const s = v && typeof v === "object" ? v : {};
      const role = s.role || key;
      return {
        id: s._id || s.id || role || key,
        role,
        name: s.name || "",
        email: s.email || "",
        addressLine: s.address_line || s.addressLine || "",
        city: s.city || "",
        state: s.state || "",
        zipCode: s.zip_code || s.zipCode || "",
        status: s.status || "",
        signed: Boolean(s.signed),

        assignment_generate_time: s.assignment_generate_time || s.generatedAt || "",
        assignment_deliver_time: s.assignment_deliver_time || s.sentAt || "",
        assignment_sign_time: s.assignment_sign_time || s.signedAt || "",
      };
    })
    .filter((x) => x.role); // keep valid
};

const buildTimeline = (details: any) => {
  const base: TimelineItem[] = [];

  // optional base timestamps
  if (details?.created_at) {
    base.push({
      id: "created",
      title: "Assignment created",
      at: details.created_at,
      actor: "System",
    });
  }

  if (details?.updated_at && details?.updated_at !== details?.created_at) {
    base.push({
      id: "updated",
      title: "Assignment updated",
      at: details.updated_at,
      actor: "System",
    });
  }

  // signer events
  const signers = mapSignersFromApi(details);
  const signerEvents: TimelineItem[] = [];

  signers.forEach((s: any) => {
    const actor = s.name || s.role || "Signer";
    const rid = s.id || s.role;

    if (s.assignment_generate_time) {
      signerEvents.push({
        id: `${rid}-generated`,
        title: "Assignment generated",
        at: s.assignment_generate_time,
        actor,
        detail: `Signature link generated for ${s.role}`,
      });
    }

    if (s.assignment_deliver_time) {
      signerEvents.push({
        id: `${rid}-sent`,
        title: "Assignment delivered",
        at: s.assignment_deliver_time,
        actor,
        detail: `Signature request sent to ${s.role}`,
      });
    }

    if (s.assignment_sign_time) {
      signerEvents.push({
        id: `${rid}-signed`,
        title: "Assignment signed",
        at: s.assignment_sign_time,
        actor,
        detail: `Signed by ${s.role}`,
      });
    }
  });

  const all = [...base, ...signerEvents].filter((t) => t.at);
  const seen = new Map<string, TimelineItem>();

  all.forEach((t) => {
    const ts = new Date(t.at).toISOString().split(".")[0];
    const key = `${t.title}|${ts}`;
    if (!seen.has(key)) seen.set(key, t);
  });

  const deduped = Array.from(seen.values());
  deduped.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  return deduped;
};

const ExecutedStep: React.FC<{ onFinish?: () => void }> = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const id = useMemo(() => {
    return (
      (router.query.id as string | undefined) ||
      (router.query.assignmentId as string | undefined) ||
      ""
    );
  }, [router.query.id, router.query.assignmentId]);

  const { details, detailsLoading } = useAppSelector((s: any) => s.assignment);
  const lease = details?.Lease_data;
  const [bootLoading, setBootLoading] = useState(false);
  const loading = Boolean(detailsLoading || bootLoading);
  const [documentLoading, setDocumentLoading] = useState(false);
  const [certificateLoading, setCertificateLoading] = useState(false);

  useEffect(() => {
    if (!router.isReady || !id) return;

    setBootLoading(true);
    dispatch(getAssignmentDetailsAsync(id) as any)
      .unwrap()
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message || err?.message || "Failed to load assignment details.";
        Toast.fire({ icon: "error", title: "Load Failed", text: msg });
      })
      .finally(() => setBootLoading(false));
  }, [dispatch, router.isReady, id]);

  const responsibilityTransferDate = useMemo(() => {
    const d: any = details || {};
    return (
      d?.assignment_structure?.effective_date ||
      d?.responsibilityTransferDate ||
      d?.executed?.responsibilityTransferDate ||
      ""
    );
  }, [details]);

  const noticeUpdated = useMemo(() => {
    const d: any = details || {};
    return Boolean(d?.notice_addresses_updated ?? d?.executed?.noticeAddressesUpdated ?? false);
  }, [details]);

  const executedPdfUrl = useMemo(() => {
    const d: any = details || {};
    return d?.executed_pdf_url || d?.file_url || "";
  }, [details]);

  const certificateUrl = useMemo(() => {
    const d: any = details || {};
    return d?.completion_certificate_url || "";
  }, [details]);

  const timeline = useMemo(() => buildTimeline(details), [details]);

  const handleViewDocument = useCallback(async () => {
    if (!id || documentLoading) return;

    // Prefer already available URL (executed_pdf_url)
    if (executedPdfUrl) {
      window.open(executedPdfUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setDocumentLoading(true);
    try {
      const result = await dispatch(downloadAssignmentTemplateAsync(id) as any).unwrap();
      openBlobOrUrl(result, `assignment-${id}.pdf`);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message || error?.message || "Error downloading assignment document.";
      Toast.fire({ icon: "error", title: "Download Failed", text: msg });
    } finally {
      setDocumentLoading(false);
    }
  }, [dispatch, id, documentLoading, executedPdfUrl]);

  const handleViewCertificate = useCallback(async () => {
    if (!id || certificateLoading) return;

    // Prefer already available URL
    if (certificateUrl) {
      window.open(certificateUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setCertificateLoading(true);
    try {
      const result = await dispatch(downloadCertificareAssignmentTemplateAsync(id) as any).unwrap();
      openBlobOrUrl(result, `certificate-${id}.pdf`);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Error downloading completion certificate.";
      Toast.fire({ icon: "error", title: "Download Failed", text: msg });
    } finally {
      setCertificateLoading(false);
    }
  }, [dispatch, id, certificateLoading, certificateUrl]);

  if (loading) {
    return (
      <div className="py-10">
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="mt-6 grid grid-cols-12 gap-4">
        {/* LEFT: Lease Context */}
        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <LeaseContextCard lease={lease} />
          {/* if you also have RiskFlagsCard later, put it here */}
        </aside>

        {/* RIGHT: Your existing Executed UI */}
        <section className="col-span-12 lg:col-span-9">
          <div className="space-y-4">
            <div className={`${card} p-4`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900">Executed Assignment</h3>
                  <p className="text-[13px] text-gray-600">
                    Download the executed agreement and certificate. Lease version bumped automatically and
                    stored in <span className="font-medium">Lease Folder → Assignments</span>.
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Executed
                </span>
              </div>
            </div>

            <div className={`${card} p-0`}>
              <div className="p-3 border-b border-gray-200">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleViewDocument}
                    disabled={documentLoading}
                    className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 transition-colors ${documentLoading ? "opacity-60 cursor-not-allowed" : ""
                      }`}
                  >
                    {documentLoading ? <LoadingOverlay visible /> : "Executed Assignment PDF"}
                  </button>

                  <button
                    type="button"
                    onClick={handleViewCertificate}
                    disabled={certificateLoading}
                    className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 transition-colors ${certificateLoading ? "opacity-60 cursor-not-allowed" : ""
                      }`}
                  >
                    {certificateLoading ? <LoadingOverlay visible /> : "Completion Certificate"}
                  </button>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start gap-2 text-[14px] text-gray-800">
                  <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
                    <path
                      d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <span>
                    <span className="text-gray-700">Responsibility Transfer Date:</span>{" "}
                    <span className="font-medium">{formatDate(responsibilityTransferDate)}</span>
                  </span>
                </div>

                <div className="mt-2 flex items-start gap-2 text-[14px] text-gray-800">
                  <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
                    <path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                  <span>
                    <span className="text-gray-700">Notice Addresses Updated For All Parties:</span>{" "}
                    <span className="font-medium">{noticeUpdated ? "Yes" : "No"}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className={`${card} p-0`}>
              <div className="px-4 py-3 border-b border-gray-200 text-[14px] font-medium text-gray-900">
                Timeline &amp; Audit
              </div>
              <div className="p-4">
                {timeline.length === 0 ? (
                  <div className="text-[13px] text-gray-500">No timeline available.</div>
                ) : (
                  <ul className="space-y-2">
                    {timeline.map((t) => (
                      <li key={t.id}>
                        <div className="text-[14px] font-semibold text-gray-800">{t.title}</div>
                        <div className="text-[13px] text-gray-600">
                          {formatDT(t.at)} • {t.actor}
                          {t.detail ? ` — ${t.detail}` : ""}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="border-t border-gray-200 px-4 py-3 text-[13px] text-gray-500">
                Lease version incremented. View history in{" "}
                <span className="font-medium">Lease Folder → Assignments</span>.
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default ExecutedStep;
