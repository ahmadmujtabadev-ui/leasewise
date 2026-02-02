/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import {
    getAssignmentDetailsAsync,
    downloadAssignmentTemplateAsync,
    saveAssignmentAsync
} from '@/services/assignment/asyncThunk';
import {  Signer, SignerStatus } from '@/types/assignments';
import ls from 'localstorage-slim';
import { API_ENDPOINT } from '@/config';
import { LoadingOverlay } from '@/components/loaders/overlayloader';
import SignatureModal from '@/components/modals/leaseModals.tsx/signatureModel';
import { LoggedInUser } from '@/types/user';
import Toast from '@/components/Toast';
import { DashboardLayout } from '@/components/layouts';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { getLoggedInUserAsync } from '@/services/dashboard/asyncThunk';

const card = 'rounded-xl border border-gray-200 bg-white';
const pill = {
    signed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border border-amber-200',
    sent: 'bg-blue-50 text-blue-700 border border-blue-200',
};
const headerBadge =
    'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200';

interface SignatureStepProps {
    assignmentId?: string;
    loggedInUser?: LoggedInUser | null;
}

// Helper to extract signers from API response
const normalizeSigners = (details: any): Signer[] => {
    if (!details) return [];

    const signersDetails = details?.signers_details || {};

    const signers: Signer[] = [];

    // Extract assignor
    if (signersDetails.assignor) {
        signers.push({
            id: 'assignor',
            name: signersDetails.assignor.name || '',
            email: signersDetails.assignor.email || '',
            role: 'assignor',
            status: (signersDetails.assignor.signed ? 'signed' : signersDetails.assignor.status || 'pending') as SignerStatus,
            signed: signersDetails.assignor.signed || false,
            signedAt: signersDetails.assignor.assignment_sign_time || undefined,
            sentAt: signersDetails.assignor.assignment_deliver_time || undefined,
        });
    }

    // Extract assignee
    if (signersDetails.assignee) {
        signers.push({
            id: 'assignee',
            name: signersDetails.assignee.name || '',
            email: signersDetails.assignee.email || '',
            role: 'assignee',
            status: (signersDetails.assignee.signed ? 'signed' : signersDetails.assignee.status || 'pending') as SignerStatus,
            signed: signersDetails.assignee.signed || false,
            signedAt: signersDetails.assignee.assignment_sign_time || undefined,
            sentAt: signersDetails.assignee.assignment_deliver_time || undefined,
        });
    }

    // Extract landlord
    if (signersDetails.landlord) {
        signers.push({
            id: 'landlord',
            name: signersDetails.landlord.name || '',
            email: signersDetails.landlord.email || '',
            role: 'landlord',
            status: (signersDetails.landlord.signed ? 'signed' : signersDetails.landlord.status || 'pending') as SignerStatus,
            signed: signersDetails.landlord.signed || false,
            signedAt: signersDetails.landlord.assignment_sign_time || undefined,
            sentAt: signersDetails.landlord.assignment_deliver_time || undefined,
        });
    }

    return signers;
};

