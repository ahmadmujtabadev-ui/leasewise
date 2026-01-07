"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEstoppelByIdAsync, addSignAsync } from "@/services/estoppel/asyncthunk";
import { SignatureModal } from "@/components/modals/leaseModals.tsx/signatureModel";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";
import { RootState } from "@/redux/store";
import { DashboardLayout } from "@/components/layouts";

interface SignatureSigner {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  signed: boolean;
  sign_url?: string | null;
  sign_type?: string | null;
  sentAt?: string;
  signedAt?: string;
}

interface EstoppelSignatureData {
  state: "ready" | "in_progress";
  signers: SignatureSigner[];
}

const card = "rounded-xl border border-gray-200 bg-white";
const pill = {
  signed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  sent: "bg-blue-50 text-blue-700 border-blue-200 text-blue-700",
};
const headerBadge =
  "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200";

/**
 * Normalize estoppel response to extract signers
 */
const normalizeSignatureData = (estoppel: any): EstoppelSignatureData | null => {
  if (!estoppel) return null;

  const signers: SignatureSigner[] = [];

  // Check if there's a nested signers object first
  const signersData = estoppel.signers || estoppel.Signers;
  
  if (signersData && typeof signersData === "object") {
    const entries = Object.entries(signersData);
    entries.forEach(([key, value]: [string, any]) => {
      const statusRaw = value.sign_status ?? value.status ?? value.signStatus;
      const isSigned = String(statusRaw ?? "").toLowerCase() === "signed" || Boolean(value.signed);

      signers.push({
        id: value.id ?? key,
        name: value.name,
        email: value.email,
        role: value.role ?? key,
        status: statusRaw ?? (isSigned ? "signed" : "Pending"),
        signed: isSigned,
        sign_url: value.sign_url ?? null,
        sign_type: value.sign_type ?? null,
        sentAt: value.sentAt ?? undefined,
        signedAt: value.signedAt ?? undefined,
      });
    });
  }

  // If no nested signers found, extract from root level fields
  if (signers.length === 0) {
    // Owner/User signer
    if (estoppel.Email || estoppel.user_Id) {
      const ownerSigned = Boolean(estoppel.Signature);
      signers.push({
        id: "owner",
        name: estoppel.SignerName || "Property Owner",
        email: estoppel.Email || "",
        role: "Owner",
        status: ownerSigned ? "signed" : "Pending",
        signed: ownerSigned,
        sign_url: null,
        sign_type: estoppel.Signaturetype || null,
        sentAt: undefined,
        signedAt: estoppel.SignatureTime || undefined,
      });
    }

    // Tenant/Signer
    if (estoppel.SignerEmail || estoppel.SignerName) {
      const tenantSigned = Boolean(estoppel.SignerSignature);
      signers.push({
        id: "tenant",
        name: estoppel.SignerName || "Tenant",
        email: estoppel.SignerEmail || "",
        role: "Tenant",
        status: tenantSigned ? "signed" : "Pending",
        signed: tenantSigned,
        sign_url: null,
        sign_type: estoppel.SignerSignatureType || null,
        sentAt: undefined,
        signedAt: estoppel.SignerSignatureTime || undefined,
      });
    }
  }

  // If still no signers found, return null
  if (signers.length === 0) return null;

  const allSigned = signers.every((s) => s.signed || String(s.status ?? "").toLowerCase() === "signed");

  return {
    state: allSigned ? "ready" : "in_progress",
    signers,
  };
};

const isSignerSigned = (s: SignatureSigner) => {
  const st = String(s.status ?? "").toLowerCase();
  return s.signed === true || st === "signed";
};

const areAllSignersSigned = (data: EstoppelSignatureData | null) => {
  if (!data?.signers?.length) return false;
  return data.signers.every(isSignerSigned);
};

