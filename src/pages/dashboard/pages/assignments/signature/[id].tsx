/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import ls from "localstorage-slim";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getAssignmentDetailsAsync,
  downloadAssignmentTemplateAsync,
  saveAssignmentAsync,
} from "@/services/assignment/asyncThunk";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import SignatureModal from "@/components/modals/leaseModals.tsx/signatureModel";
import Toast from "@/components/Toast";
import { DashboardLayout } from "@/components/layouts";
import { StepperNavigation } from "@/components/StepperNavigation";
import { stepTitles } from "@/constants/assignmentFormData";
import { RootState } from "@/redux/store";
import { API_ENDPOINT } from "@/config";
import type { SignatureData, SignatureStepProps, Signer, SignerStatus } from "@/types/assignments";
import type { LoggedInUser } from "@/types/user";
import { openBlobOrUrl, useSignatureUtilities } from "@/hooks/assignment/useSignatureutilities";
import { SignersList } from "@/components/dashboard/assignments/signature/signatureList";
import { CARD_CLASS, HEADER_BADGE_CLASS } from "@/constants/assignment/sign";
import { DocumentPreview } from "@/components/dashboard/assignments/signature/documentPreview";
import { LeaseContextCard } from "@/components/dashboard/assignments/shared/leaseContextCard";

// MAIN COMPONENT

const SignatureStep: React.FC<SignatureStepProps> = ({ assignmentId }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const loggedInUser = useSelector(
    (s: RootState) => s.dashboard.loggedInUser
  ) as LoggedInUser | null;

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
  const lease = rawDetails?.Lease_data;
  const detailsLoading = assignmentState?.detailsLoading ?? false;
  const loggedInUserEmail = useMemo(() => {
    const email = loggedInUser?.email?.toLowerCase()?.trim() || "";
    return email;
  }, [loggedInUser]);

  const { initialSigners, canUserActOnSigner } = useSignatureUtilities(
    rawDetails,
    loggedInUserEmail
  );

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

  useEffect(() => {
    setSigners(initialSigners);
  }, [initialSigners]);

  const handleViewDocument = useCallback(async () => {
    if (!id) {
      console.error("Missing assignmentId for document download");
      return;
    }

    setIsDownloading(true);
    try {
      const result = await dispatch(downloadAssignmentTemplateAsync(id)).unwrap();
      openBlobOrUrl(result, `assignment-${id}.pdf`);
    } catch (error) {
      console.error("Error downloading document:", error);
      Toast.fire({
        icon: "error",
        title: "Download Failed",
        text: "Failed to download document. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  }, [dispatch, id]);

  const sendForSignature = useCallback(
    async (signatureData: SignatureData) => {
      if (!selectedSigner) return;

      try {
        const formData = new FormData();
        formData.append("sign_type", signatureData.sign_type);

        if (signatureData.sign_type === "text" && signatureData.sign_text) {
          formData.append("sign_text", signatureData.sign_text);
        } else if (signatureData.signature_img) {
          formData.append("signature_img", signatureData.signature_img);
        }

        const token = ls.get<string>("access_token", { decrypt: true });

        const response = await fetch(`${API_ENDPOINT}/assignment/add_sign/${id}`, {
          method: "PUT",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
        });

        // message comes from JSON body, not Response object
        const json = (await response.json().catch(() => ({}))) as {
          message?: string;
          status?: number;
          success?: boolean;
          data?: unknown;
        };

        const msg = json?.message ?? "Something went wrong";

        if (response.ok) {
          const updated = signers.map((s) =>
            s.id === selectedSigner.id
              ? {
                ...s,
                status: "signed" as SignerStatus,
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
            text: msg,
          });

          setModalOpen(false);
          setSelectedSigner(null);

          dispatch(getAssignmentDetailsAsync(id) as any);
          return;
        }

        Toast.fire({
          icon: "error",
          title: "Failed",
          text: msg,
        });
      } catch (error) {
        console.error("Error sending signature:", error);
        Toast.fire({
          icon: "error",
          title: "Error",
          text: "An error occurred while sending signature.",
        });
      }
    },
    [selectedSigner, signers, dispatch, id]
  );

  const openSignatureModal = useCallback(
    (signer: Signer) => {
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
    },
    [canUserActOnSigner]
  );

  const markSigned = useCallback(
    (signerId: string) => {
      const updated = signers.map((s) =>
        s.id === signerId
          ? {
            ...s,
            status: "signed" as SignerStatus,
            signed: true,
            signedAt: new Date().toISOString(),
          }
          : s
      );
      setSigners(updated);
    },
    [signers]
  );

  const handleSubmitToExecute = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
      return;
    }

    const allSigned = signers.every((s) => s.status === "signed" || s.signed === true);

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

      Toast.fire({
        icon: "success",
        title: "Success",
        text: "Assignment executed successfully.",
      });

      setTimeout(() => {
        router.push(`/dashboard/pages/assignments/execute/${id}`);
      }, 350);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Failed to execute assignment.";
      Toast.fire({ icon: "error", title: "Execute Failed", text: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [dispatch, router, id, signers]);

  const waitingOnLandlord = signers.some(
    (s) => s.role === "landlord" && !(s.status === "signed" || s.signed === true)
  );

  const canExecute =
    signers.length > 0 && signers.every((s) => s.status === "signed" || s.signed === true);
  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-10">
          <LoadingOverlay visible />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <StepperNavigation
        steps={stepTitles}
        currentStep={4}
        isStepComplete={() => false}
        values={{}}
        onStepClick={() => null}
      />

      <div className="mt-6 grid grid-cols-12 gap-4">
        <aside className="col-span-12 lg:col-span-3 space-y-4">
          <LeaseContextCard lease={lease} />
        </aside>

        <section className="col-span-12 lg:col-span-9">
          <div className="space-y-4">
            <div className={`${CARD_CLASS} p-4`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
                  <p className="text-[13px] text-gray-600">
                    Configure signers, CCs, reminders, and anchor locations. Consent is required
                    before execution if the clause mandates it.
                  </p>
                </div>
                {waitingOnLandlord && (
                  <span className={HEADER_BADGE_CLASS}>Waiting on Landlord</span>
                )}
              </div>
            </div>

            <SignersList
              signers={signers}
              canUserActOnSigner={canUserActOnSigner}
              onOpenSignatureModal={openSignatureModal}
              onMarkSigned={markSigned}
            />

            <DocumentPreview onViewDocument={handleViewDocument} isDownloading={isDownloading} />

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                className="h-10 px-6 rounded-md bg-green-600 text-white text-[14px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[160px]"
                onClick={handleSubmitToExecute}
                disabled={!canExecute || isSubmitting}
              >
                {isSubmitting ? (
                  <LoadingOverlay visible />
                ) : (
                  "Submit to Execute"
                )}
              </button>
            </div>
          </div>
        </section>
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

export default SignatureStep;