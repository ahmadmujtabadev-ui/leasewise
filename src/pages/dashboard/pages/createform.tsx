/* eslint-disable @typescript-eslint/no-explicit-any */

// pages/.../CreateLoiForm.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Formik, Form } from "formik";
import { unwrapResult } from "@reduxjs/toolkit";
import { useRouter } from "next/router";

import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";
import { submitLOIAsync, getLOIDetailsById, runAiAssistantAsync } from "@/services/loi/asyncThunk";

import { useFormStepper } from "../../../hooks/useFormStepper";
import { transformToApiPayload } from "../../../utils/apiTransform";

import { FormHeader } from "../../../components/FormHeader";
import { StepperNavigation } from "../../../components/StepperNavigation";
import { FormNavigation } from "../../../components/FormNavigation";

import { BasicInformationStep } from "../../../components/dashboard/loi/steps/BasicInformation";
import { LeaseTermsStep } from "@/components/dashboard/loi/steps/LeaseTermsSteps";
import { PropertyDetailsStep } from "@/components/dashboard/loi/steps/PropertyDetailsStep";
import { AdditionalTermsStep } from "@/components/dashboard/loi/steps/AdditionalTermsSteps";
import { ReviewSubmitStep } from "@/components/dashboard/loi/steps/ReviewSubmitStep";

import AiAssistantModal from "@/components/modals/leaseModals.tsx/aIAssistant";

import type { FormValues } from "@/types/loi";
import { clearLoiIdInSession, getLoiIdFromSession } from "@/utils/loisesion";
import { EDIT_INITIAL_VALUES, INITIAL_VALUES, VALIDATION_SCHEMAS } from "@/constants/formData";

// ✅ NEW overlay (your provided component)
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";

type LoaderStatus = "idle" | "loading" | "success" | "error";

interface Props {
  mode?: "edit" | "create";
  loiId?: string;
}

