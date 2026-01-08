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
        purpose: "",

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

    async function handleContinueToDraft() {
        const payload: any = {
            base_lease_id: setup.base_lease_id || undefined,
            TitleEstoppel: setup.title,
            Requested_by: setup.requested_by,

            Name: setup.requester_name,
            Email: setup.requester_email,
            Title: setup.requester_title,
            Company: setup.requester_company,

            SendCopyTo: setup.send_copies_to || undefined,
            Purpose: setup.purpose,

            Attachments: setup.attachments_note || undefined,

            SignerNamr: setup.signer_name,
            SignerEmail: setup.signer_email,
            SignerTitle: setup.signer_title,
            SignerCompany: setup.signer_company,

            CCRecipients: setup.cc_recipients || undefined,
            // estoppel_id: 

            lease_file: setup.lease_file || undefined,

            status: "Draft",
        };

        console.log("paayloaf", payload)
        const res = await dispatch(submitEstoppelAsync(payload));

        if (submitEstoppelAsync.fulfilled.match(res)) {
            const estoppelId = res.payload?.id || res.payload?._id;

            if (estoppelId) {                
                router.push(`/dashboard/pages/estoppel/draft/${estoppelId}`);
            } else {
                console.error("❌ No ID returned, cannot proceed");
            }
        } else {
            console.error("❌ Failed to create estoppel:", res.error);
        }
    }

    async function handleSaveDraftAndNext() {
        const estoppelId = (currentEstoppel as any)?.id ?? (currentEstoppel as any)?._id;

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
            
            router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
        } else {
            console.error("❌ Failed to save draft:", res.error);
        }
    }

    function handleContinueToFinalize(estoppelId: string) {
        
        router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
    }

    function handleBack(currentStep: number, estoppelId?: string) {
        if (currentStep === 2 && estoppelId) {
            router.push(`/dashboard/pages/estoppel/new/newEstoppelWizard`);
        } else if (currentStep === 3 && estoppelId) {
            router.push(`/dashboard/pages/estoppel/draft/${estoppelId}`);
        } else if (currentStep === 4 && estoppelId) {
            router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
        } else {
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

        handleContinueToDraft,  
        handleSaveDraftAndNext,     
        handleContinueToFinalize,   
        handleBack,                
        loadingSubmit,
    };
}