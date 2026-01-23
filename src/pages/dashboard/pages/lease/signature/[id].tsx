/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import ls from "localstorage-slim";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import type { RootState } from "@/redux/store";

import { addLeaseSignAsync } from "@/services/clause/asyncThunk";
import SignatureModal from "@/components/modals/leaseModals.tsx/signatureModel";

// ✅ add these imports (adjust paths if different in your project)
import Config from "@/config";
import Toast from "@/components/Toast";

type SignatureSigner = {
    id: "landlord" | "tenant";
    name: string;
    email: string;
    role: "Landlord" | "Tenant";
    status: "signed" | "pending";
    signed: boolean;
    sign_type?: string | null;
    signedAt?: string | null;
};

type LeaseSignatureData = {
    signers: SignatureSigner[];
    state: "ready" | "in_progress";
};

const card = "rounded-xl border border-gray-200 bg-white";
const pill = {
    signed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border border-amber-200",
};
const headerBadge =
    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200";

function unwrapLeaseBasicInfo(lease: any) {
    return (
        lease?.lease_data?.BASIC_INFORMATION ??
        lease?.lease_data?.basic_information ??
        lease?.BASIC_INFORMATION ??
        lease
    );
}

function isTruthySigned(leaseBasic: any, who: "landlord" | "tenant") {
    const boolKey = `${who}_sign_bool`;
    const signKey = `${who}_sign`;
    const timeKey = `${who}_sign_time`;

    return Boolean(leaseBasic?.[boolKey]) || Boolean(leaseBasic?.[signKey]) || Boolean(leaseBasic?.[timeKey]);
}

function normalizeLeaseSignatureData(leaseBasic: any): LeaseSignatureData | null {
    if (!leaseBasic) return null;

    const landlordSigned = isTruthySigned(leaseBasic, "landlord");
    const tenantSigned = isTruthySigned(leaseBasic, "tenant");

    const signers: SignatureSigner[] = [
        {
            id: "landlord",
            name: String(leaseBasic?.landlord_legal_name || "Landlord"),
            email: String(leaseBasic?.landlord_notice_email || ""),
            role: "Landlord",
            status: landlordSigned ? "signed" : "pending",
            signed: landlordSigned,
            sign_type: leaseBasic?.landlord_sign_type ?? null,
            signedAt: leaseBasic?.landlord_sign_time ?? null,
        },
        {
            id: "tenant",
            name: String(leaseBasic?.tenant_legal_name || "Tenant"),
            email: String(leaseBasic?.tenant_notice_email || ""),
            role: "Tenant",
            status: tenantSigned ? "signed" : "pending",
            signed: tenantSigned,
            sign_type: leaseBasic?.tenant_sign_type ?? null,
            signedAt: leaseBasic?.tenant_sign_time ?? null,
        },
    ];

    const allSigned = signers.every((s) => s.signed);
    return { signers, state: allSigned ? "ready" : "in_progress" };
}

type SignatureSubmitAny =
    | {
        sign_type?: string;
        sign_text?: string;
        signature_img?: File;
    }
    | {
        signType?: string;
        signText?: string;
        signImg?: File;
    };

function normalizeSignatureSubmitPayload(p: SignatureSubmitAny) {
    const sign_type = (p as any)?.sign_type ?? (p as any)?.signType;
    const sign_text = (p as any)?.sign_text ?? (p as any)?.signText;
    const signature_img = (p as any)?.signature_img ?? (p as any)?.signImg;

    return { sign_type, sign_text, signature_img };
}