const SignatureStep: React.FC<SignatureStepProps> = ({
    assignmentId,
}) => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

    const id = useMemo(() => {
        return (
            assignmentId ||
            (router.query.id as string | undefined) ||
            (router.query.assignmentId as string | undefined) ||
            ""
        );
    }, [assignmentId, router.query.id, router.query.assignmentId]);

    const assignmentState = useAppSelector((s: any) => s.assignment);
    const rawDetails = assignmentState?.details ?? assignmentState?.current ?? null;
    const detailsLoading = assignmentState?.detailsLoading ?? false;

    const [bootLoading, setBootLoading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedSigner, setSelectedSigner] = useState<Signer | null>(null);
    const [signers, setSigners] = useState<Signer[]>([]);

    const loading = Boolean(detailsLoading || bootLoading);

    useEffect(() => {
        dispatch(getLoggedInUserAsync());
    }, [dispatch]);

    useEffect(() => {
        if (!router.isReady || !id) return;

        setBootLoading(true);
        dispatch(getAssignmentDetailsAsync(id) as any)
            .unwrap()
            .catch((err: any) => {
                const msg =
                    err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load assignment details.";
                Toast.fire({ icon: "error", title: "Load Failed", text: msg });
            })
            .finally(() => setBootLoading(false));
    }, [dispatch, router.isReady, id]);

    // Update local signers when API data arrives
    useEffect(() => {
        if (!rawDetails) return;
        const normalized = normalizeSigners(rawDetails);
        setSigners(normalized);
    }, [rawDetails]);

    // Get logged-in user's email
    const loggedInUserEmail = useMemo(() => {
        const email = loggedInUser?.email?.toLowerCase()?.trim() || ''
        return email;
    }, [loggedInUser]);
    console.log("loggin user email", loggedInUserEmail)

    const canUserActOnSigner = useCallback((signer: Signer): boolean => {
        if (!loggedInUserEmail || !signer.email) {
            return false;
        }
        const signerEmail = signer.email.toLowerCase().trim();
        const matches = signerEmail === loggedInUserEmail;
        console.log("🔍 Email match check:", {
            signerEmail,
            loggedInUserEmail,
            matches
        });
        return matches;
    }, [loggedInUserEmail]);

    const handleViewDocument = async () => {
        if (!id) {
            console.error("Missing assignmentId for document download");
            return;
        }

        setIsDownloading(true);
        try {
            const result = await dispatch(
                downloadAssignmentTemplateAsync(id)
            ).unwrap();

            let blob: Blob;

            if (result && typeof result === 'object' && 'size' in result && 'type' in result) {
                blob = result as Blob;
            } else if (typeof result === 'string') {
                const response = await fetch(result);
                blob = await response.blob();
            } else {
                console.error("Unexpected response format:", result);
                return;
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `assignment-${id}.pdf`;
            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading document:", error);
            Toast.fire({
                icon: "error",
                title: "Download Failed",
                text: "Failed to download document. Please try again."
            });
        } finally {
            setIsDownloading(false);
        }
    };

    const sendForSignature = async (signatureData: {
        sign_type: string;
        sign_text?: string;
        signature_img?: File
    }) => {
        if (!selectedSigner) return;

        try {
            const formData = new FormData();
            formData.append('sign_type', signatureData.sign_type);

            if (signatureData.sign_type === 'text' && signatureData.sign_text) {
                formData.append('sign_text', signatureData.sign_text);
            } else if (signatureData.signature_img) {
                formData.append('signature_img', signatureData.signature_img);
            }

            const token = ls.get<string>('access_token', { decrypt: true });
            const response = await fetch(
                `${API_ENDPOINT}/assignment/add_sign/${id}`,
                {
                    method: 'PUT',
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
                    body: formData,
                }
            );

            if (response.ok) {
                const updated = signers.map((s) =>
                    s.id === selectedSigner.id
                        ? {
                            ...s,
                            status: 'signed' as SignerStatus,
                            signed: true,
                            sentAt: new Date().toISOString(),
                            signedAt: new Date().toISOString(),
                        }
                        : s
                );
                setSigners(updated);

                Toast.fire({
                    icon: "success",
                    title: "Success",
                    text: "Signature added successfully.",
                });

                setModalOpen(false);
                setSelectedSigner(null);

                // Refresh data
                dispatch(getAssignmentDetailsAsync(id) as any);
            } else {
                Toast.fire({
                    icon: "error",
                    title: "Failed",
                    text: "Failed to send signature.",
                });
            }
        } catch (error) {
            console.error('Error sending signature:', error);
            Toast.fire({
                icon: "error",
                title: "Error",
                text: "An error occurred while sending signature.",
            });
        }
    };

    const openSignatureModal = (signer: Signer) => {
        if (!canUserActOnSigner(signer)) {
            Toast.fire({
                icon: "warning",
                title: "Not Authorized",
                text: "You can only sign for yourself.",
            });
            return;
        }

        setSelectedSigner(signer);
        setModalOpen(true);
    };

    const markSigned = (signerId: string) => {
        const updated = signers.map((s) =>
            s.id === signerId
                ? {
                    ...s,
                    status: 'signed' as SignerStatus,
                    signed: true,
                    signedAt: new Date().toISOString(),
                }
                : s
        );
        setSigners(updated);
    };

    const handleSubmitToExecute = useCallback(async () => {
        if (!id) {
            Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
            return;
        }

        // Check if all signers have signed
        const allSigned = signers.every((s) => s.status === 'signed' || s.signed === true);

        if (!allSigned) {
            Toast.fire({
                icon: "warning",
                title: "Action Required",
                text: "All signers must sign before the assignment can be executed.",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const body = {
                doc_id: id,
                status: "Executed",
            };

            await dispatch(saveAssignmentAsync({ body }) as any).unwrap();

            setTimeout(() => {
                router.push(`/dashboard/pages/execute/${id}`);
            }, 350);
        } catch (err: any) {

            Toast.fire({ icon: "error", title: err });
        } finally {
            setIsSubmitting(false);
        }
    }, [dispatch, router, id, signers]);

    const waitingOnLandlord = signers.some(
        (s) => s.role === 'landlord' && !(s.status === 'signed' || s.signed === true)
    );

    const canExecute = signers.length > 0 && signers.every((s) => s.status === 'signed' || s.signed === true);

    if (loading) {
        return (
            <div className="py-10">
                <LoadingOverlay visible />
            </div>
        );
    }

    return (
        <>
            <DashboardLayout>
                <div className="space-y-4">
                    <div className={`${card} p-4`}>
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
                                <p className="text-[13px] text-gray-600">
                                    Configure signers, CCs, reminders, and anchor locations. Consent is required before
                                    execution if the clause mandates it.
                                </p>
                            </div>
                            {waitingOnLandlord && (
                                <span className={headerBadge}>Waiting on Landlord</span>
                            )}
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
                            {signers.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 text-[14px]">
                                    No signers found for this assignment.
                                </div>
                            ) : (
                                signers.map((s) => {
                                    const isSigned = s.status === 'signed' || s.signed === true;
                                    const isPending = (s.status === 'Pending' || s.status === 'pending') && !isSigned;
                                    const isSent = s.status === 'sent' && !isSigned;
                                    const isCurrentUser = canUserActOnSigner(s);

                                    return (
                                        <div
                                            key={s.id}
                                            className={`flex items-center justify-between px-3 py-3 rounded-lg border ${isCurrentUser
                                                ? 'bg-blue-50 border-blue-200'
                                                : 'bg-gray-50 border-gray-200'
                                                }`}
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <div className="text-[14px] font-semibold text-gray-900">
                                                        {s.name || '—'}
                                                    </div>
                                                    {isCurrentUser && (
                                                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-[13px] text-gray-600">
                                                    {s.email || '—'}
                                                </div>
                                                <div className="text-[12px] text-gray-500">Role: {s.role}</div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {isSigned && (
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}
                                                    >
                                                        Signed
                                                    </span>
                                                )}

                                                {isPending && isCurrentUser && (
                                                    <>
                                                        <span
                                                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}
                                                        >
                                                            Pending
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => openSignatureModal(s)}
                                                            className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700 font-medium"
                                                        >
                                                            Sign Now
                                                        </button>
                                                    </>
                                                )}

                                                {isPending && !isCurrentUser && (
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}
                                                    >
                                                        Waiting for {s.name}
                                                    </span>
                                                )}

                                                {isSent && isCurrentUser && (
                                                    <>
                                                        <span
                                                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}
                                                        >
                                                            Sent
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => markSigned(s.id)}
                                                            className="h-8 px-3 rounded-md border border-gray-300 bg-white text-[12px] hover:bg-gray-50"
                                                        >
                                                            Mark Signed
                                                        </button>
                                                    </>
                                                )}

                                                {isSent && !isCurrentUser && (
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}
                                                    >
                                                        Sent to {s.name}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    <div className={`${card} p-0`}>
                        <div className="px-4 py-3 border-b border-gray-200">
                            <div className="text-[14px] font-medium text-gray-900">Document Preview</div>
                            <div className="text-[13px] text-gray-600">
                                Review the final document before sending it for signature.
                            </div>
                        </div>
                        <div className="p-3">
                            <button
                                type="button"
                                onClick={handleViewDocument}
                                disabled={isDownloading}
                                className={`inline-flex items-center gap-2 h-10 px-3 rounded-md border text-[14px] ${isDownloading
                                    ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'border-gray-300 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                {isDownloading ? (
                                    <LoadingOverlay visible />
                                ) : (
                                    <>
                                        <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
                                            <path
                                                d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                fill="none"
                                            />
                                            <path
                                                d="M12 11v6m-3-3l3 3 3-3"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                fill="none"
                                            />
                                        </svg>
                                        Download
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Submit to Execute Button */}
                    <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            className="h-10 px-6 rounded-md bg-green-600 text-white text-[14px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[160px]"
                            onClick={handleSubmitToExecute}
                            disabled={!canExecute || isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Executing...
                                </>
                            ) : (
                                "Submit to Execute"
                            )}
                        </button>
                    </div>
                </div>

                {selectedSigner && (
                    <SignatureModal
                        isOpen={modalOpen}
                        onClose={() => {
                            setModalOpen(false);
                            setSelectedSigner(null);
                        }}
                        signer={selectedSigner}
                        onSubmit={sendForSignature}
                    />
                )}
            </DashboardLayout>
        </>

    );
};

export default SignatureStep