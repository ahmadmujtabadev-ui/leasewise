"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";

import {
  getEstoppelByIdAsync,
  updateVariablesAsync,
  addCommentAsync,
  addMailAsync,
  updateDraftAsync,
} from "@/services/estoppel/asyncthunk";

import LeaseFactsPanel from "@/components/dashboard/estoppels/draft/LeaseFactsPanel";
import VariablesPanel from "@/components/dashboard/estoppels/draft/VariablesPanel";
import CertificatePreview from "@/components/dashboard/estoppels/draft/CertificatePreview";
import CommentSection from "@/components/dashboard/estoppels/draft/commentSection";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import EmailModal from "@/components/modals/estoppelModals.tsx/emailModal";
import Toast from "@/components/Toast";
import { extractErrorMessage } from "@/utils/error";
import EstoppelStepper from "@/components/dashboard/estoppels/wizard/EstoppelStepper";
import { useEstoppelStepFromRoute } from "@/hooks/useEstoppalRoute";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

export default function DraftPage() {
  const router = useRouter();
  const params = useParams();
  const estoppelId = params?.id as string;

  const dispatch = useAppDispatch();
  const { currentEstoppel, loading } = useAppSelector((state) => state.estoppel);

  const currentStep = useEstoppelStepFromRoute();
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const gate = useFeatureGate(FEATURE_IDS.EVICTION, {
    title: "Eviction is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const [variables, setVariables] = useState({
    currentRent: "",
    paidThrough: "",
    securityDeposit: "",
    optionsRemaining: "",
    landlordNotices: "",
    tenantNotices: "",
    exceptionsText: "",
  });

  const [certificateBody, setCertificateBody] = useState("");

  useEffect(() => {
    if (estoppelId) dispatch(getEstoppelByIdAsync(estoppelId));
  }, [estoppelId, dispatch]);

  useEffect(() => {
    if (!currentEstoppel) return;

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
`;

    setCertificateBody(body);
  }, [currentEstoppel]);

  const leaseFacts = useMemo(() => {
    return {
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
  }, [currentEstoppel]);

  const buildVariablePayload = () => ({
    Current_Base_Rent: variables.currentRent,
    Paid_through: variables.paidThrough,
    Security_deposit: variables.securityDeposit,
    Options_remaining: variables.optionsRemaining,
    Exception_text: variables.exceptionsText,
    Landlord_notice_address: variables.landlordNotices,
    Tenant_notice_address: variables.tenantNotices,
  });

  const handleUpdateVariables = async () => {
    if (!gate.requireAccess()) return;
    if (!estoppelId) return;

    try {
      const payload = buildVariablePayload();
      await dispatch(updateVariablesAsync({ id: estoppelId, variables: payload })).unwrap();
      Toast.fire({ icon: "success", title: "Variables saved" });
    } catch (err) {
      Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
    }
  };

  const handleAddComment = async (text: string) => {
    if (!gate.requireAccess()) return;
    if (!estoppelId) return;

    try {
      await dispatch(addCommentAsync({ estoppelId, text })).unwrap();
      await dispatch(getEstoppelByIdAsync(estoppelId));
    } catch (err) {
      Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
    }
  };

  const handleGenerateFromVariables = async () => {
    if (!gate.requireAccess()) return;
    if (!estoppelId) return;

    try {
      const variablePayload = buildVariablePayload();

      await dispatch(
        updateDraftAsync({
          estoppelId,
          type: "variable",
          variable: variablePayload,
        })
      ).unwrap();

      await dispatch(getEstoppelByIdAsync(estoppelId));
    } catch (err) {
      Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
    }
  };

  const handleEmailSubmit = async (email: string, message: string) => {
    if (!gate.requireAccess()) return;
    if (!estoppelId) return;

    try {
      const res = await dispatch(
        addMailAsync({
          estoppelId,
          mail: email,
          text: message,
        })
      ).unwrap();

      setIsEmailModalOpen(false);

      if (res) {
        router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
      }
    } catch (err) {
      Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
    }
  };

  const handleSendEmail = () => {
    if (!gate.requireAccess()) return;
    setIsEmailModalOpen(true);
  };

  if (loading.getEstoppelById) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="w-full mx-auto">
          <div className="mb-6">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M19 12H5M12 19l-7-7 7-7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back
            </button>
          </div>

          <EstoppelStepper current={currentStep} />

          <div className="grid grid-cols-12 gap-6 mt-5">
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
                saving={loading.updateVariables || loading.updateDraft}
              />
            </div>

            <div className="col-span-12 lg:col-span-9 space-y-4">
              <CertificatePreview facts={leaseFacts} body={certificateBody} />

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleGenerateFromVariables}
                  disabled={loading.updateDraft}
                  className="h-10 rounded-md bg-blue-600 text-white text-sm font-medium px-5 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {loading.updateDraft ? <LoadingOverlay visible /> : "Update Variables In Certificate Body"}
                </button>
              </div>

              <CommentSection
                estoppelId={estoppelId}
                onAddComment={handleAddComment}
                adding={loading.addComment || loading.updateDraft}
                onAfterGenerate={async () => {
                  await dispatch(getEstoppelByIdAsync(estoppelId)).unwrap();
                }}
              />

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  onClick={handleSendEmail}
                  disabled={loading.addMail}
                  className="h-10 rounded-md bg-blue-600 text-white text-sm font-medium px-6 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {loading.addMail ? <LoadingOverlay visible /> : "Send Email"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <EmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          onSubmit={handleEmailSubmit}
          loading={loading.addMail}
          estoppelId={estoppelId}
        />
      </div>
    </DashboardLayout>
  );
}

// "use client";
// import React, { useEffect, useMemo, useState } from "react";
// import { useRouter, useParams } from "next/navigation";

// import {
//     getEstoppelByIdAsync,
//     updateVariablesAsync,
//     addCommentAsync,
//     addMailAsync,
//     updateDraftAsync,
// } from "@/services/estoppel/asyncthunk";

// import LeaseFactsPanel from "@/components/dashboard/estoppels/draft/LeaseFactsPanel";
// import VariablesPanel from "@/components/dashboard/estoppels/draft/VariablesPanel";
// import CertificatePreview from "@/components/dashboard/estoppels/draft/CertificatePreview";
// import CommentSection from "@/components/dashboard/estoppels/draft/commentSection";

// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { DashboardLayout } from "@/components/layouts";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import EmailModal from "@/components/modals/estoppelModals.tsx/emailModal";
// import Toast from "@/components/Toast";
// import { extractErrorMessage } from "@/utils/error";
// import EstoppelStepper from "@/components/dashboard/estoppels/wizard/EstoppelStepper";
// import { useEstoppelStepFromRoute } from "@/hooks/useEstoppalRoute";

// export default function DraftPage() {
//     const router = useRouter();
//     const params = useParams();
//     const estoppelId = params?.id as string;

//     const dispatch = useAppDispatch();
//     const { currentEstoppel, loading } = useAppSelector((state) => state.estoppel);

//     const currentStep = useEstoppelStepFromRoute();
//     const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

//     const [variables, setVariables] = useState({
//         currentRent: "",
//         paidThrough: "",
//         securityDeposit: "",
//         optionsRemaining: "",
//         landlordNotices: "",
//         tenantNotices: "",
//         exceptionsText: "",
//     });

//     const [certificateBody, setCertificateBody] = useState("");

//     useEffect(() => {
//         if (estoppelId) dispatch(getEstoppelByIdAsync(estoppelId));
//     }, [estoppelId, dispatch]);

//     useEffect(() => {
//         if (!currentEstoppel) return;

//         const vars = currentEstoppel.Varibles || {};
//         setVariables({
//             currentRent: String(vars.Current_Base_Rent || ""),
//             paidThrough: String(vars.Paid_through || ""),
//             securityDeposit: String(vars.Security_deposit || ""),
//             optionsRemaining: String(vars.Options_remaining || ""),
//             landlordNotices: vars.Landlord_notice_address || "",
//             tenantNotices: vars.Tenant_notice_address || "",
//             exceptionsText: vars.Exception_text || "",
//         });

//         const details = currentEstoppel.Certificate?.details || {};
//         const metadata = currentEstoppel.Certificate?.metadata || {};

//         const body = `ESTOPPEL CERTIFICATE

// Tenant: ${metadata.tenant || "{{tenant}}"}
// Landlord: ${metadata.landlord || "{{landlord}}"}
// Premises: ${metadata.premises || "{{premises}}"}
// Commencement Date: ${metadata.commencement_date || "{{startDate}}"}
// Expiration Date: ${metadata.expiration_date || "{{endDate}}"}

// 1. POSSESSION AND RENEWAL
// ${details.possession_and_renewal || "Not Disclosed"}

// 2. DEFAULT STATUS
// ${details.default_status || "{{defaultsKnown}}"}

// 3. MONTHLY BASE RENT
// Current Base Rent: {{currentRent}}
// ${details.monthly_base_rent || "Not Disclosed"}

// 4. ADDITIONAL CHARGES
// ${details.additional_charges || "Not Disclosed"}

// 5. NEXT RENT PAYMENT
// ${details.next_rent_payment || "Not Disclosed"}

// 6. PREPAID RENT
// ${details.prepaid_rent || "Not Disclosed"}

// 7. SECURITY DEPOSIT
// Security Deposit Amount: {{securityDeposit}}
// ${details.security_deposit || "Not Disclosed"}

// 8. OFFSETS, DEFENSES, CLAIMS
// ${details.offsets_defenses_claims || "Not Disclosed"}
// `;

//         setCertificateBody(body);
//     }, [currentEstoppel]);

//     const leaseFacts = useMemo(() => {
//         return {
//             tenant: currentEstoppel?.Certificate?.metadata?.tenant,
//             landlord: currentEstoppel?.Certificate?.metadata?.landlord,
//             premises: currentEstoppel?.Certificate?.metadata?.premises,
//             commencement_date: currentEstoppel?.Certificate?.metadata?.commencement_date,
//             expiration_date: currentEstoppel?.Certificate?.metadata?.expiration_date,
//             monthly_base_rent: currentEstoppel?.Certificate?.details?.monthly_base_rent
//                 ? `$${currentEstoppel.Varibles?.Current_Base_Rent?.toLocaleString() || "0"}/month`
//                 : "—",
//             paid_through: currentEstoppel?.Varibles?.Paid_through,
//             security_deposit: currentEstoppel?.Varibles?.Security_deposit
//                 ? `$${currentEstoppel.Varibles.Security_deposit.toLocaleString()}`
//                 : "—",
//             options_remaining: currentEstoppel?.Varibles?.Options_remaining,
//             default_status: currentEstoppel?.Certificate?.details?.default_status || "—",
//         };
//     }, [currentEstoppel]);

//     const buildVariablePayload = () => ({
//         Current_Base_Rent: variables.currentRent,
//         Paid_through: variables.paidThrough,
//         Security_deposit: variables.securityDeposit,
//         Options_remaining: variables.optionsRemaining,
//         Exception_text: variables.exceptionsText,
//         Landlord_notice_address: variables.landlordNotices,
//         Tenant_notice_address: variables.tenantNotices,
//     });

//     const handleUpdateVariables = async () => {
//         if (!estoppelId) return;

//         try {
//             const payload = buildVariablePayload();
//             await dispatch(updateVariablesAsync({ id: estoppelId, variables: payload })).unwrap();
//             Toast.fire({ icon: "success", title: "Variables saved" });
//         } catch (err) {
//             Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
//         }
//     };

//     const handleAddComment = async (text: string) => {
//         if (!estoppelId) return;

//         try {
//             await dispatch(addCommentAsync({ estoppelId, text })).unwrap();
//             await dispatch(getEstoppelByIdAsync(estoppelId));
//         } catch (err) {
//             Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
//         }
//     };

//     const handleGenerateFromVariables = async () => {
//         if (!estoppelId) return;

//         try {
//             const variablePayload = buildVariablePayload();

//             await dispatch(
//                 updateDraftAsync({
//                     estoppelId,
//                     type: "variable",
//                     variable: variablePayload,
//                 })
//             ).unwrap();

//             await dispatch(getEstoppelByIdAsync(estoppelId));
//         } catch (err) {
//             Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
//         }
//     };

//     const handleEmailSubmit = async (email: string, message: string) => {
//         if (!estoppelId) return;

//         try {
//             const res = await dispatch(
//                 addMailAsync({
//                     estoppelId,
//                     mail: email,
//                     text: message,
//                 })
//             ).unwrap();

//             setIsEmailModalOpen(false);

//             if (res) {
//                 router.push(`/dashboard/pages/estoppel/signature/${estoppelId}`);
//             }
//         } catch (err) {
//             Toast.fire({ icon: "warning", title: extractErrorMessage(err) });
//         }
//     };

//     const handleSendEmail = () => setIsEmailModalOpen(true);

//     if (loading.getEstoppelById) {
//         return (
//             <div className="flex items-center justify-center min-h-screen bg-gray-50">
//                 <LoadingOverlay visible />
//             </div>
//         );
//     }

//     return (
//         <DashboardLayout>
//             <div className="min-h-screen bg-gray-50 p-6">
//                 <div className="w-full mx-auto">
//                     <div className="mb-6">
//                         <button
//                             onClick={() => router.back()}
//                             className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
//                         >
//                             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
//                                 <path
//                                     d="M19 12H5M12 19l-7-7 7-7"
//                                     strokeWidth="2"
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                 />
//                             </svg>
//                             Back
//                         </button>
//                     </div>

//                     <EstoppelStepper current={currentStep} />

//                     <div className="grid grid-cols-12 gap-6 mt-5">
//                         <div className="col-span-12 lg:col-span-3 space-y-4">
//                             <LeaseFactsPanel
//                                 facts={leaseFacts}
//                                 estoppelId={estoppelId}
//                                 onUpdate={() => dispatch(getEstoppelByIdAsync(estoppelId))}
//                             />

//                             <VariablesPanel
//                                 value={variables}
//                                 onChange={setVariables}
//                                 onSave={handleUpdateVariables}
//                                 saving={loading.updateVariables || loading.updateDraft}
//                             />
//                         </div>

//                         <div className="col-span-12 lg:col-span-9 space-y-4">
//                             <CertificatePreview facts={leaseFacts} body={certificateBody} />

//                             <div className="flex items-center justify-end gap-3">
//                                 <button
//                                     type="button"
//                                     onClick={handleGenerateFromVariables}
//                                     disabled={loading.updateDraft}
//                                     className="h-10 rounded-md bg-blue-600 text-white text-sm font-medium px-5 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
//                                 >
//                                     {loading.updateDraft ? <LoadingOverlay visible /> : "Update Variables In Certificate Body"}
//                                 </button>
//                             </div>

//                             <CommentSection
//                                 estoppelId={estoppelId}
//                                 onAddComment={handleAddComment}
//                                 adding={loading.addComment || loading.updateDraft}
//                                 onAfterGenerate={async () => {
//                                     await dispatch(getEstoppelByIdAsync(estoppelId)).unwrap();
//                                 }}
//                             />

//                             <div className="flex items-center justify-end gap-3 pt-4">
//                                 <button
//                                     onClick={handleSendEmail}
//                                     disabled={loading.addMail}
//                                     className="h-10 rounded-md bg-blue-600 text-white text-sm font-medium px-6 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
//                                 >
//                                     {loading.addMail ? <LoadingOverlay visible /> : "Send Email"}
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 <EmailModal
//                     isOpen={isEmailModalOpen}
//                     onClose={() => setIsEmailModalOpen(false)}
//                     onSubmit={handleEmailSubmit}
//                     loading={loading.addMail}
//                     estoppelId={estoppelId}
//                 />
//             </div>
//         </DashboardLayout>
//     );
// }
