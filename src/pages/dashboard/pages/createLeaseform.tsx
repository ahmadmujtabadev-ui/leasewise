/* eslint-disable @typescript-eslint/no-explicit-any */
// pages/.../CreateLeaseForm.tsx
import React, { useEffect, useRef, useState } from "react";
import { Formik, Form } from "formik";
import { DashboardLayout } from "@/components/layouts";
import { useFormStepper } from "../../../hooks/useLeaseFormStepper";
import { LEASE_VALIDATION_SCHEMAS } from "@/validations/leaseValidation";
import { StepperNavigation } from "../../../components/StepperNavigation";
import ls from "localstorage-slim";
import { FormNavigation } from "../../../components/FormNavigation";
import { LEASE_INITIAL_VALUES, LeaseFormValues } from "@/types/lease";
import { BasicInformationStep } from "@/components/dashboard/lease/steps/leasebasicInformation";
import { LeasePremisesStep } from "@/components/dashboard/lease/steps/premises";
import { LeaseReviewSubmitStep } from "@/components/dashboard/lease/steps/reviewlease";
import { normalizeLease } from "@/utils/normalizeLease";
import { LeaseOpsMaintenanceStep } from "@/components/dashboard/lease/steps/LeaseOpsMaintenance";
import { LeaseRentEconomicsStep } from "@/components/dashboard/lease/steps/rentEconomics";
import { LeaseTermTimingStep } from "@/components/dashboard/lease/steps/termTiming";
import { UseHoursExclusivesSection } from "@/components/dashboard/lease/steps/rightOptions";
import { useAppDispatch } from "@/hooks/hooks";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { useRouter } from "next/router";
import { unwrapResult } from "@reduxjs/toolkit";
import { mapLeaseApiToForm } from "@/components/dashboard/lease/utils/leaseMappers";
import { clearLeaseIdInSession, getLeaseIdFromSession } from "@/utils/leasesession";
import Toast from "@/components/Toast";
import axios from "axios";
import { API_ENDPOINT } from "@/config";
import { FormHeader } from "@/components/FormHeader";

interface Props {
  mode?: "edit" | "create";
  leaseId?: string;
}

