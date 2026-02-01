/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEstoppelByIdAsync, addSignAsync } from "@/services/estoppel/asyncthunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { RootState } from "@/redux/store";
import { DashboardLayout } from "@/components/layouts";
import EstoppelStepper from "@/components/dashboard/estoppels/wizard/EstoppelStepper";
import { useEstoppelStepFromRoute } from "@/hooks/useEstoppalRoute";
import SignatureModal from "@/components/modals/leaseModals.tsx/signatureModel";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";
import { LoggedInUser } from "@/types/user";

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


const normalizeSignatureData = (estoppel: any): EstoppelSignatureData | null => {
  if (!estoppel) return null;

  const signers: SignatureSigner[] = [];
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

  if (signers.length === 0) {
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
  const dispatch = useAppDispatch();
  const currentStep = useEstoppelStepFromRoute();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSigner, setSelectedSigner] = useState<SignatureSigner | null>(null);
  const [localSignatureData, setLocalSignatureData] = useState<EstoppelSignatureData | null>(null);
  const { currentEstoppel, loading } = useAppSelector((state: RootState) => state.estoppel);
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const estoppelId = params?.id as string;
  const gate = useFeatureGate(FEATURE_IDS.ESTOPPEL, {
    title: "Execute is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  useEffect(() => {
    const normalized = normalizeSignatureData(currentEstoppel);
    setLocalSignatureData(normalized);
  }, [currentEstoppel]);

  useEffect(() => {
    if (estoppelId) {
      dispatch(getEstoppelByIdAsync(estoppelId));
    }
  }, [dispatch, estoppelId]);

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  const gateReady = (gate as any).ready ?? true;

  useEffect(() => {
    if (!gateReady) return;

    if (!gate.allowed) {
      gate.requireAccess();
      router.replace("/dashboard/pages/estoppel");
    }
  }, [gateReady, gate.allowed, gate.requireAccess, router]);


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

    if (!selectedSigner || !estoppelId) return;

    console.log("sign payload", {
      sign_type: signatureDataPayload.sign_type,
      sign_text: signatureDataPayload.sign_text,
      signature_img: signatureDataPayload.signature_img,
      isFile: signatureDataPayload.signature_img instanceof File,
    });

    try {
      await dispatch(
        addSignAsync({
          estoppelId,
          signType: signatureDataPayload.sign_type,
          signText: signatureDataPayload.sign_text,
          signImg: signatureDataPayload.signature_img,
        })
      ).unwrap();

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

      await dispatch(getEstoppelByIdAsync(estoppelId));

      setModalOpen(false);
      setSelectedSigner(null);
    } catch (error) {
      console.error("Error sending signature:", error);
    }
  };

  const openSignatureModal = (signer: SignatureSigner) => {

    if (!canUserActOnSigner(signer)) {
      alert("You can only sign for yourself.");
      return;
    }

    setSelectedSigner(signer);
    setModalOpen(true);
  };

  const markSigned = (id: string) => {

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

    if (!estoppelId) return;

    try {
      const fresh = await dispatch(getEstoppelByIdAsync(estoppelId)).unwrap();
      const normalized = normalizeSignatureData(fresh);
      setLocalSignatureData(normalized);

      const allSigned = areAllSignersSigned(normalized);

      if (!allSigned) {
        return;
      }

      router.push(`/dashboard/pages/estoppel/execute/${estoppelId}`);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading.getEstoppelById || !estoppelId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LoadingOverlay visible />
      </div>
    );
  }

  if (!localSignatureData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-gray-600 text-5xl mb-4">📝</div>
          <div className="text-xl font-semibold text-gray-900 mb-2">No Signature Data Found</div>
          <div className="text-gray-600 mb-4">
            This estoppel does not have signature information yet. Please ensure the estoppel is properly configured.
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
        <div className="w-full mx-auto mt-4">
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

          <div className="flex justify-end pt-2 mb-5">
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

          <EstoppelStepper current={currentStep} />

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