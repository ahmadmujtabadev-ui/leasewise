import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
    getAmendmentDetailsAsync,
    updateClauseAsync,
    updateAmendmentAsync,
    updateAmendmentVariablesAsync,
} from "@/services/ammendment/asyncThunk";
import { Save, Eye, Send, MoreVertical, ArrowLeft } from "lucide-react";

const AmendmentDetailsPage: React.FC = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { id: amendmentId } = router.query;

    const [activeTab, setActiveTab] =
        useState<"editor" | "preview" | "compare">("editor");
    const [activeRightTab, setActiveRightTab] = useState<
        "clauses" | "variables" | "templates" | "comments"
    >("clauses");
    const [editorContent, setEditorContent] = useState("");
    const [selectedClause, setSelectedClause] = useState<string | null>(null);
    const [clauseHeading, setClauseHeading] = useState("");
    const [clauseText, setClauseText] = useState("");

    // Variables state
    const [currentRent, setCurrentRent] = useState("");
    const [newRent, setNewRent] = useState("");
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

    useEffect(() => {
        if (amendment?.variables?.data) {
            setCurrentRent(amendment.variables.data.old_rent || "");
            setNewRent(amendment.variables.data.new_rent || "");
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
                        old_rent: currentRent,
                        new_rent: newRent,
                    },
                    effective_date: effectiveDate,
                },
            })
        );
    };

    // const handleUpdateAmmendment = async () => {
    //     if (!amendmentId || typeof amendmentId !== "string") return;

    //     await dispatch(
    //         updateAmendmentVariablesAsync({
    //             id: amendmentId,
    //             body: {
    //                 variables: {
    //                     old_rent: currentRent,
    //                     new_rent: newRent,
    //                 },
    //                 effective_date: effectiveDate,
    //             },
    //         })
    //     );
    // };

    const handleSave = () => {
        console.log("Saving amendment...");
    };

    const handlePreview = () => {
        setActiveTab("preview");
    };

    const handleSendForReview = () => {
        console.log("Sending for review...");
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

    // const handleUpdateVariables = async () => {
    //     if (!amendmentId || typeof amendmentId !== "string") return;

    //     await dispatch(
    //         updateAmendmentAsync({
    //             id: amendmentId,
    //             body: {
    //                 variables: {
    //                     old_rent: currentRent,
    //                     new_rent: newRent,
    //                 },
    //                 effective_date: effectiveDate,
    //             } as any,
    //         })
    //     );
    // };

    const handleBackToClauses = () => {
        setSelectedClause(null);
        setClauseHeading("");
        setClauseText("");
        // restore main amendment text in editor when leaving clause edit
        if (amendment?.amendments) {
            setEditorContent(amendment.amendments);
        }
    };

    const handleNext = () => {
        router.push(`/dashboard/pages/ammendments/review/${amendmentId}`);
    };

    const handleBack = () =>
        router.push(`/dashboard/pages/lease/view/${amendment?.base_lease_id}`);

    if (loading || !amendmentId) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-screen">
                    <div className="text-lg">Loading amendment details...</div>
                </div>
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
                {/* Header */}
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
                                <h1 className="text-xl font-semibold">
                                    Amendment {amendment.title || "legal aggrement"}
                                </h1>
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
                                onClick={handleSave}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                <Save className="w-4 h-4" />
                                Save
                            </button>
                            <button
                                onClick={handlePreview}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                <Eye className="w-4 h-4" />
                                Preview
                            </button>
                            <button
                                onClick={handleSendForReview}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                <Send className="w-4 h-4" />
                                Send for Review
                            </button>
                            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                <MoreVertical className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex ">
                    {/* Left Panel */}
                    <div className="flex-1 flex flex-col bg-white">
                        {/* Amendment Info + Clauses */}
                        <div className="p-6 border-b border-gray-200">
                            {/* <h2 className="text-base font-semibold mb-4">Amendment Draft</h2> */}

                            <div className="space-y-3">
                                {/* Current Rent */}
                                {/* <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="text-xs text-gray-600 mb-1">Current Rent</div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-base font-semibold text-green-600">
                                            Monthly rent: $
                                            {amendment.variables?.data?.old_rent || "16002.25"}
                                        </span>
                                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded">
                                            Due: 1st of each month
                                        </span>
                                    </div>
                                </div> */}

                                {/* Lease Term */}
                                {/* <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="text-xs text-gray-600 mb-1">Lease Term</div>
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                            Start: January 1, 2023  
                                        </span>
                                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">
                                            End: December 31, 2024
                                        </span>
                                    </div>
                                </div> */}

                                {/* Parties */}
                                {/* <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="text-xs text-gray-600 mb-1">Parties</div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                                            Landlord:{" "}
                                            {amendment.partyInfo?.landlord_name || "landloard fair"}
                                        </span>
                                        <span className="px-3 py-1 bg-green-50 text-green-700 text-xs rounded-full">
                                            Tenant:{" "}
                                            {amendment.partyInfo?.tenant_name || "qqw jon"}
                                        </span>
                                    </div>
                                </div> */}
                            </div>

                            {/* Amendment Clauses – moved here from right panel */}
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
                                                className={`text-left p-3 border rounded-lg cursor-pointer transition-colors ${selectedClause === key
                                                    ? "border-blue-500 bg-blue-50"
                                                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                                    }`}
                                            >
                                                <div className="font-medium text-xs mb-1">
                                                    {clause.title}
                                                </div>
                                                {/* <div className="text-xs text-gray-600 line-clamp-3 mb-2">
                                                    {clause.clause_details}
                                                </div> */}
                                                <span
                                                    className={`inline-block px-2 py-0.5 rounded text-xs ${clause.status === "Pending"
                                                        ? "bg-yellow-100 text-yellow-800"
                                                        : clause.status === "Approved"
                                                            ? "bg-green-100 text-green-800"
                                                            : "bg-gray-100 text-gray-800"
                                                        }`}
                                                >
                                                    {clause.status}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Editor Tabs */}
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

                        {/* Editor Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {activeTab === "editor" && (
                                console.log("clause text---->", clauseText),
                                console.log("editor context -------->", editorContent),
                                <div className="h-full flex flex-col">
                                    {/* {isEditingClause && (
                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Clause Heading
                                            </label>
                                            <input
                                                type="text"
                                                value={clauseHeading}
                                                onChange={(e) => setClauseHeading(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                            />
                                        </div>
                                    )} */}

                                    {/* Textarea now lives in a flex-1 wrapper so it expands nicely */}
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
                                            {clauseUpdateLoading ? "Updating..." : "Update Clause"}
                                        </button>
                                    )}
                                </div>
                            )}

                            {activeTab === "preview" && (
                                <div className="prose max-w-none bg-white p-8 border border-gray-200 rounded-lg">
                                    <div className="whitespace-pre-wrap leading-relaxed text-sm">
                                        {/* show clause text if editing a clause, otherwise full amendment text */}
                                        {isEditingClause
                                            ? clauseText || "No content to preview"
                                            : editorContent || "No content to preview"}
                                    </div>
                                </div>
                            )}

                            {activeTab === "compare" && (
                                <div className="space-y-6">
                                    <div className="border border-gray-200 rounded-lg p-6 bg-red-50">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                                            Original Lease (Relevant Sections)
                                        </h3>
                                        <div className="bg-white p-4 rounded border border-red-200">
                                            <div className="text-sm font-medium text-gray-700 mb-2">
                                                Section 3. RENT
                                            </div>
                                            <div className="text-sm text-gray-600">
                                                Monthly rent shall be $
                                                {amendment.variables?.data?.old_rent || "16002.25"}, payable in
                                                advance on the first day of each month.
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border border-gray-200 rounded-lg p-6 bg-green-50">
                                        <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                                            Proposed Amendment
                                        </h3>
                                        <div className="bg-white p-4 rounded border border-green-200">
                                            <div className="text-sm font-medium text-gray-700 mb-2">
                                                Section 1. RENT MODIFICATION
                                            </div>
                                            <div className="text-sm text-gray-600 whitespace-pre-wrap">
                                                {isEditingClause
                                                    ? clauseText || "No proposed changes yet."
                                                    : editorContent || "No proposed changes yet."}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-2">
                                        <button
                                            onClick={handleNext}
                                            className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
                        <div className="border-b border-gray-200">
                            <div className="flex">
                                {/* <button
                                    onClick={() => setActiveRightTab("clauses")}
                                    className={`flex-1 py-3 px-2 text-xs font-medium ${activeRightTab === "clauses"
                                            ? "border-b-2 border-blue-600 text-blue-600"
                                            : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Clauses
                                </button> */}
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
                            {/* {activeRightTab === "clauses" && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-sm">Amendment Clauses</h3>
                                    <div className="text-gray-500 text-xs">
                                        Clause cards are now shown in the Amendment Draft section
                                        above. Click a clause there to edit it.
                                    </div>
                                </div>
                            )} */}

                            {activeRightTab === "variables" && (
                                <div>
                                    <h3 className="font-semibold mb-3 text-sm">
                                        Amendment Variables
                                    </h3>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                                Current Rent
                                            </label>
                                            <input
                                                type="text"
                                                value={currentRent}
                                                onChange={(e) => setCurrentRent(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                                placeholder="$3,200.00"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                                New Rent
                                            </label>
                                            <input
                                                type="text"
                                                value={newRent}
                                                onChange={(e) => setNewRent(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                                placeholder="$3,400.00"
                                            />
                                        </div>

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
                                            {updateLoading ? "Updating..." : "Update Amendment"}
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
        </DashboardLayout>
    );
};

export default AmendmentDetailsPage;
