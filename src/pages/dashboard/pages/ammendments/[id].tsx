// File: pages/amendments/[id].tsx or app/amendments/[id]/page.tsx
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router"; // For Pages Router
// import { useParams, useRouter } from "next/navigation"; // For App Router
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAmendmentDetailsAsync } from "@/services/ammendment/asyncThunk";
import { Save, Eye, Send, MoreVertical, Calendar } from "lucide-react";

const AmendmentDetailsPage: React.FC = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { id: amendmentId } = router.query; // For Pages Router
    // const params = useParams(); // For App Router
    // const amendmentId = params.id as string; // For App Router

    const [activeTab, setActiveTab] = useState<"editor" | "preview" | "compare">("editor");
    const [activeRightTab, setActiveRightTab] = useState<"variables" | "templates" | "comments">("variables");
    const [editorContent, setEditorContent] = useState("");

    // Get amendment details from Redux store
    const { current: amendment, currentLoading: loading } = useAppSelector((state) => state.ammendment);

    // Load amendment draft content into editor when amendment is loaded
    useEffect(() => {
        if (amendment?.amendments) {
            setEditorContent(amendment.amendments);
        }
    }, [amendment]);

    useEffect(() => {
        if (amendmentId && typeof amendmentId === 'string') {
            dispatch(getAmendmentDetailsAsync(amendmentId));
        }
    }, [amendmentId, dispatch]);

    const handleSave = () => {
        console.log("Saving amendment...");
        // Implement save logic
    };

    const handlePreview = () => {
        console.log("Opening preview...");
        // Implement preview logic
    };

    const handleSendForReview = () => {
        console.log("Sending for review...");
        // Implement send for review logic
    };

    const handleUpdateAmendment = () => {
        console.log("Updating amendment with variables...");
        // Implement update logic
    };

    const handleNext = () => {
        console.log("Moving to signature step...");
        // Save the current draft content before moving to signature
        if (editorContent) {
            // You can dispatch an update action here to save the draft
            // dispatch(updateAmendmentAsync({ id: amendmentId, content: editorContent }));
        }
        // Navigate to signature page
        router.push( `/dashboard/pages/ammendments/review/${amendmentId}`);
    };

      const handleBack = () => router.push(`/dashboard/pages/lease/view${id}`);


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

    return (
        <DashboardLayout>
            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl font-semibold">
                                Amendment {amendment.title || `AMD-${String(amendmentId).slice(-3)}`}
                            </h1>
                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                                <span>{amendment.base_lease_id}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                    Saved {new Date(amendment.updated_at).toLocaleTimeString()}
                                </span>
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

                <div className="flex h-[calc(100vh-80px)]">
                    {/* Left Panel */}
                    <div className="flex-1 flex flex-col bg-white border-r border-gray-200">
                        {/* Amendment Info Cards */}
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-semibold mb-4">Amendment Draft</h2>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                {/* Current Rent */}
                                <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="text-sm text-gray-600 mb-2">Current Rent</div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-semibold text-green-600">
                                            Monthly rent: $3,200.00
                                        </span>
                                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded">
                                            Due: 1st of each month
                                        </span>
                                    </div>
                                </div>

                                {/* Lease Term */}
                                <div className="border border-gray-200 rounded-lg p-4">
                                    <div className="text-sm text-gray-600 mb-2">Lease Term</div>
                                    <div className="flex items-center gap-2">
                                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded">
                                            Start: January 1, 2023
                                        </span>
                                        <span className="px-2 py-1 bg-red-100 text-red-800 text-sm rounded">
                                            End: December 31, 2024
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Parties */}
                            <div className="border border-gray-200 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-2">Parties</div>
                                <div className="flex items-center gap-2">
                                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                                        Landlord: {amendment.partyInfo?.landlord_name || "Acme Properties LLC"}
                                    </span>
                                    <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                                        Tenant: {amendment.partyInfo?.tenant_name || "Sarah Chen"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Editor Tabs */}
                        <div className="border-b border-gray-200">
                            <div className="flex gap-4 px-6">
                                <button
                                    onClick={() => setActiveTab("editor")}
                                    className={`py-3 px-1 border-b-2 transition-colors ${activeTab === "editor"
                                            ? "border-blue-600 text-blue-600"
                                            : "border-transparent text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Editor
                                </button>
                                <button
                                    onClick={() => setActiveTab("preview")}
                                    className={`py-3 px-1 border-b-2 transition-colors ${activeTab === "preview"
                                            ? "border-blue-600 text-blue-600"
                                            : "border-transparent text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Preview
                                </button>
                                <button
                                    onClick={() => setActiveTab("compare")}
                                    className={`py-3 px-1 border-b-2 transition-colors ${activeTab === "compare"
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
                                <textarea
                                    value={editorContent}
                                    onChange={(e) => setEditorContent(e.target.value)}
                                    className="w-full h-full min-h-[400px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono text-sm"
                                    placeholder="Start drafting your lease amendment here.."
                                />
                            )}
                            {activeTab === "preview" && (
                                <div className="prose max-w-none bg-white p-8 border border-gray-200 rounded-lg">
                                    <div className="whitespace-pre-wrap leading-relaxed">
                                        {editorContent || "No content to preview"}
                                    </div>
                                </div>
                            )}
                            {activeTab === "compare" && (
                                <div className="space-y-6">
                                    {/* Original Lease Section */}
                                    <div className="border border-gray-200 rounded-lg p-6 bg-red-50">
                                        <h3 className="font-semibold text-gray-900 mb-3">
                                            Original Lease (Relevant Sections)
                                        </h3>
                                        <div className="bg-white p-4 rounded border border-red-200">
                                            <div className="text-sm font-medium text-gray-700 mb-2">Section 3. RENT</div>
                                            <div className="text-sm text-gray-600">
                                                Monthly rent shall be $3,200.00, payable in advance on the first day of each month.
                                            </div>
                                        </div>
                                    </div>

                                    {/* Proposed Amendment Section */}
                                    <div className="border border-gray-200 rounded-lg p-6 bg-green-50">
                                        <h3 className="font-semibold text-gray-900 mb-3">
                                            Proposed Amendment
                                        </h3>
                                        <div className="bg-white p-4 rounded border border-green-200">
                                            <div className="text-sm font-medium text-gray-700 mb-2">Section 1. RENT MODIFICATION</div>
                                            <div className="text-sm text-gray-600">
                                                The monthly rent shall be increased from $3,200.00 to $3,400.00, effective February 1, 2024.
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Bottom Action Bar with Next Button */}
                        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
                            <div className="flex justify-between items-center">
                                <div className="text-sm text-gray-600">
                                    {activeTab === "editor" && "Draft your amendment content"}
                                    {activeTab === "preview" && "Review your amendment"}
                                    {activeTab === "compare" && "Compare original lease with proposed changes"}
                                </div>
                                <button
                                    onClick={handleNext}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div className="w-96 bg-white flex flex-col">
                        {/* Right Tabs */}
                        <div className="border-b border-gray-200">
                            <div className="flex">
                                <button
                                    onClick={() => setActiveRightTab("variables")}
                                    className={`flex-1 py-3 px-4 text-sm font-medium ${activeRightTab === "variables"
                                            ? "border-b-2 border-blue-600 text-blue-600"
                                            : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Variables
                                </button>
                                <button
                                    onClick={() => setActiveRightTab("templates")}
                                    className={`flex-1 py-3 px-4 text-sm font-medium ${activeRightTab === "templates"
                                            ? "border-b-2 border-blue-600 text-blue-600"
                                            : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Templates
                                </button>
                                <button
                                    onClick={() => setActiveRightTab("comments")}
                                    className={`flex-1 py-3 px-4 text-sm font-medium ${activeRightTab === "comments"
                                            ? "border-b-2 border-blue-600 text-blue-600"
                                            : "text-gray-600 hover:text-gray-900"
                                        }`}
                                >
                                    Comments
                                </button>
                            </div>
                        </div>

                        {/* Right Panel Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {activeRightTab === "variables" && (
                                <div>
                                    <h3 className="font-semibold mb-4">Amendment Variables</h3>

                                    <div className="space-y-4">
                                        {/* Current Rent */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Current Rent
                                            </label>
                                            <input
                                                type="text"
                                                defaultValue="$3,200.00"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>

                                        {/* New Rent */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                New Rent
                                            </label>
                                            <input
                                                type="text"
                                                defaultValue="$3,400.00"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>

                                        {/* Effective Date */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Effective Date
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    defaultValue={amendment.amendment_details?.effective_date?.split('T')[0] || "2024-01-02"}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                            </div>
                                        </div>

                                        {/* Update Button */}
                                        <button
                                            onClick={handleUpdateAmendment}
                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                                        >
                                            Update Amendment
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeRightTab === "templates" && (
                                <div>
                                    <h3 className="font-semibold mb-4">Templates</h3>
                                    <div className="text-gray-500 text-sm">
                                        Select a template to apply to this amendment
                                    </div>
                                </div>
                            )}

                            {activeRightTab === "comments" && (
                                <div>
                                    <h3 className="font-semibold mb-4">Comments</h3>
                                    <div className="text-gray-500 text-sm">
                                        No comments yet
                                    </div>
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