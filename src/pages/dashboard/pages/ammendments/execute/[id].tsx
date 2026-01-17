/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch } from "@/hooks/hooks";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { downloadCertificareExecuteTemplateAsync, downloadExecuteTemplateAsync, getAmendmentExecuteAsync } from "@/services/ammendment/asyncThunk";
import { DashboardLayout } from "@/components/layouts";

const card = "rounded-xl border border-gray-200 bg-white";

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

type Signer = {
    name: string;
    email: string;
    role: string;
    status: string;
    sign_url: string | null;
    sign_type: string | null;
    signed: boolean;
    amendment_generate_time: string | null;
    amendment_deliver_time: string | null;
    amendment_sign_time: string | null;
};

type AmendmentExecuteResponse = {
    amendment_id: string;
    amendment: {
        landlord: Signer;
        tenant: Signer;
    };
};

const AmendmentExecutedStep: React.FC = () => {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { id: amendmentIdParam } = router.query;
    const amendmentId =
        typeof amendmentIdParam === "string" ? amendmentIdParam : undefined;
    const [loading, setLoading] = useState(false);
    const [executeData, setExecuteData] = useState<AmendmentExecuteResponse | null>(
        null
    );
    const [error, setError] = useState<string | null>(null);
    const [documentLoading, setDocumentLoading] = useState(false);
    const [certificateLoading, setCertificateLoading] = useState(false);

    useEffect(() => {
        if (!amendmentId) return;

        const fetchExecute = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = (await dispatch(
                    getAmendmentExecuteAsync(amendmentId)
                ).unwrap()) as AmendmentExecuteResponse;

                setExecuteData(res);
            } catch (err: any) {
                console.error("Failed to fetch amendment execute data", err);
                setError(
                    typeof err === "string" ? err : "Failed to fetch amendment execute data"
                );
            } finally {
                setLoading(false);
            }
        };
        fetchExecute();
    }, [amendmentId, dispatch]);

    const signers: Signer[] = useMemo(() => {
        if (!executeData?.amendment) return [];
        const { landlord, tenant } = executeData.amendment;
        return [landlord, tenant].filter(Boolean);
    }, [executeData]);

    const timeline: TimelineItem[] = useMemo(() => {
        if (!signers.length) return [];

        const signerEvents: TimelineItem[] = [];

        signers.forEach((s: Signer) => {
            const actor = s.name || s.role || "Signer";

            if (s.amendment_generate_time) {
                signerEvents.push({
                    id: `${s.role}-generated`,
                    title: "Amendment generated",
                    at: s.amendment_generate_time,
                    actor,
                    detail: `Signature link generated for ${s.role}`,
                });
            }

            if (s.amendment_deliver_time) {
                signerEvents.push({
                    id: `${s.role}-sent`,
                    title: "Amendment delivered",
                    at: s.amendment_deliver_time,
                    actor,
                    detail: `Signature request sent to ${s.role}`,
                });
            }

            if (s.amendment_sign_time) {
                signerEvents.push({
                    id: `${s.role}-signed`,
                    title: "Amendment signed",
                    at: s.amendment_sign_time,
                    actor,
                    detail: `Signed by ${s.role}`,
                });
            }
        });

        const seen = new Map<string, TimelineItem>();
        signerEvents
            .filter((t) => t.at)
            .forEach((t) => {
                const timestamp = new Date(t.at).toISOString().split(".")[0];
                const key = `${t.title}|${timestamp}`;
                if (!seen.has(key)) {
                    seen.set(key, t);
                }
            });

        const deduped = Array.from(seen.values());
        deduped.sort(
            (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
        );

        return deduped;
    }, [signers]);

    const handleViewDocument = async () => {
        if (!executeData?.amendment_id || documentLoading) return;

        setDocumentLoading(true);
        try {
            const pdfUrl = (await dispatch(
                downloadExecuteTemplateAsync(executeData.amendment_id)
            ).unwrap()) as string;

            window.open(pdfUrl, "_blank", "noopener,noreferrer");
        } catch (error) {
            console.error("Error viewing amendment document:", error);
        } finally {
            setDocumentLoading(false);
        }
    };

    const handleViewCertificate = async () => {
        if (!executeData?.amendment_id || certificateLoading) return;

        setCertificateLoading(true);
        try {
            const pdfUrl = (await dispatch(
                downloadCertificareExecuteTemplateAsync(executeData.amendment_id)
            ).unwrap()) as string;

            window.open(pdfUrl, "_blank", "noopener,noreferrer");
        } catch (error) {
            console.error("Error viewing completion certificate:", error);
        } finally {
            setCertificateLoading(false);
        }
    };

    if (!amendmentId) {
        return (
            <div className={`${card} p-4`}>
                <div className="text-sm text-red-600">
                    Missing amendment id in URL.
                </div>
            </div>
        );
    }

    if (loading && !executeData) {
        return (
            <LoadingOverlay visible />
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-4">
                <div className={`${card} p-4`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-[16px] font-semibold text-gray-900">
                                Executed Amendment
                            </h3>
                            <p className="text-[13px] text-gray-600">
                                Download the executed amendment and certificate. Lease version
                                bumped automatically and stored in{" "}
                                <span className="font-medium">Lease Folder → Amendments</span>.
                            </p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Ready for Signature
                        </span>
                    </div>
                </div>

                <div className={`${card} p-4`}>
                    <div className="text-sm text-red-600">{error}</div>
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
                                {documentLoading ? (
                                    <>
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            className="text-gray-700 animate-spin"
                                        >
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                fill="none"
                                                opacity="0.25"
                                            />
                                            <path
                                                d="M12 2a10 10 0 0 1 10 10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                fill="none"
                                            />
                                        </svg>
                                        <LoadingOverlay visible />
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            className="text-gray-700"
                                        >
                                            <path
                                                d="M12 3v12m0 0l-4-4m4 4l4-4M6 19h12"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                fill="none"
                                            />
                                        </svg>
                                        Executed Amendment PDF
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleViewCertificate}
                                disabled={certificateLoading}
                                className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 transition-colors ${certificateLoading ? "opacity-60 cursor-not-allowed" : ""
                                    }`}
                            >
                                {certificateLoading ? (
                                    <>
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            className="text-gray-700 animate-spin"
                                        >
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                fill="none"
                                                opacity="0.25"
                                            />
                                            <path
                                                d="M12 2a10 10 0 0 1 10 10"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                fill="none"
                                            />
                                        </svg>
                                        <LoadingOverlay visible />
                                    </>
                                ) : (
                                    <>
                                        <svg
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            className="text-gray-700"
                                        >
                                            <path
                                                d="M12 2l2.5 5 5.5.5-4 3.8 1.1 5.7L12 14.8 6.9 17l1.1-5.7L4 7.5 9.5 7 12 2z"
                                                stroke="currentColor"
                                                strokeWidth="1.2"
                                                fill="none"
                                            />
                                        </svg>
                                        Completion Certificate
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="flex items-start gap-2 text-[14px] text-gray-800">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                className="mt-0.5 text-blue-600"
                            >
                                <path
                                    d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                                    stroke="currentColor"
                                    strokeWidth="1.4"
                                />
                            </svg>
                            <span>
                                <span className="text-gray-700">
                                    Responsibility Transfer Date:
                                </span>{" "}
                                <span className="font-medium">-</span>
                            </span>
                        </div>

                        <div className="mt-2 flex items-start gap-2 text-[14px] text-gray-800">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                className="mt-0.5 text-blue-600"
                            >
                                <path
                                    d="M4 7h16M4 12h10M4 17h16"
                                    stroke="currentColor"
                                    strokeWidth="1.4"
                                />
                            </svg>
                            <span>
                                <span className="text-gray-700">
                                    Notice Addresses Updated For All Parties.
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className={`${card} p-0`}>
                    <div className="px-4 py-3 border-b border-gray-200 text-[14px] font-medium text-gray-900">
                        Timeline &amp; Audit
                    </div>
                    <div className="p-4">
                        <ul className="space-y-2">
                            {timeline.map((t) => (
                                <li key={t.id}>
                                    <div className="text-[14px] font-semibold text-gray-800">
                                        {t.title}
                                    </div>
                                    <div className="text-[13px] text-gray-600">
                                        {formatDT(t.at)} • {t.actor}
                                        {t.detail ? ` — ${t.detail}` : ""}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="border-t border-gray-200 px-4 py-3 text-[13px] text-gray-500">
                        Lease version incremented. View history in{" "}
                        <span className="font-medium">Lease Folder → Amendments</span>.
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AmendmentExecutedStep