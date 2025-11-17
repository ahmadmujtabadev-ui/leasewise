/* eslint-disable @typescript-eslint/no-explicit-any */

// pages/SectionClausesPage.tsx
import React, { useState, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/router";
import { ChevronLeft, DownloadIcon, Eye, CheckCircle, Clock, AlertTriangle } from "lucide-react";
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
import { DocumentPreviewModal } from "@/components/models/documentPreviewModel";

// utils/clauseKey.ts
export const clauseKey = (clause: any) => {
  if (clause?.id) return String(clause.id);
  const s = clause?.section ?? clause?.section_key ?? "";
  const b = clause?.bullet_number ?? clause?.bullet ?? "";
  return `${s}:${b}`;
};


// Pill Component
const Pill = ({ children, tone = "gray" }: { children: React.ReactNode; tone?: string }) => {
  const toneClasses: Record<string, string> = {
    green: "bg-green-50 text-green-700 border-green-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
    gray: "bg-gray-50 text-gray-700 border-gray-200"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${toneClasses[tone] || toneClasses.gray}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      {children}
    </span>
  );
};

// Card Component
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
};

// Management Progress Component
const ManagementProgress = ({ approved, total, unresolved }: { approved: number; total: number; unresolved: number }) => {
  const pending = total - approved;
  const percentage = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Management Progress</h3>
      
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Clauses Approved</span>
          <span className="font-medium">{approved} of {total}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-green-700">{approved}</div>
          <div className="text-xs text-green-600">Approved</div>
        </div>
        
        <div className="bg-orange-50 rounded-lg p-3 text-center">
          <Clock className="w-5 h-5 text-orange-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-orange-700">{pending}</div>
          <div className="text-xs text-orange-600">Pending</div>
        </div>
      </div>

      {unresolved > 0 && (
        <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-red-800">Unresolved Comments</div>
              <div className="text-xs text-red-600">{unresolved} clauses with open comments</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

// Document Preview Component
const DocumentPreviewCard = ({ onPreview }: { onPreview: () => void }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Document Preview</h3>
      <button
        onClick={onPreview}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
      >
        <Eye className="w-4 h-4" />
        Preview Updated Document
      </button>
      <p className="text-xs text-gray-500 mt-2">
        See how your changes will look in the final lease document
      </p>
    </Card>
  );
};

// Ready to Proceed Component
const ReadyToProceed = ({ canProceed, onProceed }: { canProceed: boolean; onProceed: () => void }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Ready to Proceed?</h3>
      
      {!canProceed ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-yellow-800">Action Required</div>
              <div className="text-xs text-yellow-700">
                Please approve or reject all clauses before proceeding to signature.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-green-800">Ready to Proceed</div>
              <div className="text-xs text-green-700">
                All clauses reviewed. You can now proceed to signature.
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={onProceed}
        disabled={!canProceed}
        className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          canProceed
            ? "bg-blue-600 hover:bg-blue-700 text-white"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        Proceed to Signature
      </button>
    </Card>
  );
};

// Quick Stats Component
const QuickStats = ({ total, completionRate, openComments }: { total: number; completionRate: number; openComments: number }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>
      
      <div className="space-y-2">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-xs text-gray-600">Total Clauses:</span>
          <span className="text-sm font-semibold text-gray-900">{total}</span>
        </div>
        
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-xs text-gray-600">Completion Rate:</span>
          <span className="text-sm font-semibold text-gray-900">{completionRate}%</span>
        </div>
        
        <div className="flex justify-between items-center py-2">
          <span className="text-xs text-gray-600">Open Comments:</span>
          <span className="text-sm font-semibold text-gray-900">{openComments}</span>
        </div>
      </div>
    </Card>
  );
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

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsClause, setDetailsClause] = useState<any | null>(null);
  const [detailsHistory, setDetailsHistory] = useState<ClauseHistoryEntry | undefined>();
  const [previewOpen, setPreviewOpen] = useState(false);

  const { id, section, displayClauses: originalClauses } = useSectionClauses(
    router,
    dispatch,
    currentLease
  );

  const displayClauses = useMemo(() => {
    return originalClauses.map((clause: any) => {
      const key = clauseKey(clause);
      const localUpdate = localClauses[key];
      return localUpdate ? { ...clause, ...localUpdate } : clause;
    });
  }, [originalClauses, localClauses]);

  // Calculate stats from displayClauses
  const stats = useMemo(() => {
    const total = displayClauses.length;
    const approved = displayClauses.filter((c: any) => 
      c.status?.toLowerCase().includes('approve')
    ).length;
    const unresolved = displayClauses.filter((c: any) => 
      (c.commentsUnresolved ?? 0) > 0
    ).length;
    const completionRate = total > 0 ? Math.round((approved / total) * 100) : 0;
    const canProceed = total > 0 && approved === total;

    return { total, approved, unresolved, completionRate, canProceed };
  }, [displayClauses]);

  // Prepare preview buckets for DocumentPreviewModal
  const previewBuckets = useMemo(() => {
    const approvedBucket: any[] = [];
    const pendingBucket: any[] = [];
    const rejectedBucket: any[] = [];

    displayClauses.forEach((clause: any) => {
      const item = {
        id: clause.id || clauseKey(clause),
        name: clause.name || clause.section || 'Clause',
        text: clause.currentVersion || clause.current_version || clause.clause_details || clause.text || '',
        risk: clause.risk,
      };

      const status = (clause.status || '').toLowerCase();
      if (status.includes('approve')) {
        approvedBucket.push(item);
      } else if (status.includes('reject')) {
        rejectedBucket.push(item);
      } else {
        pendingBucket.push(item);
      }
    });

    return { approvedBucket, pendingBucket, rejectedBucket };
  }, [displayClauses]);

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

  const openDetailsModalForClause = useCallback(
    (clause: any) => {
      onClauseClickWrapper(clause);
      setDetailsClause(clause);
      setDetailsHistory(undefined);
      setDetailsOpen(true);
    },
    [onClauseClickWrapper]
  );


  // Save edit (Current Version) from modal
  const handleModalSaveEdit = async (text: string) => {
    // push text into hook's editedText, then call hook save
    setEditedText(text);
    await handleSaveEdit();
    // do NOT close modal so user can keep reviewing
  };

  // Add comment from modal
  const handleModalAddComment = async (text: string) => {
    setCommentText(text);          // put into hook state
    await handleAddComment();      // calls addBulletCommentAsync etc.

    // return comment so modal can append it instantly
    return {
      text,
      author: "You",
      created_at: new Date().toISOString(),
    } as ClauseHistoryComment;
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

  // Handle modal actions with proper API integration
  const handleModalApprove = useCallback(async () => {
    if (!selectedClause) return;
    
    try {
      await handleAccept();
      
      // Update local state to reflect approval
      const key = clauseKey(selectedClause);
      setLocalClauses((prev) => ({
        ...prev,
        [key]: {
          ...selectedClause,
          status: "approved",
          id: key,
        },
      }));

      Toast.fire({ icon: "success", title: "Clause approved successfully" });
      setDetailsOpen(false);
    } catch (error) {
      console.error("Failed to approve clause:", error);
      Toast.fire({ icon: "error", title: "Failed to approve clause" });
    }
  }, [selectedClause, handleAccept]);

  const handleModalReject = useCallback(async () => {
    if (!selectedClause) return;
    
    try {
      await handleReject();
      
      // Update local state to reflect rejection
      const key = clauseKey(selectedClause);
      setLocalClauses((prev) => ({
        ...prev,
        [key]: {
          ...selectedClause,
          status: "rejected",
          id: key,
        },
      }));

      Toast.fire({ icon: "success", title: "Clause rejected successfully" });
      setDetailsOpen(false);
    } catch (error) {
      console.error("Failed to reject clause:", error);
      Toast.fire({ icon: "error", title: "Failed to reject clause" });
    }
  }, [selectedClause, handleReject]);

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

  // const propertyAddress = currentLease?.property_address || currentLease?.propertyAddress || "";
  // const leaseTitle = currentLease?.title || "Lease Agreement";

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          
          {/* Header Section */}
          <div className="bg-white shadow-sm border border-gray-200 rounded-lg mb-6 p-4">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => router.push(`/dashboard/pages/lease/view/${id}`)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="text-sm font-medium">Back to Review</span>
              </button>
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

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column - Table */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Property Info Card */}
              {/* <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{leaseTitle}</div>
                    <div className="text-xs text-gray-500">{propertyAddress}</div>
                  </div>
                  <button
                    onClick={handleDownload}
                    disabled={isDownloadingLoi || downloadingRef.current}
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </Card> */}

              {/* Clauses Table */}
              <ClausesList
                clauses={displayClauses}
                section={section}
                onClauseClick={onClauseClickWrapper}
                onApproveClause={(clause) => {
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

            {/* Right Column - Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <ManagementProgress
                approved={stats.approved}
                total={stats.total}
                unresolved={stats.unresolved}
              />
              
              <DocumentPreviewCard
                onPreview={() => setPreviewOpen(true)}
              />
              
              <ReadyToProceed
                canProceed={stats.canProceed}
                onProceed={handleSubmitLOI}
              />
              
              <QuickStats
                total={stats.total}
                completionRate={stats.completionRate}
                openComments={stats.unresolved}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Edit / Review Modal */}
      {detailsOpen && selectedClause && (
        <ClauseDetailsModel
          onClose={() => setDetailsOpen(false)}
          clause={selectedClause}
          history={detailsHistory}
          onApprove={handleModalApprove}
          onReject={handleModalReject}
          onSaveCurrentVersion={handleModalSaveEdit}
          onAddComment={handleModalAddComment}
        />
      )}

      {/* Document Preview Modal */}
      {previewOpen && (
        <DocumentPreviewModal
          onClose={() => setPreviewOpen(false)}
          approved={previewBuckets.approvedBucket}
          pending={previewBuckets.pendingBucket}
          rejected={previewBuckets.rejectedBucket}
          downloadUrl={currentLease?.url}
        />
      )}

      {/* Loading Overlays */}
      {(isDownloadingLoi || loading) && <LoadingOverlay visible />}
      {isSubmittingLoi && <LoadingOverlay visible fullscreen />}
    </DashboardLayout>
  );
}