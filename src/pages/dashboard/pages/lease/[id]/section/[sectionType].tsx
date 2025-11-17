/* eslint-disable @typescript-eslint/no-explicit-any */

// pages/SectionClausesPage.tsx
import React, { useState, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/router";
import { ChevronLeft, DownloadIcon } from "lucide-react";
import axios from "axios";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";
import { useClauseActions } from "@/hooks/useClauseActions";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useSectionClauses } from "@/hooks/useSectionClauses";
import { ClausesList } from "@/components/dashboard/lease/viewleaseSection/clauseList";

import Config from "@/config/index";
import ls from "localstorage-slim";
import Toast from "@/components/Toast";
import ClauseDetailsModel, { ClauseHistoryComment, ClauseHistoryEntry } from "@/components/models/clauseDetailsModel";

// utils/clauseKey.ts
export const clauseKey = (clause: any) => {
  // prefer existing id, warna section:bullet_number
  if (clause?.id) return String(clause.id);
  const s = clause?.section ?? clause?.section_key ?? "";
  const b = clause?.bullet_number ?? clause?.bullet ?? "";
  return `${s}:${b}`;
};

export default function SectionClausesPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentLease } = useAppSelector(selectLease);

  const [localClauses, setLocalClauses] = useState<Record<string, any>>({});
  const [isSubmittingLoi, setIsSubmittingLoi] = useState(false);
  const [isDownloadingLoi, setIsDownloadingLoi] = useState(false);

  const submittingLoi = useRef(false);
  const downloadingRef = useRef(false);
  const isMountedRef = useRef(true);

  // NEW: modal state
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsClause, setDetailsClause] = useState<any | null>(null);
  const [detailsHistory, setDetailsHistory] = useState<ClauseHistoryEntry | undefined>();

  const { id, section, displayClauses: originalClauses } = useSectionClauses(
    router,
    dispatch,
    currentLease
  );

  // originalClauses -> displayClauses (stable key se merge)
  const displayClauses = useMemo(() => {
    return originalClauses.map((clause: any) => {
      const key = clauseKey(clause);
      const localUpdate = localClauses[key];
      return localUpdate ? { ...clause, ...localUpdate } : clause;
    });
  }, [originalClauses, localClauses]);

  const handleClauseUpdate = useCallback((updatedClause: any) => {
    const key = clauseKey(updatedClause);
    setLocalClauses((prev) => ({
      ...prev,
      [key]: {
        // make sure the same key/id travels with the object
        ...updatedClause,
        id: clauseKey(updatedClause),
      },
    }));
  }, []);

  const {
    selectedClause,
    isEditing,
    editedText,
    loading,
    commentText,
    setIsEditing,
    setEditedText,
    setCommentText,
    handleClauseClick,
    handleAccept,
    handleReject,
    handleSaveEdit,
    handleAddComment,
  } = useClauseActions(currentLease, handleClauseUpdate);

  const onClauseClickWrapper = useCallback(
    (clause: any) => {
      const key = clauseKey(clause);
      const updatedClause = localClauses[key] || clause;
      handleClauseClick(updatedClause);
    },
    [handleClauseClick, localClauses]
  );

  // Open modal helper – keeps API logic the same
  const openDetailsModalForClause = useCallback(
    (clause: any) => {
      onClauseClickWrapper(clause);
      setDetailsClause(clause);

      // If you have history per clause, you can inject it here.
      // Example (adjust to your actual structure):
      //
      // const hist =
      //   currentLease?.clauses?.history?.[section]?.[clauseKey(clause)];
      // setDetailsHistory(hist);
      //
      setDetailsHistory(undefined);

      setDetailsOpen(true);
    },
    [onClauseClickWrapper, section, currentLease]
  );

  // ---- LOI submit / download handlers stay the same ----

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
      if (maybe?.data?.success === false) {
        throw new Error(maybe.data.message || "Failed to submit LOI");
      }

      const msg = maybe?.data?.message || "LOI submitted successfully";
      Toast.fire({ icon: "success", title: msg });
    } catch (err: unknown) {
      console.error("Submit LOI error:", err);
      const errorMsg =
        err instanceof Error ? err.message : "Failed to submit LOI";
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
        data?: {
          link?: { pdf_url?: string };
          id?: string;
        };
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

      if (resp.data?.success === false) {
        throw new Error(resp.data.message || "Failed to download LOI");
      }

      const msg = resp.data?.message || "Lease downloaded successfully";
      Toast.fire({ icon: "success", title: msg });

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
      const errorMsg =
        err instanceof Error ? err.message : "Failed to download LOI";
      Toast.fire({ icon: "error", title: errorMsg });
    } finally {
      downloadingRef.current = false;
      setIsDownloadingLoi(false);
    }
  };

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  if (!currentLease) {
    return (
      <DashboardLayout>
        <LoadingOverlay />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Top bar */}
          <div className="bg-white border-b border-gray-200">
            <div className="px-6 h-20 pb-1 flex items-center gap-3">
              <button
                onClick={() => {
                  router.push(`/dashboard/pages/lease/view/${id}`);
                }}
                className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>

              <span className="h-10 w-px bg-gray-200" />

              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isDownloadingLoi || downloadingRef.current}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-50 text-sm"
                >
                  Download
                  <DownloadIcon className="w-4 h-4" />
                </button>

                <button
                  onClick={handleSubmitLOI}
                  disabled={isSubmittingLoi || submittingLoi.current}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-md bg-blue-600 text-white text-sm font-medium shadow-sm hover:bg-blue-700"
                >
                  Finalize Lease
                </button>
              </div>
            </div>
          </div>

          {/* MAIN TABLE LIST – per section */}
          <ClausesList
            clauses={displayClauses}
            section={section}
            onClauseClick={onClauseClickWrapper}
            onApproveClause={(clause) => {
              // Approve directly from the row
              onClauseClickWrapper(clause);
              handleAccept();
            }}
            onEditClause={(clause) => {
              openDetailsModalForClause(clause);
            }}
            onCommentClause={(clause) => {
              openDetailsModalForClause(clause);
            }}
          />
        </div>
      </div>

      {/* EDIT / REVIEW MODAL */}
      {detailsOpen && selectedClause && (
        <ClauseDetailsModel
          onClose={() => setDetailsOpen(false)}
          clause={selectedClause}
          history={detailsHistory}
          onApprove={handleAccept}
          onReject={handleReject}
          onSaveCurrentVersion={async (text: string) => {
            // Keep same API: push text into hook, then call existing save
            setEditedText(text);
            await handleSaveEdit();
          }}
          onAddComment={async (text: string): Promise<ClauseHistoryComment | undefined> => {
            // Same API: push into hook state, call existing handler
            setCommentText(text);
            await handleAddComment();
            // Local echo of comment so modal UI updates immediately
            return {
              text,
              author: "You",
              created_at: new Date().toISOString(),
            };
          }}
        />
      )}

      {/* Loading overlays */}
      {isDownloadingLoi && <LoadingOverlay visible />}
      {isSubmittingLoi && <LoadingOverlay visible fullscreen />}
    </DashboardLayout>
  );
}