const CreateLeaseForm: React.FC<Props> = ({ mode = "create", leaseId }) => {
  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper();
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<LeaseFormValues | null>(null);

  const [aiEnabled] = useState(false);
  const [, setShowAiModal] = useState(false);
  const [applyingAI] = useState(false);
  const isSubmittingRef = useRef(false);
  const isSavingRef = useRef(false);

  const STEP_TITLES: Record<number, string> = {
    1: "Basic Information",
    2: "Premises & Property",
    3: "Term, Timing & Triggers",
    4: "Rent & Economics",
    5: "Operations & Maintenance",
    6: "Rights / Options",
    7: "Review & Submit",
  };

  function humanize(name: string) {
    return name
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/S1\b/, "Line 1")
      .replace(/S2\b/, "Line 2");
  }

  function flattenErrors(err: any, prefix = ""): Record<string, string> {
    if (!err || typeof err !== "object") return {};
    const out: Record<string, string> = {};
    for (const key of Object.keys(err)) {
      const val = err[key];
      const path = prefix ? `${prefix}.${key}` : key;
      if (val && typeof val === "object") Object.assign(out, flattenErrors(val, path));
      else if (typeof val === "string") out[path] = val;
    }
    return out;
  }

  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    if (mode === "create" || mode === "edit") {
      clearLeaseIdInSession();
      console.log("[LEASE] reset lease_id for new Create session");
    }
  }, [mode]);

  useEffect(() => {
    if (mode === "edit" && leaseId) {
      (async () => {
        try {
          const resultAction = await dispatch(getLeaseDetailsById(leaseId));
          const payload = unwrapResult(resultAction);
          console.log("payload", payload);
          setInitialData(mapLeaseApiToForm(payload));
        } catch (err) {
          console.error("Error fetching Lease details", err);
        }
      })();
    }
  }, [mode, leaseId, dispatch]);

  const handleSubmit = async (formValues: LeaseFormValues) => {
    if (isSubmittingRef.current) {
      console.log("Already submitting, ignoring duplicate request");
      return;
    }
    try {
      isSubmittingRef.current = true;
      setSubmitting(true);

      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      const storedLeaseId = getLeaseIdFromSession();
      const effectiveLeaseId = storedLeaseId || leaseId || undefined;
      const apiPayload = normalizeLease(formValues, effectiveLeaseId);

      Toast.fire({
        icon: "info",
        title: "Submitting Lease...",
        text: "This may take several minutes. Please don't close this window.",
        showConfirmButton: false,
        allowOutsideClick: false,
        didOpen: () => {
          Toast.showLoading();
        },
      });

      const response = await axios.post(
        `${API_ENDPOINT}/leases/submit`,
        { ...apiPayload, submit_status: "Submitted" },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        Toast.fire({ icon: "success", title: (response as any).message });
        router.push({
          pathname: "/dashboard/pages/mainpage",
          query: { success: "lease_submitted" },
        });
      } else {
        Toast.fire({ icon: "error", title: (response as any).message });
      }

      Toast.close();
      setLastSaved(new Date().toLocaleTimeString());
    } catch (error: any) {
      console.error("Failed to submit Lease:", error);
      Toast.close();
      Toast.fire({
        icon: "error",
        title: "Submission Failed",
        text: error?.response?.data?.message || "Failed to submit lease. Please try again.",
      });
    } finally {
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const saveAsDraft = async (formValues: LeaseFormValues) => {
    if (isSavingRef.current) {
      console.log("Already saving draft, ignoring duplicate request");
      return;
    }
    try {
      isSavingRef.current = true;
      setSaving(true);

      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      const effectiveLeaseId = leaseId || undefined;
      const draftPayload = normalizeLease(formValues, effectiveLeaseId);

      Toast.fire({
        icon: "info",
        title: "Saving Draft...",
        showConfirmButton: false,
        allowOutsideClick: false,
        didOpen: () => {
          Toast.showLoading();
        },
      });

      await axios.post(
        `${API_ENDPOINT}/leases/submit`,
        { ...draftPayload, submit_status: "Draft" },
        {
          timeout: 180000,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      Toast.close();
      Toast.fire({ icon: "success", title: "Draft Saved", timer: 1500 });
      setLastSaved(new Date().toLocaleTimeString());

      router.push({
        pathname: "/dashboard/pages/uploadLeaseform",
        query: { success: "lease_draft_saved" },
      });
    } catch (error: any) {
      console.error("Failed to save draft:", error);
      Toast.close();
      Toast.fire({
        icon: "error",
        title: "Draft Save Failed",
        text: error?.response?.data?.message || "Could not save draft. Please try again.",
      });
    } finally {
      setSaving(false);
      isSavingRef.current = false;
    }
  };

  const renderStepContent = (values: LeaseFormValues) => {
    switch (currentStep) {
      case 1:
        return <BasicInformationStep />;
      case 2:
        return <LeasePremisesStep />;
      case 3:
        return <LeaseTermTimingStep />;
      case 4:
        return <LeaseRentEconomicsStep />;
      case 5:
        return <LeaseOpsMaintenanceStep />;
      case 6:
        return <UseHoursExclusivesSection />;
      case 7:
        return <LeaseReviewSubmitStep leaseId={leaseId} values={values} onEdit={jumpToStep} />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full mx-auto">
        <Formik
          initialValues={initialData || LEASE_INITIAL_VALUES}
          enableReinitialize
          validationSchema={LEASE_VALIDATION_SCHEMAS[currentStep as keyof typeof LEASE_VALIDATION_SCHEMAS]}
          onSubmit={(values) => {
            if (currentStep === steps.length) {
              handleSubmit(values);
            } else {
              nextStep();
            }
          }}
        >
          {({ values, isValid, validateForm, submitForm }) => {
            const exhibitsEnabled = Boolean((values as any)?.exhibits_enabled);
            const exhibitDataId = String((values as any)?.exhibit_data_id ?? "").trim();

            // Blur Next when step 6 + enabled + not uploaded
            const mustSubmitExhibitsBeforeNext =
              currentStep === 6 && exhibitsEnabled && !exhibitDataId;
              console.log("mustSubmit",mustSubmitExhibitsBeforeNext)

            return (
              <Form>
                <FormHeader
                  mode={mode}
                  onSaveDraft={() => saveAsDraft(values)}
                  isLoading={saving}
                  lastSaved={lastSaved}
                  aiEnabled={aiEnabled}
                  onOpenAi={() => setShowAiModal(true)}
                  aiBusy={applyingAI}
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
                  lastNavigation={true}
                  currentStep={currentStep}
                  totalSteps={steps.length}
                  isStepValid={isValid}
                  isSubmitting={submitting}
                  onPrevStep={prevStep}
                  nextDisabled={mustSubmitExhibitsBeforeNext}
                  nextDisabledMessage="You enabled exhibits. Please click “Submit Exhibits” before continuing."
                  onSubmit={async () => {
                    if (mustSubmitExhibitsBeforeNext) {
                      Toast.fire({
                        icon: "info",
                        title: "Submit exhibits first",
                        text: "Click “Submit Exhibits” to upload and link them, then press Next.",
                      });
                      return;
                    }

                    if (isSubmittingRef.current) {
                      console.log("Already submitting, ignoring button click");
                      return;
                    }

                    const isLastStep = currentStep === steps.length;
                    const validationErrors = await validateForm();

                    if (!isLastStep) {
                      if (Object.keys(validationErrors).length === 0) {
                        nextStep();
                      } else {
                        const flat = flattenErrors(validationErrors);
                        const fields = Object.keys(flat).map(humanize);
                        const preview = fields.slice(0, 6).join(", ");
                        const more = fields.length > 6 ? ` +${fields.length - 6} more` : "";

                        Toast.fire({
                          icon: "error",
                          title: `Please complete required fields (${STEP_TITLES[currentStep]})`,
                          text: `${preview}${more}`,
                        });
                      }
                      return;
                    }

                    if (Object.keys(validationErrors).length === 0) {
                      submitForm();
                    } else {
                      const flat = flattenErrors(validationErrors);
                      const fields = Object.keys(flat).map(humanize);
                      const preview = fields.slice(0, 6).join(", ");
                      const more = fields.length > 6 ? ` +${fields.length - 6} more` : "";

                      Toast.fire({
                        icon: "error",
                        title: `Please complete required fields (${STEP_TITLES[currentStep]})`,
                        text: `${preview}${more}`,
                      });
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

export default CreateLeaseForm;
