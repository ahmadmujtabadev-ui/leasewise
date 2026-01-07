import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { submitEstoppelAsync } from "@/services/estoppel/asyncthunk";
import { useAppDispatch, useAppSelector } from "./hooks";
import { EstoppelVariables } from "@/components/dashboard/estoppels/draft/VariablesPanel";
import { DEFAULT_TEMPLATE } from "@/utils/estoppels/template";

export function useEstoppelWizard() {
    const dispatch = useAppDispatch();
    const router = useRouter();
    const { currentEstoppel, loading } = useAppSelector((s) => s.estoppel);

    const [step, setStep] = useState(1);

    const [setup, setSetup] = useState({
        base_lease_id: "",
        lease_file: null as File | null,

        title: "",
        requested_by: "Landlord" as "Landlord" | "Tenant" | "Lender" | "Other",

        requester_name: "",
        requester_email: "",
        requester_title: "",
        requester_company: "",

        send_copies_to: "",
        purpose: "Refinance",

        attachments_note: "",

        signer_name: "",
        signer_email: "",
        signer_title: "",
        signer_company: "",

        cc_recipients: "",
    });

    const [variables, setVariables] = useState<EstoppelVariables>({
        currentRent: "",
        paidThrough: "",
        securityDeposit: "",
        optionsRemaining: "",
        landlordNotices: "",
        tenantNotices: "",
        exceptionsText: "",
    });

    const [certificateBody, setCertificateBody] = useState(DEFAULT_TEMPLATE);

    const leaseFacts = useMemo(() => {
        const f = (currentEstoppel as any)?.leaseFacts || (currentEstoppel as any)?.lease_facts;

        return (
            f ?? {
                leaseStart: "2024-02-29",
                leaseEnd: "2027-02-27",
                baseRent: "",
                paidThrough: "",
                deposit: "",
                optionsRemaining: "",
                defaultsKnown: "none",
            }
        );
    }, [currentEstoppel]);

    const loadingSubmit = loading.submitEstoppel || loading.uploadEstoppel;

    /**
     * STEP 1 → STEP 2
     * Setup complete → Navigate to Draft page
     */
    async function handleContinueToDraft() {
        const payload: any = {
            base_lease_id: setup.base_lease_id || undefined,
            title: setup.title,
            requested_by: setup.requested_by,

            requester_name: setup.requester_name,
            requester_email: setup.requester_email,
            requester_title: setup.requester_title,
            requester_company: setup.requester_company,

            send_copies_to: setup.send_copies_to || undefined,
            purpose: setup.purpose,

            attachments_note: setup.attachments_note || undefined,

            signer_name: setup.signer_name,
            signer_email: setup.signer_email,
            signer_title: setup.signer_title,
            signer_company: setup.signer_company,

            cc_recipients: setup.cc_recipients || undefined,

            lease_file: setup.lease_file || undefined,

            status: "Draft",
        };

        const res = await dispatch(submitEstoppelAsync(payload));

        if (submitEstoppelAsync.fulfilled.match(res)) {
            const estoppelId = res.payload?.id || res.payload?._id;

            if (estoppelId) {
                console.log("✅ Step 1 Complete: Estoppel created with ID:", estoppelId);
                
                // Navigate to Draft page (Step 2)
                router.push(`/dashboard/pages/estoppel/draft/${estoppelId}`);
            } else {
                console.error("❌ No ID returned, cannot proceed");
            }
        } else {
            console.error("❌ Failed to create estoppel:", res.error);
        }
    }

    /**
     * STEP 2 → STEP 3
     * Draft complete → Navigate to Signature page
     */
    async function handleSaveDraftAndNext() {
        const estoppelId = (currentEstoppel as any)?.id ?? (currentEstoppel as any)?._id;

        if (!estoppelId) {
            console.error("❌ No estoppel ID found for saving draft");
            return;
        }

        const payload: any = {
            estoppel_id: estoppelId,
            variables: {
                currentRent: variables.currentRent,
                paidThrough: variables.paidThrough,
                securityDeposit: variables.securityDeposit,
                optionsRemaining: variables.optionsRemaining,
                landlordNotices: variables.landlordNotices,
                tenantNotices: variables.tenantNotices,
                exceptionsText: variables.exceptionsText,
            },
            certificate_body: certificateBody,
            status: "Draft",
        };

        const res = await dispatch(submitEstoppelAsync(payload));

        if (submitEstoppelAsync.fulfilled.match(res)) {
            console.log("✅ Step 2 Complete: Draft saved");
            
            // Navigate to Signature page (Step 3)
            router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
        } else {
            console.error("❌ Failed to save draft:", res.error);
        }
    }

    /**
     * STEP 3 → STEP 4
     * Signatures complete → Navigate to Finalize page
     * NOTE: This is called from Signature page after all signed
     */
    function handleContinueToFinalize(estoppelId: string) {
        console.log("✅ Step 3 Complete: All signatures collected");
        
        // Navigate to Finalize page (Step 4)
        router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
    }

    /**
     * Navigate back to previous step
     */
    function handleBack(currentStep: number, estoppelId?: string) {
        if (currentStep === 2 && estoppelId) {
            // From Draft → back to Setup
            router.push(`/dashboard/pages/estoppel/new/newEstoppelWizard`);
        } else if (currentStep === 3 && estoppelId) {
            // From Signature → back to Draft
            router.push(`/dashboard/pages/estoppel/draft/${estoppelId}`);
        } else if (currentStep === 4 && estoppelId) {
            // From Finalize → back to Signature
            router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
        } else {
            // Default: go back in browser history
            router.back();
        }
    }

    return {
        step,
        setStep,

        setup,
        setSetup,

        variables,
        setVariables,

        certificateBody,
        setCertificateBody,

        leaseFacts,

        // Step navigation handlers
        handleContinueToDraft,      // Step 1 → 2
        handleSaveDraftAndNext,      // Step 2 → 3
        handleContinueToFinalize,    // Step 3 → 4
        handleBack,                  // Go back

        loadingSubmit,
    };
}