export default function LeaseClauseSignature() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const params = useParams();
    const leaseId = (params?.id as string) || "";

    const leaseState = useAppSelector((s: any) => s.lease);
    const currentLease = leaseState?.currentLease;

    const leaseBasic = useMemo(() => unwrapLeaseBasicInfo(currentLease), [currentLease]);

    const loadingLease =
        Boolean(leaseState?.isLoading) || Boolean(leaseState?.loading?.getLeaseDetailsById);

    const addingSign = Boolean(leaseState?.loading?.addLeaseSign) || Boolean(leaseState?.loading?.addSign);

    const loggedInUser = useAppSelector((s: RootState) => (s as any).dashboard?.loggedInUser);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedSigner, setSelectedSigner] = useState<SignatureSigner | null>(null);
    const [localSignatureData, setLocalSignatureData] = useState<LeaseSignatureData | null>(null);

    // ✅ Download states
    const downloadingRef = useRef(false);
    const [isDownloadingLoi, setIsDownloadingLoi] = useState(false);

    useEffect(() => {
        if (!leaseId) return;
        dispatch(getLeaseDetailsById(String(leaseId)))
            .unwrap()
            .catch(() => { });
    }, [dispatch, leaseId]);

    useEffect(() => {
        dispatch(getLoggedInUserAsync() as any);
    }, [dispatch]);

    useEffect(() => {
        setLocalSignatureData(normalizeLeaseSignatureData(leaseBasic));
    }, [leaseBasic]);

    const canUserActOnSigner = (signer: SignatureSigner) => {
        const me = String(loggedInUser?.email || "").toLowerCase().trim();
        const se = String(signer.email || "").toLowerCase().trim();
        if (!me || !se) return false;
        return me === se;
    };

    const waitingOnTenant = useMemo(() => {
        if (!localSignatureData?.signers?.length) return false;
        const t = localSignatureData.signers.find((s) => s.id === "tenant");
        return Boolean(t && !t.signed);
    }, [localSignatureData]);

    const openSignatureModal = (signer: SignatureSigner) => {
        if (!canUserActOnSigner(signer)) {
            alert("You can only sign for yourself.");
            return;
        }
        setSelectedSigner(signer);
        setModalOpen(true);
    };

    const handleDownload = async () => {
        if (!leaseId) return;

        if (downloadingRef.current) return;
        downloadingRef.current = true;
        setIsDownloadingLoi(true);

        try {
            const token = ls.get("access_token", { decrypt: true });
            if (!token) throw new Error("Authentication token not found");

            type DownloadResp = {
                status?: number;
                message?: string;
                success?: boolean;
                data?: { link?: { pdf_url?: string }; id?: string };
            };

            const resp = await axios.post<DownloadResp>(
                `${Config.API_ENDPOINT}/leases/download_and_submit_clauses`,
                { doc_id: leaseId },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (resp.data?.success === false) throw new Error(resp.data.message || "Failed to download LOI");
            Toast.fire({ icon: "success", title: resp.data?.message || "Lease downloaded successfully" });

            const pdfUrl = resp.data?.data?.link?.pdf_url;
            if (!pdfUrl) throw new Error("PDF URL not found in response");

            await new Promise((resolve) => setTimeout(resolve, 5000));

            const link = document.createElement("a");
            link.href = pdfUrl;
            link.target = "_blank";
            link.rel = "noopener";
            link.download = `LOI_${leaseId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : "Failed to download LOI";
            Toast.fire({ icon: "error", title: errorMsg });
        } finally {
            downloadingRef.current = false;
            setIsDownloadingLoi(false);
        }
    };

    const sendForSignature = async (rawPayload: SignatureSubmitAny) => {
        if (!selectedSigner || !leaseId) return;

        const { sign_type, sign_text, signature_img } = normalizeSignatureSubmitPayload(rawPayload);

        if (!sign_type) {
            alert("Signature type missing. Please select Text or Image signature.");
            return;
        }

        try {
            await dispatch(
                addLeaseSignAsync({
                    leaseId: String(leaseId),
                    sign_type,
                    sign_text,
                    signature_img,
                }) as any
            ).unwrap();

            setLocalSignatureData((prev): LeaseSignatureData | null => {
                if (!prev) return prev;

                const updated: SignatureSigner[] = prev.signers.map((s): SignatureSigner => {
                    if (s.id !== selectedSigner.id) return s;

                    return {
                        ...s,
                        status: "signed",
                        signed: true,
                        sign_type: sign_type ?? null,
                        signedAt: new Date().toISOString(),
                    };
                });

                const allSigned = updated.every((x) => x.signed);

                return {
                    signers: updated,
                    state: allSigned ? "ready" : "in_progress",
                };
            });

            await dispatch(getLeaseDetailsById(String(leaseId)) as any);

            setModalOpen(false);
            setSelectedSigner(null);
        } catch (e) {
            console.error("Lease signature error:", e);
            alert("Failed to sign. Please check console/network and try again.");
        }
    };

    if (loadingLease || !leaseId) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <LoadingOverlay visible />
            </div>
        );
    }

    if (!localSignatureData) {
        return (
            <DashboardLayout>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                    <div className="text-center max-w-md">
                        <div className="text-xl font-semibold text-gray-900 mb-2">No Signature Data Found</div>
                        <div className="text-gray-600 mb-4">This lease does not have signature information yet.</div>
                        <button
                            onClick={() => router.back()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <LoadingOverlay visible={isDownloadingLoi} />

            <div className="min-h-screen bg-gray-50 p-8">
                <div className="w-full mx-auto mt-4">
                    <div className="mb-6">
                        <p className="text-gray-600">Review and sign the lease clauses</p>
                    </div>

                    <div className="flex justify-end pt-2 mb-5">
                        <button
                            type="button"
                            onClick={handleDownload}
                            disabled={isDownloadingLoi}
                            className="h-9 px-4 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 disabled:opacity-60"
                        >
                            {isDownloadingLoi ? <LoadingOverlay visible /> : "Download Lease"}
                        </button>
                    </div>

                    <div className="space-y-4 mt-4">
                        <div className={`${card} p-4`}>
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
                                    <p className="text-[13px] text-gray-600">
                                        Landlord and Tenant must sign the lease clauses before finalizing.
                                    </p>
                                </div>
                                {waitingOnTenant && <span className={headerBadge}>Waiting on Tenant</span>}
                            </div>
                        </div>

                        <div className={`${card} p-0`}>
                            <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
                                <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
                                    <path
                                        d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        fill="none"
                                    />
                                </svg>
                                <span className="text-[14px] font-medium text-gray-900">Signers</span>
                            </div>

                            <div className="p-3 space-y-3">
                                {localSignatureData.signers.map((s) => {
                                    const isSigned = s.signed;
                                    const isCurrentUser = canUserActOnSigner(s);

                                    return (
                                        <div
                                            key={s.id}
                                            className={`flex items-center justify-between px-3 py-3 rounded-lg border ${isCurrentUser ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200"
                                                }`}
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-[14px] font-semibold text-gray-900">{s.name || "—"}</div>
                                                    {isCurrentUser && (
                                                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                                                            You
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="text-[13px] text-gray-600">{s.email || "—"}</div>
                                                <div className="text-[12px] text-gray-500">Role: {s.role}</div>

                                                {s.signedAt ? (
                                                    <div className="text-[12px] text-gray-500">
                                                        Signed at: {new Date(s.signedAt).toLocaleString()}
                                                    </div>
                                                ) : null}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {isSigned ? (
                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}>
                                                        Signed
                                                    </span>
                                                ) : (
                                                    <>
                                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}>
                                                            Pending
                                                        </span>

                                                        {isCurrentUser ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => openSignatureModal(s)}
                                                                disabled={addingSign}
                                                                className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700 font-medium disabled:opacity-60"
                                                            >
                                                                Sign Now
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs text-gray-600">Waiting for {s.name}</span>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className={`${card} p-4`}>
                            <div className="text-sm text-gray-700">
                                <div className="font-semibold text-gray-900">{currentLease?.title || "Lease"}</div>

                                {leaseBasic?.addFileNumber ? <div className="text-gray-600">File #: {leaseBasic.addFileNumber}</div> : null}

                                {leaseBasic?.lease_type ? (
                                    <div className="text-gray-600">
                                        Type: {leaseBasic.lease_type}
                                        {leaseBasic.lease_type === "Other" && leaseBasic?.lease_type_other ? ` (${leaseBasic.lease_type_other})` : ""}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>

                {selectedSigner ? (
                    <SignatureModal
                        isOpen={modalOpen}
                        onClose={() => {
                            setModalOpen(false);
                            setSelectedSigner(null);
                        }}
                        signer={selectedSigner}
                        onSubmit={sendForSignature as any}
                    />
                ) : null}
            </div>
        </DashboardLayout>
    );
}
