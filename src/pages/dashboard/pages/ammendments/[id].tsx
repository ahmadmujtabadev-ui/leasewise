/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
    getAmendmentDetailsAsync,
    updateClauseAsync,
    updateAmendmentVariablesAsync,
} from "@/services/ammendment/asyncThunk";
import { ArrowLeft, Eye } from "lucide-react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import ClausePreviewModal from "@/components/models/ClausePreviewModal";

const amendmentTemplates = [
    "Rent Increase Template",
    "Term Extension Template",
    "Pet Policy Amendment",
    "Parking Amendment"
];

const AmendmentDetailsPage: React.FC = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { id: amendmentId } = router.query;
    const [activeTab, setActiveTab] =
        useState<"editor" | "preview" | "compare">("editor");
    const [activeRightTab, setActiveRightTab] = useState<
        "variables" | "templates" | "comments"
    >("variables");
    const [editorContent, setEditorContent] = useState("");
    const [selectedClause, setSelectedClause] = useState<string | null>(null);
    const [clauseHeading, setClauseHeading] = useState("");
    const [clauseText, setClauseText] = useState("");
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    
    // Dynamic variables state
    const [variables, setVariables] = useState<Record<string, string>>({});
    const [effectiveDate, setEffectiveDate] = useState("");
    
    const {
        current: amendment,
        currentLoading: loading,
        clauseUpdateLoading,
        updateLoading,
    } = useAppSelector((state) => state.ammendment);
   
    useEffect(() => {
        if (amendment?.amendments) {
            setEditorContent(amendment.amendments);
        }
    }, [amendment]);

    // Populate variables dynamically from backend
    useEffect(() => {
        if (amendment?.variables?.data) {
            const variablesData: Record<string, string> = {};
            Object.entries(amendment.variables.data).forEach(([key, value]) => {
                if (key !== "EFFECTIVEDATE") {
                    variablesData[key] = String(value);
                }
            });
            setVariables(variablesData);
        }
        
        if (amendment?.amendment_details?.effective_date) {
            setEffectiveDate(
                amendment.amendment_details.effective_date.split("T")[0]
            );
        }
    }, [amendment]);

    useEffect(() => {
        if (amendmentId && typeof amendmentId === "string") {
            dispatch(getAmendmentDetailsAsync(amendmentId));
        }
    }, [amendmentId, dispatch]);

    const handleUpdateAmmendment = async () => {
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
    };

    const handleVariableChange = (key: string, value: string) => {
        setVariables(prev => ({
            ...prev,
            [key]: value
        }));
    };

    // Format variable key for display (convert snake_case to Title Case)
    const formatVariableLabel = (key: string): string => {
        return key
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const handleClauseSelect = (clauseKey: string) => {
        if (!amendment?.internal_review_clauses) return;
        const clause = amendment.internal_review_clauses[clauseKey];
        setSelectedClause(clauseKey);
        setClauseHeading(clause.title);
        setClauseText(clause.current_version);
        setActiveTab("editor");
    };

    const handleUpdateClause = async () => {
        if (!amendmentId || typeof amendmentId !== "string" || !selectedClause)
            return;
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
    };

    const handleBackToClauses = () => {
        setSelectedClause(null);
        setClauseHeading("");
        setClauseText("");
        if (amendment?.amendments) {
            setEditorContent(amendment.amendments);
        }
    };

    const handleNext = () => {
        router.push(`/dashboard/pages/ammendments/review/${amendmentId}`);
    };

    const handleBack = () =>
        router.push(`/dashboard/pages/ammendments`);

    const getClausesArray = () => {
        if (!amendment?.internal_review_clauses) return [];
        return Object.entries(amendment.internal_review_clauses).map(([key, clause]: any) => ({
            id: key,
            bullet_number: clause.title,
            name: clause.title,
            category: "Amendment Clauses",
            current_version: clause.current_version,
            status: clause.status || 'pending',
            risk: clause.risk || 'Low'
        }));
    };

    if (loading) {
        return (
            <DashboardLayout>
                <LoadingOverlay visible />
            </DashboardLayout>
        );
    }

    if (!amendment) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-screen">
                    <div className="text-lg">Amendment not found</div>
                </div>
            </DashboardLayout>
        );
    }

    const clauses = amendment.internal_review_clauses || {};
    const clauseEntries = Object.entries(clauses);
    const isEditingClause = !!selectedClause;

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleBack}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                                    <span>{amendment.base_lease_id}</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                        Saved{" "}
                                        {new Date(amendment.updated_at).toLocaleTimeString()}
                                    </span>
                                </div>
                            </div>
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

                <div className="flex ">
                    <div className="flex-1 flex flex-col bg-white">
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
                                    <div className="text-gray-500 text-xs">
                                        No clauses available
                                    </div>
                                ) : (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {clauseEntries.map(([key, clause]: any) => (
                                            <button
                                                type="button"
                                                key={key}
                                                onClick={() => handleClauseSelect(key)}
                                                className={`text-left p-6 border rounded-lg cursor-pointer transition-colors ${selectedClause === key
                                                    ? "border-blue-500 bg-blue-50"
                                                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                                    }`}
                                            >
                                                <div className="font-medium text-xs mb-1">
                                                    {clause.title}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="border-b border-gray-200">
                            <div className="flex gap-6 px-6">
                                <button
                                    onClick={() => setActiveTab("editor")}
                                    className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "editor"
                                        ? "border-blue-600 text-blue-600"
                                        : "border-transparent text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Editor
                                </button>
                                <button
                                    onClick={() => setActiveTab("preview")}
                                    className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "preview"
                                        ? "border-blue-600 text-blue-600"
                                        : "border-transparent text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Preview
                                </button>
                                <button
                                    onClick={() => setActiveTab("compare")}
                                    className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "compare"
                                        ? "border-blue-600 text-blue-600"
                                        : "border-transparent text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Compare
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {activeTab === "editor" && (
                                <div className="h-full flex flex-col">
                                    <div className="flex-1">
                                        <textarea
                                            value={clauseText || editorContent}
                                            onChange={(e) => {
                                                if (isEditingClause) {
                                                    setClauseText(e.target.value);
                                                } else {
                                                    setEditorContent(e.target.value);
                                                }
                                            }}
                                            className="w-full h-full min-h-[300px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm bg-white"
                                            placeholder="Start drafting your lease amendment here..."
                                        />
                                    </div>

                                    {isEditingClause && (
                                        <button
                                            onClick={handleUpdateClause}
                                            disabled={clauseUpdateLoading}
                                            className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {clauseUpdateLoading ? <LoadingOverlay visible/> : "Update Clause"}
                                        </button>
                                    )}
                                </div>
                            )}

                            {activeTab === "preview" && (
                                <div className="prose max-w-none bg-white p-8 border border-gray-200 rounded-lg">
                                    <div className="whitespace-pre-wrap leading-relaxed text-sm">
                                        {isEditingClause
                                            ? clauseText || "No content to preview"
                                            : editorContent || "No content to preview"}
                                    </div>
                                </div>
                            )}

                            {activeTab === "compare" && (
                                <div className="space-y-6">
                                    {/* Original Lease Section */}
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

                                    {/* Proposed Amendment Section */}
                                    <div className="border border-gray-200 rounded-lg p-6 bg-green-50">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-base">
                                            Proposed Amendment
                                        </h3>
                                        <div className="bg-white p-6 rounded border border-green-200">
                                            {selectedClause ? (
                                                <>
                                                    <div className="text-sm font-semibold text-gray-900 mb-3">
                                                        Section 1. {clauseHeading?.toUpperCase() || "MODIFICATION"}
                                                    </div>
                                                    <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                                        {clauseText || "No proposed changes yet."}
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="text-sm text-gray-500">
                                                    No proposed changes yet. Please edit the clause in the Editor tab.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
                        <div className="border-b border-gray-200">
                            <div className="flex">
                                <button
                                    onClick={() => setActiveRightTab("variables")}
                                    className={`flex-1 py-3 px-2 text-xs font-medium ${activeRightTab === "variables"
                                        ? "border-b-2 border-blue-600 text-blue-600"
                                        : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Variables
                                </button>
                                <button
                                    onClick={() => setActiveRightTab("templates")}
                                    className={`flex-1 py-3 px-2 text-xs font-medium ${activeRightTab === "templates"
                                        ? "border-b-2 border-blue-600 text-blue-600"
                                        : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Templates
                                </button>
                                <button
                                    onClick={() => setActiveRightTab("comments")}
                                    className={`flex-1 py-3 px-2 text-xs font-medium ${activeRightTab === "comments"
                                        ? "border-b-2 border-blue-600 text-blue-600"
                                        : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Comments
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4">
                            {activeRightTab === "variables" && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-sm">
                                        Amendment Variables
                                    </h3>

                                    <div className="space-y-3">
                                        {/* Dynamically render all variables */}
                                        {Object.entries(variables).map(([key, value]) => (
                                            <div key={key}>
                                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                                    {formatVariableLabel(key)}
                                                </label>
                                                <input
                                                    type="text"
                                                    value={value}
                                                    onChange={(e) => handleVariableChange(key, e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                                    placeholder={`Enter ${formatVariableLabel(key).toLowerCase()}`}
                                                />
                                            </div>
                                        ))}

                                        {/* Effective Date - Always shown */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                                Effective Date
                                            </label>
                                            <input
                                                type="date"
                                                value={effectiveDate}
                                                onChange={(e) => setEffectiveDate(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                            />
                                        </div>

                                        <button
                                            onClick={handleUpdateAmmendment}
                                            disabled={updateLoading}
                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {updateLoading ? <LoadingOverlay visible/> : "Update Amendment"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeRightTab === "templates" && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-sm">Templates</h3>
                                    <div className="text-gray-500 text-xs">
                                        Select a template to apply to this amendment
                                    </div>

                                    <div className="mt-4 space-y-2">
                                        {amendmentTemplates.map((template) => (
                                            <button
                                                key={template}
                                                type="button"
                                                className="w-full text-left px-3 py-2 rounded-md border border-gray-200 bg-white text-sm hover:bg-gray-50"
                                            >
                                                {template}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeRightTab === "comments" && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-sm">Comments</h3>
                                    <div className="text-gray-500 text-xs">No comments yet</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {showPreviewModal && (
                <ClausePreviewModal
                    onClose={() => setShowPreviewModal(false)}
                    clauses={getClausesArray()}
                />
            )}
        </DashboardLayout>
    );
};

export default AmendmentDetailsPage;