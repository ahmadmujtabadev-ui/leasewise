"use client";

import React, { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getEstoppelByIdAsync, updateVariablesAsync, addCommentAsync } from "@/services/estoppel/asyncthunk";
import LeaseFactsPanel from "@/components/dashboard/estoppels/draft/LeaseFactsPanel";
import VariablesPanel from "@/components/dashboard/estoppels/draft/VariablesPanel";
import CertificateEditor from "@/components/dashboard/estoppels/draft/CertificateEditor";
import CertificatePreview from "@/components/dashboard/estoppels/draft/CertificatePreview";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import CommentSection from "@/components/dashboard/estoppels/draft/commentSection";
import { DashboardLayout } from "@/components/layouts";

export default function DraftPage() {
    const router = useRouter();
    const params = useParams();
    const estoppelId = params?.id as string;
    
    const dispatch = useAppDispatch();
    const { currentEstoppel, loading, error } = useAppSelector((state) => state.estoppel);

    const [variables, setVariables] = React.useState({
        currentRent: "",
        paidThrough: "",
        securityDeposit: "",
        optionsRemaining: "",
        landlordNotices: "",
        tenantNotices: "",
        exceptionsText: "",
    });

    const [certificateBody, setCertificateBody] = React.useState("");

    // Fetch estoppel data on mount
    useEffect(() => {
        if (estoppelId) {
            dispatch(getEstoppelByIdAsync(estoppelId));
        }
    }, [estoppelId, dispatch]);

    // Populate form from API data
    useEffect(() => {
        if (currentEstoppel) {
            const vars = currentEstoppel.Varibles || {};
            setVariables({
                currentRent: String(vars.Current_Base_Rent || ""),
                paidThrough: String(vars.Paid_through || ""),
                securityDeposit: String(vars.Security_deposit || ""),
                optionsRemaining: String(vars.Options_remaining || ""),
                landlordNotices: vars.Landlord_notice_address || "",
                tenantNotices: vars.Tenant_notice_address || "",
                exceptionsText: vars.Exception_text || "",
            });

            const details = currentEstoppel.Certificate?.details || {};
            const metadata = currentEstoppel.Certificate?.metadata || {};

            const body = `ESTOPPEL CERTIFICATE

Tenant: ${metadata.tenant || "{{tenant}}"}
Landlord: ${metadata.landlord || "{{landlord}}"}
Premises: ${metadata.premises || "{{premises}}"}
Commencement Date: ${metadata.commencement_date || "{{startDate}}"}
Expiration Date: ${metadata.expiration_date || "{{endDate}}"}

1. POSSESSION AND RENEWAL
${details.possession_and_renewal || "Not Disclosed"}

2. DEFAULT STATUS
${details.default_status || "{{defaultsKnown}}"}

3. MONTHLY BASE RENT
Current Base Rent: {{currentRent}}
${details.monthly_base_rent || "Not Disclosed"}

4. ADDITIONAL CHARGES
${details.additional_charges || "Not Disclosed"}

5. NEXT RENT PAYMENT
${details.next_rent_payment || "Not Disclosed"}

6. PREPAID RENT
${details.prepaid_rent || "Not Disclosed"}

7. SECURITY DEPOSIT
Security Deposit Amount: {{securityDeposit}}
${details.security_deposit || "Not Disclosed"}

8. OFFSETS, DEFENSES, CLAIMS
${details.offsets_defenses_claims || "Not Disclosed"}

Options Remaining: {{optionsRemaining}}
Paid Through: {{paidThrough}}
Exceptions: {{exceptionsText}}

Landlord Notice Address: {{landlordNotices}}
Tenant Notice Address: {{tenantNotices}}`;

            setCertificateBody(body);
        }
    }, [currentEstoppel]);

    const leaseFacts = {
        tenant: currentEstoppel?.Certificate?.metadata?.tenant,
        landlord: currentEstoppel?.Certificate?.metadata?.landlord,
        premises: currentEstoppel?.Certificate?.metadata?.premises,
        commencement_date: currentEstoppel?.Certificate?.metadata?.commencement_date,
        expiration_date: currentEstoppel?.Certificate?.metadata?.expiration_date,
        monthly_base_rent: currentEstoppel?.Certificate?.details?.monthly_base_rent
            ? `$${currentEstoppel.Varibles?.Current_Base_Rent?.toLocaleString() || "0"}/month`
            : "—",
        paid_through: currentEstoppel?.Varibles?.Paid_through,
        security_deposit: currentEstoppel?.Varibles?.Security_deposit
            ? `$${currentEstoppel.Varibles.Security_deposit.toLocaleString()}`
            : "—",
        options_remaining: currentEstoppel?.Varibles?.Options_remaining,
        default_status: currentEstoppel?.Certificate?.details?.default_status || "—",
    };

    const handleUpdateVariables = async () => {
        if (!estoppelId) return;

        const payload = {
            Current_Base_Rent: variables.currentRent,
            Paid_through: variables.paidThrough,
            Security_deposit: variables.securityDeposit,
            Options_remaining: variables.optionsRemaining,
            Exception_text: variables.exceptionsText,
            Landlord_notice_address: variables.landlordNotices,
            Tenant_notice_address: variables.tenantNotices,
        };

        await dispatch(updateVariablesAsync({ id:estoppelId, variables: payload }));
    };

    const handleAddComment = async (text: string) => {
        if (!estoppelId) return;
        await dispatch(addCommentAsync({ estoppelId, text }));
    };

    const handleBack = () => {
        router.push(`/dashboard/estoppels/${estoppelId}/setup`);
    };

    const handleNext = () => {
        router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
    };
    // http://localhost:3000/dashboard/pages/estoppels/signature/695ece2e0d1a14a1ac72ce61

    // Error state
    if (error.getEstoppelById) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center max-w-md">
                    <div className="text-red-600 text-6xl mb-4">⚠️</div>
                    <div className="text-xl font-semibold text-gray-900 mb-2">Error Loading Estoppel</div>
                    <div className="text-gray-600 mb-4">{error.getEstoppelById}</div>
                    <button
                        onClick={() => router.push("/dashboard/estoppels")}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Back to Estoppels
                    </button>
                </div>
            </div>
        );
    }

    // No ID
    if (!estoppelId) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center max-w-md">
                    <div className="text-gray-400 text-6xl mb-4">📄</div>
                    <div className="text-xl font-semibold text-gray-900 mb-2">No Estoppel ID</div>
                    <div className="text-gray-600 mb-4">Unable to find estoppel ID in the URL.</div>
                    <button
                        onClick={() => router.push("/dashboard/estoppels")}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Back to Estoppels
                    </button>
                </div>
            </div>
        );
    }

    // Loading state
    if (loading.getEstoppelById) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <div className="text-lg font-medium">Loading estoppel data...</div>
                </div>
            </div>
        );
    }

    // No data
    if (!currentEstoppel) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center max-w-md">
                    <div className="text-gray-400 text-6xl mb-4">📭</div>
                    <div className="text-xl font-semibold text-gray-900 mb-2">Estoppel Not Found</div>
                    <div className="text-gray-600 mb-4">The requested estoppel could not be found.</div>
                    <button
                        onClick={() => router.push("/dashboard/estoppels")}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Back to Estoppels
                    </button>
                </div>
            </div>
        );
    }

    return (
        <DashboardLayout>
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="w-full mx-auto">
                {/* Step indicator */}
                <div className="mb-6">
                    <div className="flex items-center gap-8 mb-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-medium">
                                ✓
                            </div>
                            <span className="text-sm font-medium text-gray-600">Setup</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
                                2
                            </div>
                            <span className="text-sm font-medium">Draft</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center text-sm font-medium">
                                3
                            </div>
                            <span className="text-sm text-gray-600">Finalize</span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    {/* Left panel */}
                    <div className="col-span-12 lg:col-span-3 space-y-4">
                        <LeaseFactsPanel 
                            facts={leaseFacts}
                            estoppelId={estoppelId}
                            onUpdate={() => dispatch(getEstoppelByIdAsync(estoppelId))}
                        />
                        <VariablesPanel 
                            value={variables}
                            onChange={setVariables}
                            onSave={handleUpdateVariables}
                            saving={loading.updateVariables}
                        />
                    </div>

                    {/* Right panel */}
                    <div className="col-span-12 lg:col-span-9 space-y-4">
                        <CertificateEditor 
                            value={certificateBody}
                            onChange={setCertificateBody}
                        />
                        <CertificatePreview
                            facts={leaseFacts}
                            variables={variables}
                            body={certificateBody}
                        />
                        <CommentSection 
                            estoppelId={estoppelId}
                            onAddComment={handleAddComment}
                            adding={loading.addComment}
                        />

                        <div className="flex items-center justify-end gap-3 pt-4">
                            <button
                                onClick={handleBack}
                                className="h-10 rounded-md border border-gray-300 text-sm px-6 hover:bg-gray-50 transition-colors"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleNext}
                                disabled={loading.submitEstoppel}
                                className="h-10 rounded-md bg-blue-600 text-white text-sm font-medium px-6 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading.submitEstoppel ? "Saving..." : "Next"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </DashboardLayout>
    );
}