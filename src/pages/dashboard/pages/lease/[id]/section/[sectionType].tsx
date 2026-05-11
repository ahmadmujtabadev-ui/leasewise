/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import { CheckCircle2, ChevronLeft, Layers, PlusCircle, Send } from "lucide-react";
import axios from "axios";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";
import { useClauseActions } from "@/hooks/useClauseActions";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useSectionClauses } from "@/hooks/useSectionClauses";
import { ClausesList } from "@/components/dashboard/lease/viewleaseSection/clauseList";
import { Pill } from "@/components/dashboard/lease/feature/Pill";
import Config from "@/config/index";
import ls from "localstorage-slim";
import Toast from "@/components/Toast";
import ClauseDetailsModel, {
  ClauseHistoryComment,
  ClauseHistoryEntry,
} from "@/components/modals/clausesModal.tsx/clauseDetailsModel";
import DocumentPreviewModal from "@/components/modals/clausesModal.tsx/documentPreviewModel";
import SignatureModal, {
  type SignatureModalSubmitPayload,
  type Signer,
} from "@/components/modals/leaseModals.tsx/signatureModel";
import EmailModal from "@/components/modals/clausesModal.tsx/emailModel";
import AddNewClauseModal from "@/components/modals/clausesModal.tsx/addNewClauseModal";
import { addLeaseSignAsync, sendToLandlordAsync, addNewClauseAsync } from "@/services/clause/asyncThunk";
import { bulkApproveLowRiskAsync, getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { ManagementProgress } from "@/components/dashboard/lease/feature/ManagementProgress";
import { DocumentPreviewCard } from "@/components/dashboard/lease/feature/DocumentPreviewCard";
import { QuickStats } from "@/components/dashboard/lease/feature/QuictStats";
import { ReadyToProceed } from "@/components/dashboard/lease/feature/ReadytoPreceed";
// import Loadable from "next/dist/shared/lib/loadable.shared-runtime";
import { RootState } from "@/redux/store";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction"; // adjust path if different
import { LoggedInUser } from "@/types/user";

type SendTarget = "landlord" | "tenant";

export const clauseKey = (clause: any) => {
  if (clause?.id) return String(clause.id);
  const s = clause?.section ?? clause?.section_key ?? "";
  const b = clause?.bullet_number ?? clause?.bullet ?? "";
  return `${s}:${b}`;
};

const sectionForBulkApproveApi = (value?: string) => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed || trimmed.toLowerCase() === "all") return undefined;
  if (trimmed.toUpperCase() === "EXHIBITS") return "Exhibits";
  return trimmed;
};

