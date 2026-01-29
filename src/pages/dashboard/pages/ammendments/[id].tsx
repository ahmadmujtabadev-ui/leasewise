/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getAmendmentDetailsAsync,
  updateClauseAsync,
  updateAmendmentVariablesAsync,
} from "@/services/ammendment/asyncThunk";
import { ArrowLeft, Eye, Loader2 } from "lucide-react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import ClausePreviewModal from "@/components/modals/clausesModal.tsx/ClausePreviewModal";

// ============================================================================
// CONSTANTS
// ============================================================================

const AMENDMENT_TEMPLATES = [
  "Rent Increase Template",
  "Term Extension Template",
  "Pet Policy Amendment",
  "Parking Amendment",
];

const TAB_OPTIONS = {
  MAIN: {
    EDITOR: "editor",
    PREVIEW: "preview",
    COMPARE: "compare",
  },
  SIDEBAR: {
    VARIABLES: "variables",
    TEMPLATES: "templates",
    COMMENTS: "comments",
  },
} as const;

// ============================================================================
// TYPES
// ============================================================================

type MainTabType = (typeof TAB_OPTIONS.MAIN)[keyof typeof TAB_OPTIONS.MAIN];
type SidebarTabType = (typeof TAB_OPTIONS.SIDEBAR)[keyof typeof TAB_OPTIONS.SIDEBAR];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatVariableLabel = (key: string): string => {
  return key
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const isOldVariableKey = (key: string): boolean => {
  return key.toLowerCase().includes("old");
};

const toLineHeightPx = (el: HTMLTextAreaElement) => {
  const lh = window.getComputedStyle(el).lineHeight;
  const parsed = Number.parseInt(lh || "", 10);
  return Number.isFinite(parsed) ? parsed : 18;
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AmendmentDetailsPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id: amendmentId } = router.query;

  // ========================================================================
  // REDUX STATE
  // ========================================================================
  const { current: amendment, currentLoading: loading, clauseUpdateLoading, updateLoading } =
    useAppSelector((state) => state.ammendment);

  // ========================================================================
  // LOCAL STATE
  // ========================================================================
  const [activeTab, setActiveTab] = useState<MainTabType>(TAB_OPTIONS.MAIN.EDITOR);
  const [activeRightTab, setActiveRightTab] = useState<SidebarTabType>(
    TAB_OPTIONS.SIDEBAR.VARIABLES
  );

  const [editorContent, setEditorContent] = useState("");
  const [selectedClause, setSelectedClause] = useState<string | null>(null);
  const [clauseHeading, setClauseHeading] = useState("");
  const [clauseText, setClauseText] = useState("");

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [effectiveDate, setEffectiveDate] = useState("");

  // ========================================================================
  // REFS (for "redirect to clause in editor")
  // ========================================================================
  const editorSectionRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // we set this when user clicks a clause button; after render we focus + scroll
  const pendingEditorJumpRef = useRef<{
    highlight?: string;
  } | null>(null);

  // ========================================================================
  // DERIVED STATE
  // ========================================================================
  const clauses = amendment?.internal_review_clauses || {};
  const clauseEntries = Object.entries(clauses);
  const isEditingClause = !!selectedClause;

  // ========================================================================
  // EFFECTS
  // ========================================================================

  useEffect(() => {
    if (amendmentId && typeof amendmentId === "string") {
      dispatch(getAmendmentDetailsAsync(amendmentId));
    }
  }, [amendmentId, dispatch]);

  useEffect(() => {
    if (amendment?.amendments) {
      setEditorContent(amendment.amendments);
    }
  }, [amendment]);

  useEffect(() => {
    if (amendment?.variables?.data) {
      const variablesData: Record<string, string> = {};
      Object.entries(amendment.variables.data).forEach(([key, value]) => {
        if (key !== "EFFECTIVEDATE") variablesData[key] = String(value);
      });
      setVariables(variablesData);
    }

    if (amendment?.amendment_details?.effective_date) {
      setEffectiveDate(amendment.amendment_details.effective_date.split("T")[0]);
    }
  }, [amendment]);

  // ✅ After selecting a clause (or switching tab), auto-scroll + focus editor + highlight
  useEffect(() => {
    if (activeTab !== TAB_OPTIONS.MAIN.EDITOR) return;
    if (!pendingEditorJumpRef.current) return;

    const highlight = pendingEditorJumpRef.current.highlight;
    pendingEditorJumpRef.current = null;

    requestAnimationFrame(() => {
      editorSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

      const el = textareaRef.current;
      if (!el) return;

      el.focus();

      if (!highlight) return;

      const val = el.value || "";
      const idx = val.indexOf(highlight);

      if (idx >= 0) {
        const end = Math.min(idx + highlight.length, val.length);
        el.setSelectionRange(idx, end);

        // scroll textarea to the highlighted area (approx by line count)
        const before = val.slice(0, idx);
        const line = before.split("\n").length;
        const lh = toLineHeightPx(el);
        el.scrollTop = Math.max(0, (line - 3) * lh);
      } else {
        // fallback: start of textarea
        el.setSelectionRange(0, 0);
        el.scrollTop = 0;
      }
    });
  }, [activeTab, selectedClause, clauseText, editorContent]);

  // ========================================================================
  // HANDLERS - Navigation
  // ========================================================================

  const handleBack = () => router.push(`/dashboard/pages/ammendments`);
  const handleNext = () => router.push(`/dashboard/pages/ammendments/review/${amendmentId}`);

  const handleBackToClauses = () => {
    setSelectedClause(null);
    setClauseHeading("");
    setClauseText("");
    if (amendment?.amendments) setEditorContent(amendment.amendments);

    // optional: focus editor on "clear selection"
    setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
    pendingEditorJumpRef.current = { highlight: undefined };
  };

  // ========================================================================
  // HANDLERS - Clause Management
  // ========================================================================

  const handleClauseSelect = (clauseKey: string) => {
    if (!amendment?.internal_review_clauses) return;

    const clause = amendment.internal_review_clauses[clauseKey];
    if (!clause) return;

    setSelectedClause(clauseKey);
    setClauseHeading(clause.title || "");
    setClauseText(clause.current_version || "");

    // ✅ "redirect to clause in editor" behavior
    setActiveTab(TAB_OPTIONS.MAIN.EDITOR);

    // highlight only a short snippet (more reliable than whole clause)
    const snippet = String(clause.current_version || "").slice(0, 140).trim();
    pendingEditorJumpRef.current = { highlight: snippet || undefined };
  };

  const handleUpdateClause = async () => {
    if (!amendmentId || typeof amendmentId !== "string" || !selectedClause) return;

    await dispatch(
      updateClauseAsync({
        amendmentId,
        clauseData: {
          heading: clauseHeading,
          text: clauseText,
        },
      })
    );

    dispatch(getAmendmentDetailsAsync(amendmentId));

    // keep user in editor and focused
    setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
    pendingEditorJumpRef.current = { highlight: String(clauseText || "").slice(0, 140).trim() };
  };

  // ========================================================================
  // HANDLERS - Variables Management
  // ========================================================================

  const handleVariableChange = (key: string, value: string) => {
    if (isOldVariableKey(key)) return;
    setVariables((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateAmendment = async () => {
    if (!amendmentId || typeof amendmentId !== "string") return;

    await dispatch(
      updateAmendmentVariablesAsync({
        id: amendmentId,
        body: {
          variables: {
            ...variables,
            EFFECTIVEDATE: effectiveDate,
          },
          effective_date: effectiveDate,
        },
      })
    );

    // optional: if user is on preview/compare, bring them back to editor
    setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
    pendingEditorJumpRef.current = { highlight: undefined };
  };

  // ========================================================================
  // HELPERS
  // ========================================================================

  const getClausesArray = () => {
    if (!amendment?.internal_review_clauses) return [];
    return Object.entries(amendment.internal_review_clauses).map(([key, clause]: any) => ({
      id: key,
      bullet_number: clause.title,
      name: clause.title,
      category: "Amendment Clauses",
      current_version: clause.current_version,
      status: clause.status || "pending",
      risk: clause.risk || "Low",
    }));
  };

  // ========================================================================
  // RENDER HELPERS
  // ========================================================================

  const renderLoadingState = () => (
    <DashboardLayout>
      <LoadingOverlay visible />
    </DashboardLayout>
  );

  const renderNotFoundState = () => (
    <DashboardLayout>
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Amendment not found</div>
      </div>
    </DashboardLayout>
  );

  const renderHeader = () => (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview Document
          </button>

          <button
            onClick={handleNext}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            Add Signature
          </button>
        </div>
      </div>
    </div>
  );

  const renderClausesList = () => (
    <div className="p-6 border-b border-gray-200">
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Amendment Clauses</h3>
          {selectedClause && (
            <button
              onClick={handleBackToClauses}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              ← Clear selection
            </button>
          )}
        </div>

        {clauseEntries.length === 0 ? (
          <div className="text-gray-500 text-xs">No clauses available</div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {clauseEntries.map(([key, clause]: any) => (
              <button
                type="button"
                key={key}
                onClick={() => handleClauseSelect(key)}
                className={`text-left p-6 border rounded-lg cursor-pointer transition-colors ${
                  selectedClause === key
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div className="font-medium text-xs mb-1">{clause.title}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderMainTabs = () => (
    <div className="border-b border-gray-200">
      <div className="flex gap-6 px-6">
        {Object.entries(TAB_OPTIONS.MAIN).map(([key, value]) => (
          <button
            key={value}
            onClick={() => setActiveTab(value as MainTabType)}
            className={`py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === value
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {key.charAt(0) + key.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );

  const renderEditorTab = () => (
    <div ref={editorSectionRef} className="h-full flex flex-col">
      {isEditingClause && (
        <div className="mb-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2">
          <div className="text-xs font-semibold text-blue-700">Editing Clause</div>
          <div className="text-sm font-medium text-gray-900">{clauseHeading}</div>
        </div>
      )}

      <div className="flex-1">
        <textarea
          ref={textareaRef}
          value={isEditingClause ? clauseText : editorContent}
          onChange={(e) => {
            if (isEditingClause) setClauseText(e.target.value);
            else setEditorContent(e.target.value);
          }}
          className="w-full h-full min-h-[300px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm bg-white"
          placeholder="Start drafting your lease amendment here..."
        />
      </div>

      {isEditingClause && (
        <button
          type="button"
          onClick={handleUpdateClause}
          disabled={clauseUpdateLoading}
          className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
        >
          {clauseUpdateLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {clauseUpdateLoading ? "Updating..." : "Update Clause"}
        </button>
      )}
    </div>
  );

  const renderPreviewTab = () => (
    <div className="prose max-w-none bg-white p-8 border border-gray-200 rounded-lg">
      <div className="whitespace-pre-wrap leading-relaxed text-sm">
        {isEditingClause ? clauseText || "No content to preview" : editorContent || "No content to preview"}
      </div>
    </div>
  );

  const renderCompareTab = () => (
    <div className="space-y-6">
      <div className="border border-gray-200 rounded-lg p-6 bg-red-50">
        <h3 className="font-semibold text-gray-900 mb-3 text-base">
          Original Lease (Relevant Sections)
        </h3>
        <div className="bg-white p-6 rounded border border-red-200">
          {selectedClause && amendment?.internal_review_clauses?.[selectedClause] ? (
            <>
              <div className="text-sm font-semibold text-gray-900 mb-3">
                {amendment.internal_review_clauses[selectedClause].title}
              </div>
              <div className="text-sm text-gray-700 leading-relaxed">
                {amendment.internal_review_clauses[selectedClause].clause_details}
              </div>
            </>
          ) : (
            <div className="text-sm text-gray-500">
              No clause selected. Please select a clause from the Amendment Clauses section above.
            </div>
          )}
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-6 bg-green-50">
        <h3 className="font-semibold text-gray-900 mb-3 text-base">Proposed Amendment</h3>
        <div className="bg-white p-6 rounded border border-green-200">
          {selectedClause ? (
            <>
              <div className="text-sm font-semibold text-gray-900 mb-3">
                Section 1. {clauseHeading?.toUpperCase() || "MODIFICATION"}
              </div>
              <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {clauseText || "No proposed changes yet."}
              </div>

              {/* ✅ quick jump back to editor */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
                  pendingEditorJumpRef.current = {
                    highlight: String(clauseText || "").slice(0, 140).trim() || undefined,
                  };
                }}
                className="mt-4 text-xs text-blue-600 hover:text-blue-700"
              >
                Edit this clause in Editor →
              </button>
            </>
          ) : (
            <div className="text-sm text-gray-500">
              No proposed changes yet. Please edit the clause in the Editor tab.
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderMainContent = () => (
    <div className="flex-1 overflow-y-auto p-6">
      {activeTab === TAB_OPTIONS.MAIN.EDITOR && renderEditorTab()}
      {activeTab === TAB_OPTIONS.MAIN.PREVIEW && renderPreviewTab()}
      {activeTab === TAB_OPTIONS.MAIN.COMPARE && renderCompareTab()}
    </div>
  );

  const renderVariablesPanel = () => (
    <div>
      <h3 className="font-semibold mb-3 text-sm">Amendment Variables</h3>

      <div className="space-y-3">
        {Object.entries(variables).map(([key, value]) => {
          const isOld = isOldVariableKey(key);

          return (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {formatVariableLabel(key)}
              </label>
              <input
                type="text"
                value={value}
                readOnly={isOld}
                onChange={(e) => handleVariableChange(key, e.target.value)}
                className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${
                  isOld ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""
                }`}
                placeholder={`Enter ${formatVariableLabel(key).toLowerCase()}`}
              />
            </div>
          );
        })}

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Effective Date</label>
          <input
            type="date"
            value={effectiveDate}
            onChange={(e) => setEffectiveDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          />
        </div>

        <button
          type="button"
          onClick={handleUpdateAmendment}
          disabled={updateLoading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
        >
          {updateLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {updateLoading ? "Updating..." : "Update Amendment"}
        </button>
      </div>
    </div>
  );

  const renderTemplatesPanel = () => (
    <div>
      <h3 className="font-semibold mb-3 text-sm">Templates</h3>
      <div className="text-gray-500 text-xs">Select a template to apply to this amendment</div>

      <div className="mt-4 space-y-2">
        {AMENDMENT_TEMPLATES.map((template) => (
          <button
            key={template}
            type="button"
            onClick={() => {
              // ✅ "any button redirects to editor" — templates also jump to editor focus
              setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
              pendingEditorJumpRef.current = { highlight: undefined };
            }}
            className="w-full text-left px-3 py-2 rounded-md border border-gray-200 bg-white text-sm hover:bg-gray-50"
          >
            {template}
          </button>
        ))}
      </div>
    </div>
  );

  const renderCommentsPanel = () => (
    <div>
      <h3 className="font-semibold mb-3 text-sm">Comments</h3>
      <div className="text-gray-500 text-xs">No comments yet</div>
    </div>
  );

  const renderSidebarTabs = () => (
    <div className="border-b border-gray-200">
      <div className="flex">
        {Object.entries(TAB_OPTIONS.SIDEBAR).map(([key, value]) => (
          <button
            key={value}
            onClick={() => setActiveRightTab(value as SidebarTabType)}
            className={`flex-1 py-3 px-2 text-xs font-medium ${
              activeRightTab === value
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {key.charAt(0) + key.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );

  const renderSidebarContent = () => (
    <div className="flex-1 overflow-y-auto p-4">
      {activeRightTab === TAB_OPTIONS.SIDEBAR.VARIABLES && renderVariablesPanel()}
      {activeRightTab === TAB_OPTIONS.SIDEBAR.TEMPLATES && renderTemplatesPanel()}
      {activeRightTab === TAB_OPTIONS.SIDEBAR.COMMENTS && renderCommentsPanel()}
    </div>
  );

  // ========================================================================
  // MAIN RENDER
  // ========================================================================

  if (loading) return renderLoadingState();
  if (!amendment) return renderNotFoundState();

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50">
        {renderHeader()}

        <div className="flex">
          <div className="flex-1 flex flex-col bg-white">
            {renderClausesList()}
            {renderMainTabs()}
            {renderMainContent()}
          </div>

          <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
            {renderSidebarTabs()}
            {renderSidebarContent()}
          </div>
        </div>
      </div>

      {showPreviewModal && (
        <ClausePreviewModal
          onClose={() => setShowPreviewModal(false)}
          clauses={getClausesArray()}
          // OPTIONAL (if your modal supports it):
          // onSelectClause={(id: string) => {
          //   setShowPreviewModal(false);
          //   handleClauseSelect(id);
          // }}
        />
      )}
    </DashboardLayout>
  );
};

export default AmendmentDetailsPage;


// /* eslint-disable @typescript-eslint/no-explicit-any */

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import { DashboardLayout } from "@/components/layouts";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import {
//     getAmendmentDetailsAsync,
//     updateClauseAsync,
//     updateAmendmentVariablesAsync,
// } from "@/services/ammendment/asyncThunk";
// import { ArrowLeft, Eye } from "lucide-react";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import ClausePreviewModal from "@/components/modals/clausesModal.tsx/ClausePreviewModal";

// // ============================================================================
// // CONSTANTS
// // ============================================================================

// const AMENDMENT_TEMPLATES = [
//     "Rent Increase Template",
//     "Term Extension Template",
//     "Pet Policy Amendment",
//     "Parking Amendment"
// ];

// const TAB_OPTIONS = {
//     MAIN: {
//         EDITOR: "editor",
//         PREVIEW: "preview",
//         COMPARE: "compare"
//     },
//     SIDEBAR: {
//         VARIABLES: "variables",
//         TEMPLATES: "templates",
//         COMMENTS: "comments"
//     }
// } as const;

// // ============================================================================
// // TYPES
// // ============================================================================a

// type MainTabType = typeof TAB_OPTIONS.MAIN[keyof typeof TAB_OPTIONS.MAIN];
// type SidebarTabType = typeof TAB_OPTIONS.SIDEBAR[keyof typeof TAB_OPTIONS.SIDEBAR];

// // ============================================================================
// // UTILITY FUNCTIONS
// // ============================================================================

// const formatVariableLabel = (key: string): string => {
//     return key
//         .split('_')
//         .map(word => word.charAt(0).toUpperCase() + word.slice(1))
//         .join(' ');
// };

// const isOldVariableKey = (key: string): boolean => {
//     return key.toLowerCase().includes("old");
// };

// // ============================================================================
// // MAIN COMPONENT
// // ============================================================================

// const AmendmentDetailsPage: React.FC = () => {
//     const router = useRouter();
//     const dispatch = useAppDispatch();
//     const { id: amendmentId } = router.query;

//     // ========================================================================
//     // REDUX STATE
//     // ========================================================================
//     const {
//         current: amendment,
//         currentLoading: loading,
//         clauseUpdateLoading,
//         updateLoading,
//     } = useAppSelector((state) => state.ammendment);

//     // ========================================================================
//     // LOCAL STATE
//     // ========================================================================
//     const [activeTab, setActiveTab] = useState<MainTabType>(TAB_OPTIONS.MAIN.EDITOR);
//     const [activeRightTab, setActiveRightTab] = useState<SidebarTabType>(TAB_OPTIONS.SIDEBAR.VARIABLES);
//     const [editorContent, setEditorContent] = useState("");
//     const [selectedClause, setSelectedClause] = useState<string | null>(null);
//     const [clauseHeading, setClauseHeading] = useState("");
//     const [clauseText, setClauseText] = useState("");
//     const [showPreviewModal, setShowPreviewModal] = useState(false);
//     const [variables, setVariables] = useState<Record<string, string>>({});
//     const [effectiveDate, setEffectiveDate] = useState("");

//     // ========================================================================
//     // DERIVED STATE
//     // ========================================================================
//     const clauses = amendment?.internal_review_clauses || {};
//     const clauseEntries = Object.entries(clauses);
//     const isEditingClause = !!selectedClause;

//     // ========================================================================
//     // EFFECTS
//     // ========================================================================

//     // Fetch amendment details on mount
//     useEffect(() => {
//         if (amendmentId && typeof amendmentId === "string") {
//             dispatch(getAmendmentDetailsAsync(amendmentId));
//         }
//     }, [amendmentId, dispatch]);

//     // Sync editor content with amendment
//     useEffect(() => {
//         if (amendment?.amendments) {
//             setEditorContent(amendment.amendments);
//         }
//     }, [amendment]);

//     // Populate variables from backend
//     useEffect(() => {
//         if (amendment?.variables?.data) {
//             const variablesData: Record<string, string> = {};
//             Object.entries(amendment.variables.data).forEach(([key, value]) => {
//                 if (key !== "EFFECTIVEDATE") {
//                     variablesData[key] = String(value);
//                 }
//             });
//             setVariables(variablesData);
//         }

//         if (amendment?.amendment_details?.effective_date) {
//             setEffectiveDate(
//                 amendment.amendment_details.effective_date.split("T")[0]
//             );
//         }
//     }, [amendment]);

//     // ========================================================================
//     // HANDLERS - Navigation
//     // ========================================================================

//     const handleBack = () => {
//         router.push(`/dashboard/pages/ammendments`);
//     };

//     const handleNext = () => {
//         router.push(`/dashboard/pages/ammendments/review/${amendmentId}`);
//     };

//     const handleBackToClauses = () => {
//         setSelectedClause(null);
//         setClauseHeading("");
//         setClauseText("");
//         if (amendment?.amendments) {
//             setEditorContent(amendment.amendments);
//         }
//     };

//     // ========================================================================
//     // HANDLERS - Clause Management
//     // ========================================================================

//     const handleClauseSelect = (clauseKey: string) => {
//         if (!amendment?.internal_review_clauses) return;
//         const clause = amendment.internal_review_clauses[clauseKey];
//         setSelectedClause(clauseKey);
//         setClauseHeading(clause.title);
//         setClauseText(clause.current_version);
//         setActiveTab(TAB_OPTIONS.MAIN.EDITOR);
//     };

//     const handleUpdateClause = async () => {
//         if (!amendmentId || typeof amendmentId !== "string" || !selectedClause) return;
        
//         await dispatch(
//             updateClauseAsync({
//                 amendmentId,
//                 clauseData: {
//                     heading: clauseHeading,
//                     text: clauseText,
//                 },
//             })
//         );
//         dispatch(getAmendmentDetailsAsync(amendmentId));
//     };

//     // ========================================================================
//     // HANDLERS - Variables Management
//     // ========================================================================

//     const handleVariableChange = (key: string, value: string) => {
//         if (isOldVariableKey(key)) return;

//         setVariables(prev => ({
//             ...prev,
//             [key]: value
//         }));
//     };

//     const handleUpdateAmendment = async () => {
//         if (!amendmentId || typeof amendmentId !== "string") return;

//         await dispatch(
//             updateAmendmentVariablesAsync({
//                 id: amendmentId,
//                 body: {
//                     variables: {
//                         ...variables,
//                         EFFECTIVEDATE: effectiveDate,
//                     },
//                     effective_date: effectiveDate,
//                 },
//             })
//         );
//     };

//     // ========================================================================
//     // HELPERS
//     // ========================================================================

//     const getClausesArray = () => {
//         if (!amendment?.internal_review_clauses) return [];
//         return Object.entries(amendment.internal_review_clauses).map(([key, clause]: any) => ({
//             id: key,
//             bullet_number: clause.title,
//             name: clause.title,
//             category: "Amendment Clauses",
//             current_version: clause.current_version,
//             status: clause.status || 'pending',
//             risk: clause.risk || 'Low'
//         }));
//     };

//     // ========================================================================
//     // RENDER HELPERS
//     // ========================================================================

//     const renderLoadingState = () => (
//         <DashboardLayout>
//             <LoadingOverlay visible />
//         </DashboardLayout>
//     );

//     const renderNotFoundState = () => (
//         <DashboardLayout>
//             <div className="flex items-center justify-center h-screen">
//                 <div className="text-lg">Amendment not found</div>
//             </div>
//         </DashboardLayout>
//     );

//     const renderHeader = () => (
//         <div className="bg-white border-b border-gray-200 px-6 py-4">
//             <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-4">
//                     <button
//                         onClick={handleBack}
//                         className="p-2 hover:bg-gray-100 rounded-lg"
//                     >
//                         <ArrowLeft className="w-5 h-5" />
//                     </button>
//                     {/* <div>
//                         <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
//                             <span>{amendment.base_lease_id}</span>
//                             <span>•</span>
//                             <span className="flex items-center gap-1">
//                                 <span className="w-2 h-2 rounded-full bg-green-500"></span>
//                                 Saved {new Date(amendment.updated_at).toLocaleTimeString()}
//                             </span>
//                         </div>
//                     </div> */}
//                 </div>
//                 <div className="flex items-center gap-2">
//                     <button
//                         onClick={() => setShowPreviewModal(true)}
//                         className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 flex items-center gap-2"
//                     >
//                         <Eye className="w-4 h-4" />
//                         Preview Document
//                     </button>
//                     <button
//                         onClick={handleNext}
//                         className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
//                     >
//                         Add Signature
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );

//     const renderClausesList = () => (
//         <div className="p-6 border-b border-gray-200">
//             <div className="mt-6">
//                 <div className="flex items-center justify-between mb-3">
//                     <h3 className="text-sm font-semibold">Amendment Clauses</h3>
//                     {selectedClause && (
//                         <button
//                             onClick={handleBackToClauses}
//                             className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
//                         >
//                             ← Clear selection
//                         </button>
//                     )}
//                 </div>

//                 {clauseEntries.length === 0 ? (
//                     <div className="text-gray-500 text-xs">
//                         No clauses available
//                     </div>
//                 ) : (
//                     <div className="grid gap-3 md:grid-cols-2">
//                         {clauseEntries.map(([key, clause]: any) => (
//                             <button
//                                 type="button"
//                                 key={key}
//                                 onClick={() => handleClauseSelect(key)}
//                                 className={`text-left p-6 border rounded-lg cursor-pointer transition-colors ${
//                                     selectedClause === key
//                                         ? "border-blue-500 bg-blue-50"
//                                         : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
//                                 }`}
//                             >
//                                 <div className="font-medium text-xs mb-1">
//                                     {clause.title}
//                                 </div>
//                             </button>
//                         ))}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );

//     const renderMainTabs = () => (
//         <div className="border-b border-gray-200">
//             <div className="flex gap-6 px-6">
//                 {Object.entries(TAB_OPTIONS.MAIN).map(([key, value]) => (
//                     <button
//                         key={value}
//                         onClick={() => setActiveTab(value as MainTabType)}
//                         className={`py-3 text-sm font-medium border-b-2 transition-colors ${
//                             activeTab === value
//                                 ? "border-blue-600 text-blue-600"
//                                 : "border-transparent text-gray-600 hover:text-gray-900"
//                         }`}
//                     >
//                         {key.charAt(0) + key.slice(1).toLowerCase()}
//                     </button>
//                 ))}
//             </div>
//         </div>
//     );

//     const renderEditorTab = () => (
//         <div className="h-full flex flex-col">
//             <div className="flex-1">
//                 <textarea
//                     value={clauseText || editorContent}
//                     onChange={(e) => {
//                         if (isEditingClause) {
//                             setClauseText(e.target.value);
//                         } else {
//                             setEditorContent(e.target.value);
//                         }
//                     }}
//                     className="w-full h-full min-h-[300px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm bg-white"
//                     placeholder="Start drafting your lease amendment here..."
//                 />
//             </div>

//             {isEditingClause && (
//                 <button
//                     onClick={handleUpdateClause}
//                     disabled={clauseUpdateLoading}
//                     className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                     {clauseUpdateLoading ? <LoadingOverlay visible /> : "Update Clause"}
//                 </button>
//             )}
//         </div>
//     );

//     const renderPreviewTab = () => (
//         <div className="prose max-w-none bg-white p-8 border border-gray-200 rounded-lg">
//             <div className="whitespace-pre-wrap leading-relaxed text-sm">
//                 {isEditingClause
//                     ? clauseText || "No content to preview"
//                     : editorContent || "No content to preview"}
//             </div>
//         </div>
//     );

//     const renderCompareTab = () => (
//         <div className="space-y-6">
//             {/* Original Lease Section */}
//             <div className="border border-gray-200 rounded-lg p-6 bg-red-50">
//                 <h3 className="font-semibold text-gray-900 mb-3 text-base">
//                     Original Lease (Relevant Sections)
//                 </h3>
//                 <div className="bg-white p-6 rounded border border-red-200">
//                     {selectedClause && amendment?.internal_review_clauses?.[selectedClause] ? (
//                         <>
//                             <div className="text-sm font-semibold text-gray-900 mb-3">
//                                 {amendment.internal_review_clauses[selectedClause].title}
//                             </div>
//                             <div className="text-sm text-gray-700 leading-relaxed">
//                                 {amendment.internal_review_clauses[selectedClause].clause_details}
//                             </div>
//                         </>
//                     ) : (
//                         <div className="text-sm text-gray-500">
//                             No clause selected. Please select a clause from the Amendment Clauses section above.
//                         </div>
//                     )}
//                 </div>
//             </div>

//             {/* Proposed Amendment Section */}
//             <div className="border border-gray-200 rounded-lg p-6 bg-green-50">
//                 <h3 className="font-semibold text-gray-900 mb-3 text-base">
//                     Proposed Amendment
//                 </h3>
//                 <div className="bg-white p-6 rounded border border-green-200">
//                     {selectedClause ? (
//                         <>
//                             <div className="text-sm font-semibold text-gray-900 mb-3">
//                                 Section 1. {clauseHeading?.toUpperCase() || "MODIFICATION"}
//                             </div>
//                             <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
//                                 {clauseText || "No proposed changes yet."}
//                             </div>
//                         </>
//                     ) : (
//                         <div className="text-sm text-gray-500">
//                             No proposed changes yet. Please edit the clause in the Editor tab.
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );

//     const renderMainContent = () => (
//         <div className="flex-1 overflow-y-auto p-6">
//             {activeTab === TAB_OPTIONS.MAIN.EDITOR && renderEditorTab()}
//             {activeTab === TAB_OPTIONS.MAIN.PREVIEW && renderPreviewTab()}
//             {activeTab === TAB_OPTIONS.MAIN.COMPARE && renderCompareTab()}
//         </div>
//     );

//     const renderVariablesPanel = () => (
//         <div>
//             <h3 className="font-semibold mb-3 text-sm">
//                 Amendment Variables
//             </h3>

//             <div className="space-y-3">
//                 {/* Dynamically render all variables */}
//                 {Object.entries(variables).map(([key, value]) => {
//                     const isOld = isOldVariableKey(key);

//                     return (
//                         <div key={key}>
//                             <label className="block text-xs font-medium text-gray-700 mb-1">
//                                 {formatVariableLabel(key)}
//                             </label>
//                             <input
//                                 type="text"
//                                 value={value}
//                                 readOnly={isOld}
//                                 onChange={(e) => handleVariableChange(key, e.target.value)}
//                                 className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm
//                                     ${isOld ? "bg-gray-100 text-gray-500 cursor-not-allowed" : ""}`}
//                                 placeholder={`Enter ${formatVariableLabel(key).toLowerCase()}`}
//                             />
//                         </div>
//                     );
//                 })}

//                 {/* Effective Date */}
//                 <div>
//                     <label className="block text-xs font-medium text-gray-700 mb-1">
//                         Effective Date
//                     </label>
//                     <input
//                         type="date"
//                         value={effectiveDate}
//                         onChange={(e) => setEffectiveDate(e.target.value)}
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
//                     />
//                 </div>

//                 <button
//                     onClick={handleUpdateAmendment}
//                     disabled={updateLoading}
//                     className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                     {updateLoading ? <LoadingOverlay visible /> : "Update Amendment"}
//                 </button>
//             </div>
//         </div>
//     );

//     const renderTemplatesPanel = () => (
//         <div>
//             <h3 className="font-semibold mb-3 text-sm">Templates</h3>
//             <div className="text-gray-500 text-xs">
//                 Select a template to apply to this amendment
//             </div>

//             <div className="mt-4 space-y-2">
//                 {AMENDMENT_TEMPLATES.map((template) => (
//                     <button
//                         key={template}
//                         type="button"
//                         className="w-full text-left px-3 py-2 rounded-md border border-gray-200 bg-white text-sm hover:bg-gray-50"
//                     >
//                         {template}
//                     </button>
//                 ))}
//             </div>
//         </div>
//     );

//     const renderCommentsPanel = () => (
//         <div>
//             <h3 className="font-semibold mb-3 text-sm">Comments</h3>
//             <div className="text-gray-500 text-xs">No comments yet</div>
//         </div>
//     );

//     const renderSidebarTabs = () => (
//         <div className="border-b border-gray-200">
//             <div className="flex">
//                 {Object.entries(TAB_OPTIONS.SIDEBAR).map(([key, value]) => (
//                     <button
//                         key={value}
//                         onClick={() => setActiveRightTab(value as SidebarTabType)}
//                         className={`flex-1 py-3 px-2 text-xs font-medium ${
//                             activeRightTab === value
//                                 ? "border-b-2 border-blue-600 text-blue-600"
//                                 : "text-gray-600 hover:text-gray-900"
//                         }`}
//                     >
//                         {key.charAt(0) + key.slice(1).toLowerCase()}
//                     </button>
//                 ))}
//             </div>
//         </div>
//     );

//     const renderSidebarContent = () => (
//         <div className="flex-1 overflow-y-auto p-4">
//             {activeRightTab === TAB_OPTIONS.SIDEBAR.VARIABLES && renderVariablesPanel()}
//             {activeRightTab === TAB_OPTIONS.SIDEBAR.TEMPLATES && renderTemplatesPanel()}
//             {activeRightTab === TAB_OPTIONS.SIDEBAR.COMMENTS && renderCommentsPanel()}
//         </div>
//     );

//     // ========================================================================
//     // MAIN RENDER
//     // ========================================================================

//     if (loading) return renderLoadingState();
//     if (!amendment) return renderNotFoundState();

//     return (
//         <DashboardLayout>
//             <div className="min-h-screen bg-gray-50">
//                 {renderHeader()}

//                 <div className="flex">
//                     {/* Main Content Area */}
//                     <div className="flex-1 flex flex-col bg-white">
//                         {renderClausesList()}
//                         {renderMainTabs()}
//                         {renderMainContent()}
//                     </div>

//                     {/* Sidebar */}
//                     <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
//                         {renderSidebarTabs()}
//                         {renderSidebarContent()}
//                     </div>
//                 </div>
//             </div>

//             {showPreviewModal && (
//                 <ClausePreviewModal
//                     onClose={() => setShowPreviewModal(false)}
//             clauses={getClausesArray()}
//                 />
//             )}
//         </DashboardLayout>
//     );
// };
// // Pa$$w0rd!

// export default AmendmentDetailsPage;