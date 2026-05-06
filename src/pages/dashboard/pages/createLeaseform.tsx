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
import { useConfirmDeduction } from "@/hooks/useDectionModal";
// import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
// import { FEATURE_IDS } from "@/constants/featureIds";

interface Props {
  mode?: "edit" | "create";
  leaseId?: string;
}

type SubmitStatus = "Draft" | "Continue" | "Submitted";

const CreateLeaseForm: React.FC<Props> = ({ mode = "create", leaseId }) => {
  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper();
  const { confirm, ConfirmModal } = useConfirmDeduction();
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
    6: "Rights, Options & Cure Period",
  };

  const FIELD_LABELS: Record<string, string> = {
    title: "Lease title",
    lease_type: "Lease type",
    landlordName: "Landlord name",
    landlord_address_S1: "Landlord address line 1",
    landlord_city: "Landlord city",
    landlord_state: "Landlord state",
    landlord_zip: "Landlord ZIP",
    tenantName: "Tenant name",
    tenant_address_S1: "Tenant address line 1",
    tenant_city: "Tenant city",
    tenant_state: "Tenant state",
    tenant_zip: "Tenant ZIP",
    premisses_property_address_S1: "Property address line 1",
    premisses_property_city: "Property city",
    premisses_property_state: "Property state",
    premisses_property_zip: "Property ZIP",
    rentable_sf: "Rentable square feet",
    outdoor_size: "Outdoor space size",
    reserved_spaces: "Reserved parking spaces",
    initial_term_years: "Initial term",
    commencement_date_certain: "Commencement date",
    renewalOptionsCount: "Renewal options count",
    renewalYears: "Renewal years",
    rent_type: "Rent type",
    percentage_lease_percent: "Percentage rent",
    base_rent_schedule: "Base rent",
    late_fee: "Late fee per day",
    grace_period: "Late fee starts after",
    lease_structure: "Lease structure",
    maintenance_structural: "Structural maintenance responsibility",
    maintenance_non_structural: "Non-structural maintenance responsibility",
    maintenance_hvac: "HVAC maintenance responsibility",
    maintenance_plumbing: "Plumbing maintenance responsibility",
    maintenance_electrical: "Electrical maintenance responsibility",
    maintenance_common_areas: "Common areas maintenance responsibility",
    maintenance_utilities: "Utilities maintenance responsibility",
    maintenance_special_equipment: "Special equipment maintenance responsibility",
    permitted_use: "Permitted use",
    prohibited_uses: "Prohibited uses",
    exclusive_description: "Exclusive description",
    cotenancy_opening: "Opening co-tenancy",
    cotenancy_ongoing: "Ongoing co-tenancy",
    cotenancy_remedies: "Co-tenancy remedies",
    ltp_terms_window_days: "Lease-to-Purchase: how many days the tenant has to exercise this option",
    cure_period_days: "Eviction cure period",
  };

  const FIELD_STEP_MAP: Record<string, number> = {
    title: 1,
    lease_type: 1,
    landlordName: 1,
    landlord_address_S1: 1,
    landlord_city: 1,
    landlord_state: 1,
    landlord_zip: 1,
    tenantName: 1,
    tenant_address_S1: 1,
    tenant_city: 1,
    tenant_state: 1,
    tenant_zip: 1,
    premisses_property_address_S1: 2,
    premisses_property_city: 2,
    premisses_property_state: 2,
    premisses_property_zip: 2,
    rentable_sf: 2,
    outdoor_size: 2,
    reserved_spaces: 2,
    initial_term_years: 3,
    commencement_date_certain: 3,
    renewalOptionsCount: 3,
    renewalYears: 3,
    rent_type: 4,
    percentage_lease_percent: 4,
    base_rent_schedule: 4,
    late_fee: 4,
    grace_period: 4,
    lease_structure: 4,
    maintenance_structural: 5,
    maintenance_non_structural: 5,
    maintenance_hvac: 5,
    maintenance_plumbing: 5,
    maintenance_electrical: 5,
    maintenance_common_areas: 5,
    maintenance_utilities: 5,
    maintenance_special_equipment: 5,
    permitted_use: 6,
    prohibited_uses: 6,
    exclusive_description: 6,
    cotenancy_opening: 6,
    cotenancy_ongoing: 6,
    cotenancy_remedies: 6,
    ltp_terms_window_days: 6,
    cure_period_days: 6,
  };

  function humanize(name: string) {
    const simpleName = name.replace(/\[\d+\]/g, "").split(".").pop() || name;
    if (FIELD_LABELS[simpleName]) return FIELD_LABELS[simpleName];
    return simpleName
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/S1\b/, "Line 1")
      .replace(/S2\b/, "Line 2")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/\bLtp\b/g, "Lease-to-purchase")
      .replace(/\bRofr\b/g, "ROFR")
      .replace(/\bNnn\b/g, "NNN")
      .replace(/\bSf\b/g, "Square Feet");
  }

  const schemaErrorsToMap = (err: any): Record<string, string> => {
    const out: Record<string, string> = {};
    const inner = Array.isArray(err?.inner) && err.inner.length ? err.inner : [err];

    inner.forEach((item: any) => {
      if (item?.path && !out[item.path]) {
        out[item.path] = item.message || "Invalid value";
      }
    });

    return out;
  };

  const validateStepValues = async (step: number, values: LeaseFormValues) => {
    const schema = LEASE_VALIDATION_SCHEMAS[step as keyof typeof LEASE_VALIDATION_SCHEMAS];
    if (!schema) return {};

    try {
      await schema.validate(values, { abortEarly: false });
      return {};
    } catch (err: any) {
      return schemaErrorsToMap(err);
    }
  };

  const validateLeaseSteps = async (values: LeaseFormValues, stepRange: number[]) => {
    const merged: Record<string, string> = {};

    for (const step of stepRange) {
      Object.assign(merged, await validateStepValues(step, values));
    }

    return merged;
  };

  const getFieldStep = (fieldPath: string) => {
    const simpleName = fieldPath.replace(/\[\d+\]/g, "").split(".").pop() || fieldPath;
    return FIELD_STEP_MAP[simpleName] || currentStep;
  };

  const showValidationToast = (errors: Record<string, string>, fallbackStep = currentStep) => {
    const fields = Object.keys(errors).map(humanize);
    const preview = fields.slice(0, 6).join(", ");
    const more = fields.length > 6 ? ` +${fields.length - 6} more` : "";
    const firstField = Object.keys(errors)[0];
    const firstStep = firstField ? getFieldStep(firstField) : fallbackStep;
    const stepTitle = STEP_TITLES[firstStep] || STEP_TITLES[fallbackStep];
    const plural = fields.length > 1;

    Toast.close();
    Toast.fire({
      icon: "error",
      title: plural ? "Please complete these fields" : `Please complete ${preview}`,
      text: plural
        ? `${stepTitle}: ${preview}${more}`
        : `This field is required in ${stepTitle}.`,
    });

    if (firstStep !== currentStep) jumpToStep(firstStep);
  };

  const confirmLeaseSubmission = () =>
    confirm({
      title: "Confirm before continuing",
      description: (
        <>
          Please double-check your lease details. Continuing will{" "}
          <span className="font-semibold">deduct credits</span> and{" "}
          <span className="font-semibold">cannot be undone</span>.
        </>
      ),
      bullets: [
        "Charges happen immediately when you continue.",
        "Make sure the basic information, property details, term and timing, rent and economics, operations and maintenance, and rights/options/conditions are correct.",
        "This action cannot be reversed.",
      ],
      checkboxLabel: "I understand and want to continue",
      cancelText: "Cancel",
      confirmText: "I agree, continue",
      variant: "danger",
    });

  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    if (mode === "create" || mode === "edit") {
      clearLeaseIdInSession();
    }
  }, [mode]);

  useEffect(() => {
    if (mode === "edit" && leaseId) {
      (async () => {
        try {
          const resultAction = await dispatch(getLeaseDetailsById(leaseId));
          const payload = unwrapResult(resultAction);
          setInitialData(mapLeaseApiToForm(payload));
        } catch (err) {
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
      resp?.data?.data?.lease_data?._id ??
      resp?.data?.data?.lease_data?.id ??
      resp?.data?.data?.id ??
      resp?.data?.data?._id ??
      resp?.data?.data?.lease_id ??
      resp?.data?.lease_data?._id ??
      resp?.data?.lease_data?.id ??
      resp?.data?.id ??
      resp?.data?._id ??
      resp?.data?.lease_id;

    return id ? String(id) : null;
  };

  const extractApiErrorMessage = (resp: any): string | null => {
    const body = resp?.data ?? resp;
    const apiStatus = Number(body?.status ?? resp?.status ?? 200);
    const failed = body?.success === false || apiStatus >= 400;

    if (!failed) return null;

    return (
      body?.message ||
      body?.error ||
      body?.detail ||
      body?.data?.message ||
      "Lease submission failed. Please try again."
    );
  };

  const submitLeaseWithStatus = async (
    formValues: LeaseFormValues,
    status: SubmitStatus,
    id?: string
  ): Promise<{ leaseId: string | null; response: any }> => {

    const token = ls.get("access_token", { decrypt: true });
    if (!token) throw new Error("Authentication token not found");


    const apiPayload = normalizeLease(formValues, id);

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

    const apiErrorMessage = extractApiErrorMessage(response);
    if (apiErrorMessage) {
      throw new Error(apiErrorMessage);
    }

    const newId = extractLeaseId(response);
    if (newId) setLeaseIdInSession(newId);

    return { leaseId: newId, response };
  };

  const continueToReview = async (formValues: LeaseFormValues) => {
    try {
      isSubmittingRef.current = true;
      setSubmitting(true);

      openOverlay("Finalizing Review");

      const storedLeaseId = getLeaseIdFromSession();
      const effectiveLeaseId = storedLeaseId || leaseId || undefined;
      const { leaseId: newId } = await submitLeaseWithStatus(formValues, "Continue", effectiveLeaseId);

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
      {ConfirmModal}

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
          {({ values, isValid, validateForm }) => {
            const exhibitsEnabled = Boolean((values as any)?.exhibits_enabled);
            const exhibitDataId = String((values as any)?.exhibit_data_id ?? "").trim();
            const completedSteps = Math.max(0, Math.min(currentStep - 1, EFFECTIVE_TOTAL_STEPS));
            const progressPercent = Math.round((completedSteps / EFFECTIVE_TOTAL_STEPS) * 100);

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

                <div className="mt-4 rounded-lg border border-gray-200 bg-white px-5 py-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-gray-900">
                      {completedSteps} of {EFFECTIVE_TOTAL_STEPS} steps completed
                    </span>
                    <span className="text-sm text-gray-500">
                      Step {currentStep} of {EFFECTIVE_TOTAL_STEPS}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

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
                    Toast.close();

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

                    if (!isLastStep) {
                      await validateForm();
                      const validationErrors = await validateStepValues(currentStep, values);

                      if (Object.keys(validationErrors).length === 0) {
                        nextStep();
                      } else {
                        showValidationToast(validationErrors, currentStep);
                      }
                      return;
                    }

                    await validateForm();
                    const validationErrors = await validateLeaseSteps(
                      values,
                      Array.from({ length: EFFECTIVE_TOTAL_STEPS }, (_, index) => index + 1)
                    );

                    if (Object.keys(validationErrors).length === 0) {
                      const confirmed = await confirmLeaseSubmission();
                      if (!confirmed) return;
                      await continueToReview(values);
                      return;
                    }

                    showValidationToast(validationErrors, currentStep);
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