const CreateLoiForm: React.FC<Props> = ({ mode = "create", loiId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper();

  const [initialData, setInitialData] = useState<FormValues | null>(null);

  // existing UI states
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const [showAiModal, setShowAiModal] = useState(false);
  const [applyingAI, setApplyingAI] = useState(false);

  // ✅ Overlay controller (single source of truth)
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState<string>("Submitting LOI");
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  // store what to do after overlay auto-closes on success/error
  const afterAutoCloseRef = useRef<(() => void) | undefined>(undefined);

  const openOverlay = (title: string, message?: string) => {
    setOverlayTitle(title);
    setOverlayMsg(message);
    setOverlayStatus("loading");
    setOverlayOpen(true);
  };

  const succeedOverlay = (after?: () => void) => {
    afterAutoCloseRef.current = after;
    setOverlayMsg(undefined); // let overlay show "finalizing lease"
    setOverlayStatus("success");
  };

  const failOverlay = (message?: string, after?: () => void) => {
    afterAutoCloseRef.current = after;
    setOverlayMsg(message || "request failed");
    setOverlayStatus("error");
  };

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
    afterAutoCloseRef.current = undefined;
  };

  // Session clear on create
  useEffect(() => {
    if (mode === "create") clearLoiIdInSession();
  }, [mode]);

  // Load data for edit
  useEffect(() => {
    if (mode === "edit" && loiId) {
      (async () => {
        try {
          openOverlay("Loading LOI…", "loading loi details");
          setSaving(true);

          const resultAction = await dispatch(getLOIDetailsById(loiId));
          const loiDetails = unwrapResult(resultAction);

          setInitialData(EDIT_INITIAL_VALUES(loiDetails));

          setSaving(false);
          succeedOverlay(() => {
            // just close
          });
        } catch (err) {
          console.error("Error fetching LOI details", err);
          setSaving(false);
          failOverlay("Failed to load LOI details");
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, loiId, dispatch]);

  const handleSubmit = async (formValues: FormValues) => {
    try {
      // only show overlay for final submit (step = last)
      if (currentStep === steps.length) {
        setSubmitting(true);
        openOverlay("Submitting LOI", "processing loi submission");

        const storedLoiId = getLoiIdFromSession();
        const effectiveLoiId = storedLoiId || loiId || undefined;

        const apiPayload = transformToApiPayload(formValues, effectiveLoiId);
        await dispatch(submitLOIAsync(apiPayload)).unwrap();

        setLastSaved(new Date().toLocaleTimeString());

        // ✅ show "finalizing lease" then navigate after hold
        succeedOverlay(() => {
          router.push({
            pathname: "/dashboard/pages/mainpage",
            query: { success: "loi_submitted" },
          });
        });
      } else {
        nextStep();
      }
    } catch (error: any) {
      console.error("Failed to submit LOI:", error);
      failOverlay(error?.message || "Failed to submit LOI");
    } finally {
      setSubmitting(false);
    }
  };

  const saveAsDraft = async (formValues: FormValues) => {
    try {
      setSaving(true);
      openOverlay("Saving Draft", "saving loi draft");

      const storedLoiId = getLoiIdFromSession();
      const effectiveLoiId = storedLoiId || loiId || undefined;

      const draftPayload = transformToApiPayload(formValues, effectiveLoiId);
      await dispatch(submitLOIAsync({ ...draftPayload, submit_status: "Draft" })).unwrap();

      setLastSaved(new Date().toLocaleTimeString());

      // ✅ show finalizing then navigate after hold
      succeedOverlay(() => {
        router.push({
          pathname: "/dashboard/pages/start",
          query: { success: "loi_submitted" },
        });
      });
    } catch (error: any) {
      console.error("Failed to save draft:", error);
      failOverlay(error?.message || "Failed to save draft");
    } finally {
      setSaving(false);
    }
  };

  const renderStepContent = (formValues: FormValues) => {
    switch (currentStep) {
      case 1:
        return <BasicInformationStep />;
      case 2:
        return <LeaseTermsStep />;
      case 3:
        return <PropertyDetailsStep />;
      case 4:
        return <AdditionalTermsStep />;
      case 5:
        return <ReviewSubmitStep values={formValues} onEdit={jumpToStep} mode={mode} />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      {/* ✅ LeaseProcessingOverlay (your component signature) */}
      <LeaseProcessingOverlay
        open={overlayOpen}
        status={overlayStatus}
        title={overlayTitle}
        overrideMessage={overlayMsg}
        // keep your defaults; adjust if you want
        successHoldMs={900}
        errorHoldMs={1200}
        onAutoClose={() => {
          const after = afterAutoCloseRef.current;
          closeOverlay();
          after?.();
        }}
        hint="This may take several minutes. Please don't close this window."
      />

      <div className="w-full mx-auto">
        <Formik
          initialValues={initialData || INITIAL_VALUES}
          enableReinitialize
          validationSchema={VALIDATION_SCHEMAS[currentStep as keyof typeof VALIDATION_SCHEMAS]}
          onSubmit={handleSubmit}
        >
          {({ values, isValid, validateForm }) => {
            const aiEnabled = currentStep === steps.length;

            const askAI = async (note: string) => {
              setApplyingAI(true);

              // Optional: overlay during AI
              openOverlay("AI Assistant", "ai processing");
              try {
                const payload = transformToApiPayload(values);
                const res = await dispatch(runAiAssistantAsync({ ...payload, user_message: note })).unwrap();

                // close overlay quickly after success (no navigation)
                succeedOverlay(() => {
                  // just close
                });

                return res || {};
              } catch (e: any) {
                console.error("AI Assistant failed:", e);
                failOverlay(e?.message || "AI request failed");
                return {};
              } finally {
                setApplyingAI(false);
              }
            };

            return (
              <Form>
                <FormHeader
                  currentmodule="loi"
                  mode={mode}
                  onSaveDraft={() => saveAsDraft(values)}
                  isLoading={saving} // keep existing UI state
                  lastSaved={lastSaved}
                  aiEnabled={aiEnabled}
                  onOpenAi={() => setShowAiModal(true)}
                  aiBusy={applyingAI}
                />

                <AiAssistantModal
                  open={showAiModal}
                  onClose={() => setShowAiModal(false)}
                  onAsk={askAI}
                  busy={applyingAI}
                />

                <StepperNavigation
                  steps={steps}
                  currentStep={currentStep}
                  isStepComplete={isStepComplete}
                  values={values}
                />

                <div className="p-6 space-y-6 bg-white rounded-lg mt-4">
                  {renderStepContent(values)}
                </div>

                <FormNavigation
                  currentmodule="loi"
                  lastNavigation={true}
                  currentStep={currentStep}
                  totalSteps={steps.length}
                  isStepValid={isValid}
                  isSubmitting={submitting} // disables Next
                  onPrevStep={prevStep}
                  onSubmit={async () => {
                    const errors = await validateForm();
                    if (Object.keys(errors).length === 0) {
                      await handleSubmit(values);
                    }
                  }}
                />
              </Form>
            );
          }}
        </Formik>
      </div>
    </DashboardLayout>
  );
};

export default CreateLoiForm;