export default function EstoppelSignaturePage() {
  const router = useRouter();
  const params = useParams();
  const estoppelId = params?.id as string;
  const dispatch = useAppDispatch();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSigner, setSelectedSigner] = useState<SignatureSigner | null>(null);
  const [localSignatureData, setLocalSignatureData] = useState<EstoppelSignatureData | null>(null);
  const [finalizeError, setFinalizeError] = useState<string>("");

  const { currentEstoppel, loading, error } = useAppSelector((state: RootState) => state.estoppel);
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  // Keep local normalized data in sync
  useEffect(() => {
    const normalized = normalizeSignatureData(currentEstoppel);
    setLocalSignatureData(normalized);
  }, [currentEstoppel]);

  // Load estoppel data on mount
  useEffect(() => {
    if (estoppelId) {
      dispatch(getEstoppelByIdAsync(estoppelId));
    }
  }, [dispatch, estoppelId]);

  // Load user
  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  const canUserActOnSigner = (signer: SignatureSigner): boolean => {
    if (!loggedInUser?.email || !signer.email) return false;
    return signer.email.toLowerCase().trim() === loggedInUser.email.toLowerCase().trim();
  };

  const allSignedUI = useMemo(() => areAllSignersSigned(localSignatureData), [localSignatureData]);

  const waitingOnTenant = useMemo(() => {
    if (!localSignatureData?.signers?.length) return false;
    return localSignatureData.signers.some(
      (s) => String(s.role ?? "").toLowerCase() === "tenant" && !isSignerSigned(s)
    );
  }, [localSignatureData]);

  const sendForSignature = async (signatureDataPayload: {
    sign_type: string;
    sign_text?: string;
    signature_img?: File;
  }) => {
    setFinalizeError("");

    if (!selectedSigner || !estoppelId) return;

    try {
      await dispatch(
        addSignAsync({
          estoppelId,
          signType: signatureDataPayload.sign_type,
          signText: signatureDataPayload.sign_text,
          signImg: signatureDataPayload.signature_img,
        })
      ).unwrap();

      // Optimistic update
      if (localSignatureData) {
        const updatedSigners = localSignatureData.signers.map((s) =>
          s.id === selectedSigner.id
            ? {
                ...s,
                status: "signed",
                signed: true,
                sentAt: new Date().toISOString(),
                signedAt: new Date().toISOString(),
              }
            : s
        );

        setLocalSignatureData({
          ...localSignatureData,
          signers: updatedSigners,
          state: updatedSigners.every((s) => isSignerSigned(s)) ? "ready" : "in_progress",
        });
      }

      // Refresh from backend
      await dispatch(getEstoppelByIdAsync(estoppelId));

      setModalOpen(false);
      setSelectedSigner(null);
    } catch (error) {
      console.error("Error sending signature:", error);
      setFinalizeError("Failed to send signature. Please try again.");
    }
  };

  const openSignatureModal = (signer: SignatureSigner) => {
    setFinalizeError("");

    if (!canUserActOnSigner(signer)) {
      alert("You can only sign for yourself.");
      return;
    }

    setSelectedSigner(signer);
    setModalOpen(true);
  };

  const markSigned = (id: string) => {
    setFinalizeError("");

    if (!localSignatureData) return;

    const updated = localSignatureData.signers.map((s) =>
      s.id === id
        ? {
            ...s,
            status: "signed",
            signed: true,
            signedAt: new Date().toISOString(),
          }
        : s
    );

    setLocalSignatureData({
      ...localSignatureData,
      signers: updated,
      state: updated.every((s) => isSignerSigned(s)) ? "ready" : "in_progress",
    });
  };

  const handleNext = async () => {
    setFinalizeError("");

    if (!estoppelId) return;

    try {
      // Re-fetch to verify all signed
      const fresh = await dispatch(getEstoppelByIdAsync(estoppelId)).unwrap();
      const normalized = normalizeSignatureData(fresh);
      setLocalSignatureData(normalized);

      const allSigned = areAllSignersSigned(normalized);

      if (!allSigned) {
        setFinalizeError("All parties must sign before you can finalize this estoppel.");
        return;
      }

      // Navigate to finalize or wherever you want
      router.push(`/dashboard/pages/estoppel/${estoppelId}/finalize`);
    } catch (e) {
      console.error(e);
      setFinalizeError("Unable to verify signatures right now. Please try again.");
    }
  };

  // Loading state
  if (loading.getEstoppelById || !estoppelId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LoadingOverlay visible />
      </div>
    );
  }

  // Error state
  if (error.getEstoppelById) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <div className="text-xl font-semibold text-gray-900 mb-2">Error Loading Estoppel</div>
          <div className="text-gray-600 mb-4">{error.getEstoppelById}</div>
          <button
            onClick={() => router.push("/dashboard/pages/estoppel")}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Estoppels
          </button>
        </div>
      </div>
    );
  }

  // No signature data
  if (!localSignatureData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-gray-600 text-5xl mb-4">📝</div>
          <div className="text-xl font-semibold text-gray-900 mb-2">No Signature Data Found</div>
          <div className="text-gray-600 mb-4">
            This estoppel doesn't have signature information yet. Please ensure the estoppel is properly configured.
          </div>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="w-full mx-auto">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                d="M19 12H5M12 19l-7-7 7-7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to Estoppel
          </button>

          <p className="text-gray-600">Review and sign the estoppel certificate</p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleNext}
            disabled={!allSignedUI || loading.addSign}
            className={`px-5 py-2 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
              ${!allSignedUI || loading.addSign
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            title={!allSignedUI ? "All signers must sign before finalizing" : "Finalize estoppel"}
          >
            Finalize
          </button>
        </div>

        {finalizeError && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {finalizeError}
          </div>
        )}

        <div className="space-y-4 mt-4">
          <div className={`${card} p-4`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
                <p className="text-[13px] text-gray-600">
                  All parties must sign the estoppel certificate before finalizing.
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
                const isSigned = isSignerSigned(s);
                const statusLower = String(s.status ?? "").toLowerCase();

                const isPending = (statusLower === "pending" || statusLower === "") && !isSigned;
                const isSent = statusLower === "sent" && !isSigned;

                const isCurrentUser = canUserActOnSigner(s);

                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between px-3 py-3 rounded-lg border ${
                      isCurrentUser ? "bg-blue-50 border-blue-200" : "bg-gray-50 border-gray-200"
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
                    </div>

                    <div className="flex items-center gap-2">
                      {isSigned && (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}>
                          Signed
                        </span>
                      )}

                      {isPending && isCurrentUser && (
                        <>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}>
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
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}>
                          Waiting for {s.name}
                        </span>
                      )}

                      {isSent && isCurrentUser && (
                        <>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}>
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
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}>
                          Sent to {s.name}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
    </div>
    </DashboardLayout>
  );
}