export default function SectionClausesPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentLease, bulkApproveLowRiskLoading } = useAppSelector(selectLease);
  const [localClauses, setLocalClauses] = useState<Record<string, any>>({});
  const [isSubmittingLoi, setIsSubmittingLoi] = useState(false);
  const [isDownloadingLoi, setIsDownloadingLoi] = useState(false);
  const [sendEmailOpen, setSendEmailOpen] = useState(false);
  const [sendEmailTarget, setSendEmailTarget] = useState<SendTarget>("landlord");
  const [addClauseOpen, setAddClauseOpen] = useState(false);
  const [isAddingClause, setIsAddingClause] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsHistory, setDetailsHistory] = useState<ClauseHistoryEntry | undefined>();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [signatureOpen, setSignatureOpen] = useState(false);
  const submittingLoi = useRef(false);
  const downloadingRef = useRef(false);
  const isMountedRef = useRef(true);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const { confirm, ConfirmModal } = useConfirmDeduction();

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      bottomAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }, []);

  const { id, section, displayClauses: originalClauses } = useSectionClauses(router, dispatch, currentLease);

  const handleClauseUpdate = useCallback((updatedClause: any) => {
    const key = clauseKey(updatedClause);
    setLocalClauses((prev) => ({
      ...prev,
      [key]: {
        ...updatedClause,
        id: clauseKey(updatedClause),
      },
    }));
  }, []);

  const { selectedClause, loading, handleClauseClick, handleAccept, handleReject, handleSaveEdit, handleAddComment } =
    useClauseActions(currentLease, handleClauseUpdate);

  const loggedInUser = useAppSelector(
    (s: RootState) => s.dashboard.loggedInUser
  ) as LoggedInUser | null;
  const userRole = String(loggedInUser?.role ?? "").toLowerCase();
  const defaultSendTarget: SendTarget = userRole === "landlord" ? "tenant" : "landlord";

  useEffect(() => {
    if (sendEmailOpen) return;
    setSendEmailTarget(defaultSendTarget);
  }, [defaultSendTarget, sendEmailOpen]);

  const displayClauses = useMemo(() => {
    return originalClauses.map((clause: any) => {
      const key = clauseKey(clause);
      const localUpdate = localClauses[key];
      return localUpdate ? { ...clause, ...localUpdate } : clause;
    });
  }, [originalClauses, localClauses]);

  const existingSections = useMemo(() => {
    const set = new Set<string>();

    for (const c of originalClauses) {
      const s = String(c?.section ?? c?.section_key ?? "").trim();
      if (s) set.add(s);
    }

    const selected = String(section ?? "").trim();
    if (selected && selected.toLowerCase() !== "all") {
      set.add(selected);
    }

    return Array.from(set);
  }, [originalClauses, section]);

  const stats = useMemo(() => {
    const total = displayClauses.length;
    const approved = displayClauses.filter((c: any) => c.status?.toLowerCase().includes("approve")).length;
    const unresolved = displayClauses.filter((c: any) => (c.commentsUnresolved ?? 0) > 0).length;
    const completionRate = total > 0 ? Math.round((approved / total) * 100) : 0;
    const canProceed = total > 0 && approved === total;
    return { total, approved, unresolved, completionRate, canProceed };
  }, [displayClauses]);

  const lowRiskPendingCount = useMemo(() => {
    return displayClauses.filter((clause: any) => {
      const risk = String(clause?.risk ?? "").toLowerCase();
      const status = String(clause?.status ?? "").toLowerCase();
      return risk.includes("low") && !status.includes("approve");
    }).length;
  }, [displayClauses]);

  const onClauseClickWrapper = useCallback(
    (clause: any) => {
      const key = clauseKey(clause);
      const updatedClause = localClauses[key] || clause;
      handleClauseClick(updatedClause);
    },
    [handleClauseClick, localClauses]
  );

  const openDetailsModalForClause = useCallback(
    (clause: any) => {
      onClauseClickWrapper(clause);
      setDetailsHistory(undefined);
      setDetailsOpen(true);
    },
    [onClauseClickWrapper]
  );

  const handleModalSaveEdit = async (text: string) => {
    await handleSaveEdit(text);

    if (selectedClause) {
      const key = clauseKey(selectedClause);
      setLocalClauses((prev) => ({
        ...prev,
        [key]: { ...selectedClause, current_version: text, id: key },
      }));
    }

    await dispatch(getLeaseDetailsById(String(id))).unwrap();
  };

  const handleModalAddComment = async (text: string) => {
    await handleAddComment(text);
    return { text, author: "You", created_at: new Date().toISOString() } as ClauseHistoryComment;
  };

  const handleSubmitLOI = async () => {
    if (submittingLoi.current) return;
    submittingLoi.current = true;
    setIsSubmittingLoi(true);

    try {
      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      const resp = await axios.put(
        `${Config.API_ENDPOINT}/leases/submit_clauses`,
        { lease_id: id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const maybe = resp as { data?: { success?: boolean; message?: string } };
      if (maybe?.data?.success === false) throw new Error(maybe.data.message || "Failed to submit LOI");

      Toast.fire({ icon: "success", title: maybe?.data?.message || "LOI submitted successfully" });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to submit LOI";
      Toast.fire({ icon: "error", title: errorMsg });
    } finally {
      submittingLoi.current = false;
      setIsSubmittingLoi(false);
    }
  };

  const handleDownload = async () => {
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
        `${Config.API_ENDPOINT}/leases/download`,
        { doc_id: id },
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
      link.download = `LOI_${id}.pdf`;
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

  const handleBulkApproveLowRisk = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Lease ID not found" });
      return;
    }

    try {
      const apiSection = sectionForBulkApproveApi(String(section));

      await dispatch(
        bulkApproveLowRiskAsync({
          leaseId: String(id),
          ...(apiSection ? { section: apiSection } : {}),
        })
      ).unwrap();

      setLocalClauses((prev) => {
        const next = { ...prev };
        displayClauses.forEach((clause: any) => {
          if (!String(clause?.risk ?? "").toLowerCase().includes("low")) return;
          const key = clauseKey(clause);
          next[key] = { ...clause, status: "approved", id: key };
        });
        return next;
      });

      await dispatch(getLeaseDetailsById(String(id))).unwrap();
    } catch {
      // The thunk shows the API message through the lease slice.
    }
  }, [dispatch, displayClauses, id, section]);

  const handleModalApprove = useCallback(async () => {
    if (!selectedClause) return;
    try {
      await handleAccept(selectedClause); 
      const key = clauseKey(selectedClause);

      setLocalClauses((prev) => ({
        ...prev,
        [key]: { ...selectedClause, status: "approved", id: key },
      }));

      Toast.fire({ icon: "success", title: "Clause approved successfully" });
      setDetailsOpen(false);
    } catch {
      Toast.fire({ icon: "error", title: "Failed to approve clause" });
    }
  }, [selectedClause, handleAccept]);

  const handleModalReject = useCallback(async () => {
    if (!selectedClause) return;
    try {
      await handleReject();
      const key = clauseKey(selectedClause);

      setLocalClauses((prev) => ({
        ...prev,
        [key]: { ...selectedClause, status: "rejected", id: key },
      }));

      setDetailsOpen(false);
    } catch {
      Toast.fire({ icon: "error", title: "Failed to reject clause" });
    }
  }, [selectedClause, handleReject]);

  const signer: Signer = useMemo(() => {
    const name =
      currentLease?.tenant?.name ||
      currentLease?.landlord?.name ||
      currentLease?.created_by?.name ||
      "Signer";
    return { name };
  }, [currentLease]);

  const handleProceedToSignature = useCallback(async () => {
    if (!id) {
      Toast.fire({ icon: "error", title: "Lease ID not found" });
      return;
    }

    if (!stats.canProceed) {
      Toast.fire({ icon: "warning", title: "Please approve all clauses before proceeding." });
      return;
    }

    const ok = await confirm({
      title: "Confirm deduction",
      description: (
        <div className="space-y-2">
          <p>
            By continuing, credits/usage may be deducted for proceeding to signature.
          </p>
        </div>
      ),
      bullets: [
        <span key="1">You are moving to the signature step.</span>,
        <span key="2">Credits may be deducted based on your plan.</span>,
      ],
      checkboxLabel: "I understand and want to continue",
      cancelText: "Cancel",
      confirmText: "Continue",
      variant: "primary",
      lockBackdrop: true,
    });

    if (!ok) return;

    router.push(`/dashboard/pages/lease/signature/${id}`);
  }, [confirm, id, router, stats.canProceed]);

  const handleSignatureSubmit = useCallback(
    async (signatureData: SignatureModalSubmitPayload) => {
      if (!id) throw new Error("Lease ID not found");

      await dispatch(
        addLeaseSignAsync({
          leaseId: String(id),
          sign_type: signatureData.sign_type,
          sign_text: signatureData.sign_text,
          signature_img: signatureData.signature_img,
        })
      ).unwrap();

      setSignatureOpen(false);
    },
    [dispatch, id]
  );

  const handleEmailContinue = useCallback(
    async (r: any) => {
      if (!id) {
        Toast.fire({ icon: "error", title: "Lease ID not found" });
        return;
      }
      const res = await dispatch(
        sendToLandlordAsync({
          email: r.email,
          lease_id: String(id),
        })
      ).unwrap();

      setSendEmailOpen(false);
      // setSignatureOpen(true);
      return res;
    },
    [dispatch, id]
  );

  const handleAddNewClause = useCallback(
    async (payload: { section: string; clause_key: string; text: string }) => {
      if (!id) {
        Toast.fire({ icon: "error", title: "Lease ID not found" });
        return;
      }

      setIsAddingClause(true);
      try {
        // 1) create clause
        await dispatch(
          addNewClauseAsync({
            leaseId: String(id),
            section: payload.section,
            clause_key: payload.clause_key,
            text: payload.text,
          })
        ).unwrap();

        await dispatch(getLeaseDetailsById(String(id))).unwrap();

        setAddClauseOpen(false);

        scrollToBottom();

        Toast.fire({ icon: "success", title: "Clause added successfully" });
      } catch (e: any) {
        Toast.fire({ icon: "error", title: e || "Failed to add clause" });
      } finally {
        setIsAddingClause(false);
      }
    },
    [dispatch, id, scrollToBottom]
  );

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const globalBusy =
    loading || isDownloadingLoi || isSubmittingLoi || isAddingClause || bulkApproveLowRiskLoading;

  return (
    <DashboardLayout>
      {globalBusy ? <LoadingOverlay visible /> : null}
      {ConfirmModal}

      <div className="min-h-screen bg-gray-50">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6 p-4">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => router.push(`/dashboard/pages/lease/view/${id}`)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                type="button"
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="text-sm font-medium">Back to Review</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddClauseOpen(true)}
                  className="border rounded-lg flex items-center justify-between bg-blue-500 px-6 py-3 text-white shadow hover:bg-blue-600 disabled:opacity-60"
                  disabled={globalBusy}
                >
                  <div className="flex items-center gap-2">

                    <PlusCircle className="h-5 w-5" />
                    <span className="font-semibold">Add New Clause</span>
                  </div>

                </button>

                <button
                  type="button"
                  onClick={handleBulkApproveLowRisk}
                  className="border rounded-lg flex items-center justify-between bg-emerald-500 px-6 py-3 text-white shadow hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={globalBusy || lowRiskPendingCount === 0}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-semibold">
                      {bulkApproveLowRiskLoading
                        ? "Approving..."
                        : `Approve All Low Risk${lowRiskPendingCount ? ` (${lowRiskPendingCount})` : ""}`}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => router.push(`/dashboard/pages/lease/view/${id}`)}
                  className="border rounded-lg flex items-center justify-between bg-blue-500 px-6 py-3 text-white shadow hover:bg-blue-600 disabled:opacity-60"
                  disabled={globalBusy}
                >
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5" />
                    <span className="font-semibold">View Clause Categories</span>
                  </div>
                </button>

                {userRole === "tenant" && (
                  <button
                    type="button"
                    onClick={handleSubmitLOI}
                    className="border rounded-lg flex items-center justify-between bg-blue-500 px-6 py-3 text-white shadow hover:bg-blue-600 disabled:opacity-60"
                    disabled={globalBusy || isSubmittingLoi}
                  >
                    <div className="flex items-center gap-2">
                      <Send className="h-5 w-5" />
                      <span className="font-semibold">
                        {isSubmittingLoi ? <LoadingOverlay visible /> : "Submit Lease to landlord"}
                      </span>
                    </div>
                  </button>
                )}

                {userRole === "landlord" && (
                  <button
                    type="button"
                    onClick={handleSubmitLOI}
                    className="border rounded-lg flex items-center justify-between bg-blue-500 px-6 py-3 text-white shadow hover:bg-blue-600 disabled:opacity-60"
                    disabled={globalBusy || isSubmittingLoi}
                  >
                    <div className="flex items-center gap-2">
                      <Send className="h-5 w-5" />
                      <span className="font-semibold">
                        {isSubmittingLoi ? <LoadingOverlay visible /> : "Submit Lease to tenant"}
                      </span>
                    </div>
                  </button>
                )}
              </div>
            </div>

            <div className="mb-3">
              <h1 className="text-xl font-semibold text-gray-900 mb-1">Clause Management</h1>
              <p className="text-sm text-gray-600">
                Edit, review, and approve lease clauses before proceeding to signature.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Pill tone="green">AI analysis complete</Pill>
              <Pill tone="blue">AI suggestions available</Pill>
              <Pill tone="yellow">Ready for editing & approval</Pill>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <ClausesList
                clauses={displayClauses}
                section={section}
                onClauseClick={onClauseClickWrapper}
                onApproveClause={(clause) => {
                  handleAccept(clause);
                }}
                onEditClause={(clause) => openDetailsModalForClause(clause)}
                onCommentClause={(clause) => openDetailsModalForClause(clause)}
                onsubmit={handleSubmitLOI}
                onSendClick={(args) => {
                  setSendEmailTarget(args?.target ?? defaultSendTarget);
                  setSendEmailOpen(true);
                }}
              />

              <div ref={bottomAnchorRef} />
            </div>

            <div className="lg:col-span-4 space-y-4">
              <ManagementProgress approved={stats.approved} total={stats.total} unresolved={stats.unresolved} />
              <DocumentPreviewCard onPreview={() => setPreviewOpen(true)} />
              <ReadyToProceed canProceed={stats.canProceed} onProceed={handleProceedToSignature} />
              <QuickStats total={stats.total} completionRate={stats.completionRate} openComments={stats.unresolved} />
            </div>
          </div>
        </div>
      </div>

      {detailsOpen && selectedClause && (
        <ClauseDetailsModel
          onClose={() => setDetailsOpen(false)}
          clause={selectedClause}
          history={detailsHistory}
          onApprove={handleModalApprove}
          onReject={handleModalReject}
          onSaveCurrentVersion={handleModalSaveEdit}
          onAddComment={handleModalAddComment}
          loading={loading}
        />
      )}

      {previewOpen && (
        <DocumentPreviewModal
          onClose={() => setPreviewOpen(false)}
          onDownload={handleDownload}
          clauses={displayClauses}
        />
      )}

      <SignatureModal
        isOpen={signatureOpen}
        onClose={() => setSignatureOpen(false)}
        signer={signer}
        onSubmit={handleSignatureSubmit}
      />

      <EmailModal
        loading={loading}
        isOpen={sendEmailOpen}
        onClose={() => setSendEmailOpen(false)}
        target={sendEmailTarget}
        defaultEmail=""
        onContinue={handleEmailContinue}
      />

      <AddNewClauseModal
        isOpen={addClauseOpen}
        onClose={() => {
          if (isAddingClause) return;
          setAddClauseOpen(false);
        }}
        loading={isAddingClause}
        defaultSection={String(section ?? "")}
        existingSections={existingSections}
        onSubmit={handleAddNewClause}
      />

      {isSubmittingLoi && <LoadingOverlay visible fullscreen />}
    </DashboardLayout>
  );
}
