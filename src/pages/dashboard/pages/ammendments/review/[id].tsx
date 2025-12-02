/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { SignatureModal } from "@/components/models/signatureModel";
import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import ls from "localstorage-slim";
import { API_ENDPOINT } from "@/config";
import {
  getAmendmentSignatureAsync,
} from "@/services/ammendment/asyncThunk";
import type {
  AmendmentSignatureData,
  SignatureSigner as Signer,
} from "@/services/ammendment/endpoint";
import { RootState } from "@/redux/store";

const card = "rounded-xl border border-gray-200 bg-white";
const pill = {
  signed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  sent: "bg-blue-50 text-blue-700 border-blue-200 text-blue-700",
};
const headerBadge =
  "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200";

const normalizeSignatureData = (
  raw: any
): AmendmentSignatureData | null => {
  if (!raw) return null;

  if (Array.isArray(raw.signers)) {
    return raw as AmendmentSignatureData;
  }

  if (typeof raw !== "object") return null;

  const entries = Object.entries(raw) as [string, any][];

  if (!entries.length) return null;

  const signers: Signer[] = entries.map(([key, value]) => {
    const statusRaw =
      value.sign_status ??
      value.status ??
      (value.signed ? "signed" : undefined);

    const isSigned =
      statusRaw === "signed" ||
      statusRaw === "Signed" ||
      Boolean(value.signed);

    return {
      id: value.id ?? key,
      name: value.name,
      email: value.email,
      role: value.role ?? key,
      status: statusRaw ?? (isSigned ? "signed" : "Pending"),
      signed: isSigned,
      sign_url: value.sign_url ?? null,
      sign_type: value.sign_type ?? null,
      sentAt: value.amendment_deliver_time ?? undefined,
      signedAt: value.amendment_sign_time ?? undefined,
    } as Signer;
  });

  const allSigned = signers.every(
    (s) => s.signed === true || s.status === "signed"
  );

  return {
    state: allSigned ? "ready" : "in_progress",
    signers,
  } as AmendmentSignatureData;
};

