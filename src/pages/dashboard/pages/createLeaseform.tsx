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
import { LEASE_INITIAL_VALUES, type LeaseFormValues } from "@/types/lease";
import { BasicInformationStep } from "@/components/dashboard/lease/steps/leasebasicInformation";
import { LeasePremisesStep } from "@/components/dashboard/lease/steps/premises";
// ❌ Review is now page-based, so we don't render it inside the wizard
// import { LeaseReviewSubmitStep } from "@/components/dashboard/lease/steps/reviewlease";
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
import { clearLeaseIdInSession, getLeaseIdFromSession, setLeaseIdInSession } from "@/utils/leasesession";
import Toast from "@/components/Toast";
import axios from "axios";
import { API_ENDPOINT } from "@/config";
import { FormHeader } from "@/components/FormHeader";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
// import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
// import { FEATURE_IDS } from "@/constants/featureIds";

interface Props {
  mode?: "edit" | "create";
  leaseId?: string;
}

type SubmitStatus = "Draft" | "Continue" | "Submitted";

const CreateLeaseForm: React.FC<Props> = ({ mode = "create", leaseId }) => {
  const { currentStep, nextStep, prevStep, isStepComplete, steps } = useFormStepper();
  // const gate = useFeatureGate(FEATURE_IDS.DRAFT_LEASE, {
  //   title: "Draft-lease is a paid feature",
  //   redirectTo: "/dashboard/pages/billings",
  // });

  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<LeaseFormValues | null>(null);

  const [aiEnabled] = useState(false);
  const [, setShowAiModal] = useState(false);
  const [applyingAI] = useState(false);
  const isSubmittingRef = useRef(false);
  const isSavingRef = useRef(false);

  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [overlayTitle, setOverlayTitle] = useState("Submitting Lease");
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  const openOverlay = (title: string) => {
    setOverlayTitle(title);
    setOverlayMsg(undefined);
    setOverlayStatus("loading");
    setOverlayOpen(true);
  };

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
  };

  const succeedOverlay = () => {
    setOverlayStatus("success");
  };

  const failOverlay = (msg?: string) => {
    setOverlayMsg(msg || "request failed");
    setOverlayStatus("error");
  };

  const EFFECTIVE_TOTAL_STEPS = 6;

  const visibleSteps = Array.isArray(steps) ? steps.slice(0, EFFECTIVE_TOTAL_STEPS) : steps;

  const STEP_TITLES: Record<number, string> = {
    1: "Basic Information",
    2: "Premises & Property",
    3: "Term, Timing & Triggers",
    4: "Rent & Economics",
    5: "Operations & Maintenance",
    6: "Rights / Options",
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
      // eslint-disable-next-line no-console
      console.log("[LEASE] reset lease_id for new Create session");
    }
  }, [mode]);

  useEffect(() => {
    if (mode === "edit" && leaseId) {
      (async () => {
        try {
          const resultAction = await dispatch(getLeaseDetailsById(leaseId));
          const payload = unwrapResult(resultAction);
          // eslint-disable-next-line no-console
          console.log("payload", payload);
          setInitialData(mapLeaseApiToForm(payload));
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error("Error fetching Lease details", err);
          Toast.fire({
            icon: "error",
            title: "Failed to load lease",
            text: "Could not fetch lease details. Please try again.",
          });
        }
      })();
    }
  }, [mode, leaseId, dispatch]);

  // useEffect(() => {
  //   if (!router.isReady) return;
  //   if (!gate.ready) return;

  //   if (!gate.allowed) {
  //     gate.requireAccess();
  //     router.replace("/dashboard/pages/start");
  //   }
  // }, [router.isReady, gate.ready, gate.allowed, gate.requireAccess, router]);


  const extractLeaseId = (resp: any): string | null => {
    const id =
      resp?.data?.data?.id ??
      resp?.data?.data?._id ??
      resp?.data?.data?.lease_id ??
      resp?.data?.id ??
      resp?.data?._id ??
      resp?.data?.lease_id;

    return id ? String(id) : null;
  };

  const submitLeaseWithStatus = async (
    formValues: LeaseFormValues,
    status: SubmitStatus,
    id?: string
  ): Promise<{ leaseId: string | null; response: any }> => {

    console.log("formValues 171", formValues)
    const token = ls.get("access_token", { decrypt: true });
    if (!token) throw new Error("Authentication token not found");


    const apiPayload = normalizeLease(formValues, id);
    console.log("api", apiPayload)

    const response = await axios.post(
      `${API_ENDPOINT}/leases/submit`,
      { ...apiPayload, submit_status: status },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("response", response)

    const newId = extractLeaseId(response);
    if (newId) setLeaseIdInSession(newId);

    return { leaseId: newId, response };
  };

  const continueToReview = async (formValues: LeaseFormValues) => {
    // if (isSubmittingRef.current) {
    //   console.log("Already submitting, ignoring duplicate request");
    //   return;
    // }

    try {
      isSubmittingRef.current = true;
      setSubmitting(true);

      // const confirmed = await confirm({
      //   title: "Confirm before continuing",
      //   description: (
      //     <>
      //       Please double-check your lease details. Continuing will{" "}
      //       <span className="font-semibold">deduct credits</span> and{" "}
      //       <span className="font-semibold">cannot be undone</span>.
      //     </>
      //   ),
      //   bullets: [
      //     "Charges happen immediately when you continue.",
      //     "Make sure the basic information, property details, term and timing , rent and economics , operation and maintenance, right options and conditions are correct.",
      //     "This action cannot be reversed.",
      //   ],
      //   checkboxLabel: "I understand and want to continue",
      //   cancelText: "Cancel",
      //   confirmText: "I agree, continue",
      //   variant: "danger",
      // });

      // console.log("runn before continue at 225")
      // if (!confirmed) return;

      openOverlay("Finalizing Review");

      const storedLeaseId = getLeaseIdFromSession();
      const effectiveLeaseId = storedLeaseId || leaseId || undefined;

      console.log("storedLeaseId", storedLeaseId)
      console.log("effectiveLeaseId", effectiveLeaseId)


      const { leaseId: newId } = await submitLeaseWithStatus(formValues, "Continue", effectiveLeaseId);
      console.log("leaseid", leaseId)

      succeedOverlay();

      const finalId = newId || effectiveLeaseId || "";
      if (!finalId) {
        failOverlay("Lease id not returned. Please try again.");
        Toast.fire({
          icon: "error",
          title: "Continue Failed",
          text: "Lease id not returned. Please try again.",
        });
        return;
      }
      // /dashboard/pages/lease/view${id}`

      setTimeout(() => {
        router.push(
          `/dashboard/pages/lease/submit/${finalId}`
        );
      }, 950);
    } catch (error: any) {
      console.error("Failed to continue to review:", error);

      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to continue. Please try again.";

      failOverlay(msg);

      Toast.fire({
        icon: "error",
        title: "Continue Failed",
        text: msg,
      });
    } finally {
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const saveAsDraft = async (formValues: LeaseFormValues) => {
    if (isSavingRef.current) {
      // eslint-disable-next-line no-console
      console.log("Already saving draft, ignoring duplicate request");
      return;
    }

    try {
      isSavingRef.current = true;
      setSaving(true);

      openOverlay("Saving Draft");

      const effectiveLeaseId = leaseId || getLeaseIdFromSession() || undefined;

      await submitLeaseWithStatus(formValues, "Draft", effectiveLeaseId);

      succeedOverlay();

      setLastSaved(new Date().toLocaleTimeString());

      setTimeout(() => {
        router.push({
          pathname: "/dashboard/pages/uploadLeaseform",
          query: { success: "lease_draft_saved" },
        });
      }, 950);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error("Failed to save draft:", error);

      const msg = error?.response?.data?.message || "Could not save draft. Please try again.";
      failOverlay(msg);

      Toast.fire({
        icon: "error",
        title: "Draft Save Failed",
        text: msg,
      });
    } finally {
      setSaving(false);
      isSavingRef.current = false;
    }
  };

  const renderStepContent = () => {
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
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <LeaseProcessingOverlay
        open={overlayOpen}
        status={overlayStatus}
        title={overlayTitle}
        overrideMessage={overlayMsg}
        onAutoClose={() => {
          closeOverlay();
        }}
      />

      <div className="w-full mx-auto">
        <Formik
          initialValues={initialData || LEASE_INITIAL_VALUES}
          enableReinitialize
          validationSchema={LEASE_VALIDATION_SCHEMAS[currentStep as keyof typeof LEASE_VALIDATION_SCHEMAS]}
          onSubmit={(values) => {
            // console.log("values", values)
            if (currentStep < EFFECTIVE_TOTAL_STEPS) nextStep();
            else {
              void values;
              // console.log("void values", values)

            }
          }}
        >
          {({ values, isValid, validateForm, submitForm }) => {
            const exhibitsEnabled = Boolean((values as any)?.exhibits_enabled);
            const exhibitDataId = String((values as any)?.exhibit_data_id ?? "").trim();

            const mustSubmitExhibitsBeforeNext =
              currentStep === 6 && exhibitsEnabled && !exhibitDataId;

            return (
              <Form>
                <FormHeader
                  currentmodule="lease"
                  mode={mode}
                  onSaveDraft={() => saveAsDraft(values)}
                  isLoading={saving}
                  lastSaved={lastSaved}
                  aiEnabled={aiEnabled}
                  onOpenAi={() => setShowAiModal(true)}
                  aiBusy={applyingAI}
                />

                <StepperNavigation
                  steps={visibleSteps}
                  currentStep={currentStep}
                  isStepComplete={isStepComplete}
                  values={values}
                />

                <div className="p-6 space-y-6 bg-white rounded-lg mt-4">
                  {renderStepContent()}
                </div>

                <FormNavigation
                  currentmodule="lease"
                  lastNavigation={true}
                  currentStep={currentStep}
                  totalSteps={EFFECTIVE_TOTAL_STEPS}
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
                      // console.log("Already submitting, ignoring button click");
                      return;
                    }

                    const isLastStep = currentStep === EFFECTIVE_TOTAL_STEPS;
                    console.log(isLastStep, "last step");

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
                      // console.log("ruuning before continew")
                      await continueToReview(values);
                      return;
                    }

                    const flat = flattenErrors(validationErrors);
                    const fields = Object.keys(flat).map(humanize);
                    const preview = fields.slice(0, 6).join(", ");
                    const more = fields.length > 6 ? ` +${fields.length - 6} more` : "";

                    Toast.fire({
                      icon: "error",
                      title: `Please complete required fields (${STEP_TITLES[currentStep]})`,
                      text: `${preview}${more}`,
                    });

                    void submitForm;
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