const AmendmentSignaturePage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id: amendmentId } = router.query;
  const [isDownloading, setIsDownloading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSigner, setSelectedSigner] = useState<Signer | null>(null);
  const {
    signatureData,
    signatureLoading,
  } = useAppSelector((state) => state.ammendment);

  const [localSignatureData, setLocalSignatureData] =
    useState<AmendmentSignatureData | null>(null);

  useEffect(() => {
    const normalized = normalizeSignatureData(signatureData?.amendment);
    setLocalSignatureData(normalized);
  }, [signatureData?.amendment]);

  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  useEffect(() => {
    if (amendmentId && typeof amendmentId === "string") {
      dispatch(getAmendmentSignatureAsync(amendmentId));
    }
  }, [dispatch, amendmentId]);

  const canUserActOnSigner = (signer: Signer): boolean => {
    if (!loggedInUser?.email || !signer.email) return false;
    const signerEmail = signer.email.toLowerCase().trim();
    return signerEmail === loggedInUser?.email;
  };

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  const handleViewDocument = async () => {
    if (!amendmentId) {
      console.error("Missing amendmentId for document download");
      return;
    }

    setIsDownloading(true);
    try {
      const token = ls.get<string>("access_token", { decrypt: true });
      const response = await fetch(
        `${API_ENDPOINT}/amendment/${amendmentId}/download`,
        {
          method: "GET",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `amendment-${amendmentId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error downloading document:", error);
      alert("Failed to download document. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const sendForSignature = async (signatureDataPayload: {
    sign_type: string;
    sign_text?: string;
    signature_img?: File;
  }) => {
    if (!selectedSigner || !amendmentId) return;

    try {
      const formData = new FormData();
      formData.append("sign_type", signatureDataPayload.sign_type);

      if (
        signatureDataPayload.sign_type === "text" &&
        signatureDataPayload.sign_text
      ) {
        formData.append("sign_text", signatureDataPayload.sign_text);
      } else if (signatureDataPayload.signature_img) {
        formData.append(
          "signature_img",
          signatureDataPayload.signature_img
        );
      }

      const token = ls.get<string>("access_token", { decrypt: true });
      const response = await fetch(
        `${API_ENDPOINT}/amendment/${amendmentId}/sign`,
        {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
        }
      );

      if (response.ok) {
        if (localSignatureData) {
          const updatedSigners = localSignatureData.signers.map((s) =>
            s.id === selectedSigner.id
              ? {
                ...s,
                status: "signed" as const,
                signed: true,
                sentAt: new Date().toISOString(),
                signedAt: new Date().toISOString(),
              }
              : s
          );

          setLocalSignatureData({
            ...localSignatureData,
            signers: updatedSigners,
            state: updatedSigners.every(
              (s) => s.status === "signed" || s.signed === true
            )
              ? "ready"
              : "in_progress",
          });
        }

        if (typeof amendmentId === "string") {
          dispatch(getAmendmentSignatureAsync(amendmentId));
        }

        setModalOpen(false);
        setSelectedSigner(null);
      } else {
        console.error("Failed to send signature");
      }
    } catch (error) {
      console.error("Error sending signature:", error);
    }
  };

  const openSignatureModal = (signer: Signer) => {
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
          status: "signed" as const,
          signed: true,
          signedAt: new Date().toISOString(),
        }
        : s
    );

    setLocalSignatureData({
      ...localSignatureData,
      signers: updated,
      state: updated.every(
        (s) => s.status === "signed" || s.signed === true
      )
        ? "ready"
        : "in_progress",
    });
  };

  if (signatureLoading || !amendmentId) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <LoadingOverlay visible />
        </div>
      </DashboardLayout>
    );
  }

  if (!localSignatureData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-lg">Signature data not found</div>
        </div>
      </DashboardLayout>
    );
  }

  const waitingOnLandlord = localSignatureData.signers.some(
    (s) =>
      s.role === "landlord" &&
      !(s.status === "signed" || s.signed === true)
  );

  const handleNext = () => {
    router.push(`/dashboard/pages/ammendments/execute/${amendmentId}`);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  d="M19 12H5M12 19l-7-7 7-7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to Amendment
            </button>

            <p className="text-gray-600">
              Review and sign the amendment document
            </p>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={handleNext}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            >
              Finalize
            </button>
          </div>

          <div className="space-y-4 mt-4">
            <div className={`${card} p-4`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900">
                    Signature Setup
                  </h3>
                  <p className="text-[13px] text-gray-600">
                    Configure signers, CCs, reminders, and anchor
                    locations. Consent is required before execution if
                    the clause mandates it.
                  </p>
                </div>
                {waitingOnLandlord && (
                  <span className={headerBadge}>
                    Waiting on Landlord
                  </span>
                )}
              </div>
            </div>

            <div className={`${card} p-0`}>
              <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  className="text-gray-600"
                >
                  <path
                    d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                  />
                </svg>
                <span className="text-[14px] font-medium text-gray-900">
                  Signers
                </span>
              </div>

              <div className="p-3 space-y-3">
                {localSignatureData.signers.map((s) => {
                  const isSigned = s.signed === true;
                  const isPending =
                    (s.status === "Pending" ||
                      s.status === "pending") &&
                    !isSigned;
                  const isSent =
                    s.status === "sent" && !isSigned;
                  const isCurrentUser = canUserActOnSigner(s);
                  console.log("99374", isCurrentUser)

                  return (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between px-3 py-3 rounded-lg border ${isCurrentUser
                        ? "bg-blue-50 border-blue-200"
                        : "bg-gray-50 border-gray-200"
                        }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="text-[14px] font-semibold text-gray-900">
                            {s.name || "—"}
                          </div>
                          {isCurrentUser && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[13px] text-gray-600">
                          {s.email || "—"}
                        </div>
                        <div className="text-[12px] text-gray-500">
                          Role: {s.role}
                        </div>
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
                })}
              </div>
            </div>

            <div className={`${card} p-0`}>
              <div className="px-4 py-3 border-b border-gray-200">
                <div className="text-[14px] font-medium text-gray-900">
                  Document Preview
                </div>
                <div className="text-[13px] text-gray-600">
                  Review the final document before sending it for
                  signature.
                </div>
              </div>
              <div className="p-3">
                <button
                  type="button"
                  onClick={handleViewDocument}
                  disabled={isDownloading}
                  className={`inline-flex items-center gap-2 h-10 px-3 rounded-md border text-[14px] ${isDownloading
                    ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 bg-white hover:bg-gray-50"
                    }`}
                >
                  {isDownloading ? (
                    <LoadingOverlay visible />
                  ) : (
                    <>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        className="text-gray-600"
                      >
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
    </DashboardLayout>
  );
};

export default AmendmentSignaturePage;
