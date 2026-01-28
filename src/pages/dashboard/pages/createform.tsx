/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Formik, Form } from "formik";
import { unwrapResult } from "@reduxjs/toolkit";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch } from "@/hooks/hooks";

import { submitLOIAsync, getLOIDetailsById } from "@/services/loi/asyncThunk";
import { useFormStepper } from "../../../hooks/useFormStepper";
import { transformToApiPayload } from "../../../utils/apiTransform";

import { FormHeader } from "../../../components/FormHeader";
import { StepperNavigation } from "../../../components/StepperNavigation";
import { FormNavigation } from "../../../components/FormNavigation";

import { BasicInformationStep } from "../../../components/dashboard/loi/steps/BasicInformation";
import { LeaseTermsStep } from "@/components/dashboard/loi/steps/LeaseTermsSteps";
import { PropertyDetailsStep } from "@/components/dashboard/loi/steps/PropertyDetailsStep";
import { AdditionalTermsStep } from "@/components/dashboard/loi/steps/AdditionalTermsSteps";
// ❌ Review step is now page-based
// import { ReviewSubmitStep } from "@/components/dashboard/loi/steps/ReviewSubmitStep";

import type { FormValues } from "@/types/loi";
import {
  clearLoiIdInSession,
  getLoiIdFromSession,
  // ✅ you must have this in your util (add if missing)
  setLoiIdInSession,
} from "@/utils/loisesion";

import { EDIT_INITIAL_VALUES, INITIAL_VALUES, VALIDATION_SCHEMAS } from "@/constants/formData";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import Toast from "@/components/Toast";

type LoaderStatus = "idle" | "loading" | "success" | "error";
type SubmitStatus = "Draft" | "Continue" | "Submitted";

interface Props {
  mode?: "edit" | "create";
  loiId?: string;
}

function humanize(name: string) {
  return name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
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

const CreateLoiForm: React.FC<Props> = ({ mode = "create", loiId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { currentStep, nextStep, prevStep, isStepComplete, steps } = useFormStepper();

  const [initialData, setInitialData] = useState<FormValues | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const isSubmittingRef = useRef(false);
  const isSavingRef = useRef(false);

  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState<string>("Submitting LOI");
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  const openOverlay = (title: string, message?: string) => {
    setOverlayTitle(title);
    setOverlayMsg(message);
    setOverlayStatus("loading");
    setOverlayOpen(true);
  };

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
  };

  const succeedOverlay = () => {
    setOverlayMsg(undefined);
    setOverlayStatus("success");
  };

  const failOverlay = (message?: string) => {
    setOverlayMsg(message || "request failed");
    setOverlayStatus("error");
  };

  // ✅ LOI wizard steps (Review removed)
  const EFFECTIVE_TOTAL_STEPS = 4;
  const visibleSteps = Array.isArray(steps) ? steps.slice(0, EFFECTIVE_TOTAL_STEPS) : steps;

  const STEP_TITLES: Record<number, string> = {
    1: "Basic Information",
    2: "Lease Terms",
    3: "Property Details",
    4: "Additional Terms",
  };

  // ✅ Reset session like Lease
  useEffect(() => {
    if (mode === "create" || mode === "edit") {
      clearLoiIdInSession();
      // eslint-disable-next-line no-console
      console.log("[LOI] reset loi_id for new Create session");
    }
  }, [mode]);

  // ✅ Edit mode fetch + set initial values
  useEffect(() => {
    if (mode === "edit" && loiId) {
      (async () => {
        try {
          openOverlay("Loading LOI…", "loading loi details");
          setSaving(true);

          const resultAction = await dispatch(getLOIDetailsById(loiId));
          const loiDetails = unwrapResult(resultAction);

          setInitialData(EDIT_INITIAL_VALUES(loiDetails));
          succeedOverlay();
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error("Error fetching LOI details", err);
          failOverlay("Failed to load LOI details");
          Toast.fire({
            icon: "error",
            title: "Failed to load LOI",
            text: "Could not fetch LOI details. Please try again.",
          });
        } finally {
          setSaving(false);
        }
      })();
    }
  }, [mode, loiId, dispatch]);

  // ✅ Extract LOI id from thunk response (handle multiple shapes)
  const extractLoiId = (resp: any): string | null => {
    const id =
      resp?.data?.id ??
      resp?.data?._id ??
      resp?.data?.loi_id ??
      resp?.id ??
      resp?._id ??
      resp?.loi_id ??
      resp?.data?.data?.id ??
      resp?.data?.data?._id ??
      resp?.data?.data?.loi_id;

    return id ? String(id) : null;
  };

  // ✅ Submit with status (Draft / Continue / Submitted)
  const submitLoiWithStatus = async (
    formValues: FormValues,
    status: SubmitStatus,
    id?: string
  ): Promise<{ loiId: string | null; response: any }> => {
    const apiPayload = transformToApiPayload(formValues, id);

    // ensure status is applied (your backend uses submit_status)
    const res = await dispatch(submitLOIAsync({ ...apiPayload, submit_status: status })).unwrap();

    const newId = extractLoiId(res);
    if (newId) setLoiIdInSession(newId);

    return { loiId: newId, response: res };
  };

  // ✅ Continue → save status Continue → route to submit page (page-based review)
  const continueToReview = async (formValues: FormValues) => {
    if (isSubmittingRef.current) return;

    try {
      isSubmittingRef.current = true;
      setSubmitting(true);

      openOverlay("Finalizing Review", "saving loi and opening review");

      const storedLoiId = getLoiIdFromSession();
      const effectiveLoiId = storedLoiId || loiId || undefined;

      const { loiId: newId } = await submitLoiWithStatus(formValues, "Continue", effectiveLoiId);

      succeedOverlay();

      const finalId = newId || effectiveLoiId || "";
      console.log("final", finalId)
      if (!finalId) {
        failOverlay("LOI id not returned. Please try again.");
        Toast.fire({
          icon: "error",
          title: "Continue Failed",
          text: "LOI id not returned. Please try again.",
        });
        return;
      }

      // ✅ same as lease: navigate to new page route (not wizard step)
      setTimeout(() => {
        router.push(`/dashboard/pages/loi/submit/${finalId}`);
      }, 950);
    } catch (error: any) {
      // eslint-disable-next-line no-console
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

  // ✅ Save Draft (status Draft)
  const saveAsDraft = async (formValues: FormValues) => {
    if (isSavingRef.current) return;

    try {
      isSavingRef.current = true;
      setSaving(true);

      openOverlay("Saving Draft", "saving loi draft");

      const storedLoiId = getLoiIdFromSession();
      const effectiveLoiId = storedLoiId || loiId || undefined;

      await submitLoiWithStatus(formValues, "Draft", effectiveLoiId);

      succeedOverlay();
      setLastSaved(new Date().toLocaleTimeString());

      setTimeout(() => {
        router.push({
          pathname: "/dashboard/pages/start",
          query: { success: "loi_draft_saved" },
        });
      }, 950);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error("Failed to save draft:", error);

      const msg = error?.response?.data?.message || error?.message || "Could not save draft. Please try again.";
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
        return <LeaseTermsStep />;
      case 3:
        return <PropertyDetailsStep />;
      case 4:
        return <AdditionalTermsStep />;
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
        onAutoClose={closeOverlay}
      />

      <div className="w-full mx-auto">
        <Formik
          initialValues={initialData || INITIAL_VALUES}
          enableReinitialize
          validationSchema={VALIDATION_SCHEMAS[currentStep as keyof typeof VALIDATION_SCHEMAS]}
          onSubmit={() => {
            // we control submit from FormNavigation
          }}
        >
          {({ values, isValid, validateForm, submitForm }) => {
            return (
              <Form>
                <FormHeader
                  currentmodule="loi"
                  mode={mode}
                  onSaveDraft={() => saveAsDraft(values)}
                  isLoading={saving}
                  lastSaved={lastSaved}
                  aiEnabled={false}
                  onOpenAi={() => {}}
                  aiBusy={false}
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
                  currentmodule="loi"
                  lastNavigation={true}
                  currentStep={currentStep}
                  totalSteps={EFFECTIVE_TOTAL_STEPS}
                  isStepValid={isValid}
                  isSubmitting={submitting}
                  onPrevStep={prevStep}
                  onSubmit={async () => {
                    // avoid double click
                    if (isSubmittingRef.current) return;

                    const isLastStep = currentStep === EFFECTIVE_TOTAL_STEPS;
                    const validationErrors = await validateForm();

                    // normal step next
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

                    // last step => Continue -> submit_status Continue -> route to /loi/submit/:id
                    if (Object.keys(validationErrors).length === 0) {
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

export default CreateLoiForm;

// /* eslint-disable @typescript-eslint/no-explicit-any */

// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { Formik, Form } from "formik";
// import { unwrapResult } from "@reduxjs/toolkit";
// import { useRouter } from "next/router";
// import { DashboardLayout } from "@/components/layouts";
// import { useAppDispatch } from "@/hooks/hooks";
// import { submitLOIAsync, getLOIDetailsById, runAiAssistantAsync } from "@/services/loi/asyncThunk";
// import { useFormStepper } from "../../../hooks/useFormStepper";
// import { transformToApiPayload } from "../../../utils/apiTransform";
// import { FormHeader } from "../../../components/FormHeader";
// import { StepperNavigation } from "../../../components/StepperNavigation";
// import { FormNavigation } from "../../../components/FormNavigation";
// import { BasicInformationStep } from "../../../components/dashboard/loi/steps/BasicInformation";
// import { LeaseTermsStep } from "@/components/dashboard/loi/steps/LeaseTermsSteps";
// import { PropertyDetailsStep } from "@/components/dashboard/loi/steps/PropertyDetailsStep";
// import { AdditionalTermsStep } from "@/components/dashboard/loi/steps/AdditionalTermsSteps";
// import { ReviewSubmitStep } from "@/components/dashboard/loi/steps/ReviewSubmitStep";
// import AiAssistantModal from "@/components/modals/leaseModals.tsx/aIAssistant";
// import type { FormValues } from "@/types/loi";
// import { clearLoiIdInSession, getLoiIdFromSession } from "@/utils/loisesion";
// import { EDIT_INITIAL_VALUES, INITIAL_VALUES, VALIDATION_SCHEMAS } from "@/constants/formData";
// import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";

// type LoaderStatus = "idle" | "loading" | "success" | "error";

// interface Props {
//   mode?: "edit" | "create";
//   loiId?: string;
// }

// const CreateLoiForm: React.FC<Props> = ({ mode = "create", loiId }) => {
//   const dispatch = useAppDispatch();
//   const router = useRouter();

//   const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper();

//   const [initialData, setInitialData] = useState<FormValues | null>(null);
//   const [saving, setSaving] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [lastSaved, setLastSaved] = useState<string | null>(null);
//   const [showAiModal, setShowAiModal] = useState(false);
//   const [applyingAI, setApplyingAI] = useState(false);
//   const [overlayOpen, setOverlayOpen] = useState(false);
//   const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
//   const [overlayTitle, setOverlayTitle] = useState<string>("Submitting LOI");
//   const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

//   const afterAutoCloseRef = useRef<(() => void) | undefined>(undefined);

//   const openOverlay = (title: string, message?: string) => {
//     setOverlayTitle(title);
//     setOverlayMsg(message);
//     setOverlayStatus("loading");
//     setOverlayOpen(true);
//   };

//   const succeedOverlay = (after?: () => void) => {
//     afterAutoCloseRef.current = after;
//     setOverlayMsg(undefined); 
//     setOverlayStatus("success");
//   };

//   const failOverlay = (message?: string, after?: () => void) => {
//     afterAutoCloseRef.current = after;
//     setOverlayMsg(message || "request failed");
//     setOverlayStatus("error");
//   };

//   const closeOverlay = () => {
//     setOverlayOpen(false);
//     setOverlayStatus("idle");
//     setOverlayMsg(undefined);
//     afterAutoCloseRef.current = undefined;
//   };

//   useEffect(() => {
//     if (mode === "create") clearLoiIdInSession();
//   }, [mode]);

//   useEffect(() => {
//     if (mode === "edit" && loiId) {
//       (async () => {
//         try {
//           openOverlay("Loading LOI…", "loading loi details");
//           setSaving(true);

//           const resultAction = await dispatch(getLOIDetailsById(loiId));
//           const loiDetails = unwrapResult(resultAction);

//           setInitialData(EDIT_INITIAL_VALUES(loiDetails));

//           setSaving(false);
//           succeedOverlay(() => {
//           });
//         } catch (err) {
//           console.error("Error fetching LOI details", err);
//           setSaving(false);
//           failOverlay("Failed to load LOI details");
//         }
//       })();
//     }
//   }, [mode, loiId, dispatch]);

//   const handleSubmit = async (formValues: FormValues) => {
//     try {
//       if (currentStep === steps.length) {
//         setSubmitting(true);
//         openOverlay("Submitting LOI", "processing loi submission");

//         const storedLoiId = getLoiIdFromSession();
//         const effectiveLoiId = storedLoiId || loiId || undefined;

//         const apiPayload = transformToApiPayload(formValues, effectiveLoiId);
//         await dispatch(submitLOIAsync(apiPayload)).unwrap();

//         setLastSaved(new Date().toLocaleTimeString());

//         succeedOverlay(() => {
//           router.push({
//             pathname: "/dashboard/pages/mainpage",
//             query: { success: "loi_submitted" },
//           });
//         });
//       } else {
//         nextStep();
//       }
//     } catch (error: any) {
//       console.error("Failed to submit LOI:", error);
//       failOverlay(error?.message || "Failed to submit LOI");
//     } finally {
//       setSubmitting(false)
//     }
//   };

//   const saveAsDraft = async (formValues: FormValues) => {
//     try {
//       setSaving(true);
//       openOverlay("Saving Draft", "saving loi draft");

//       const storedLoiId = getLoiIdFromSession();
//       const effectiveLoiId = storedLoiId || loiId || undefined;

//       const draftPayload = transformToApiPayload(formValues, effectiveLoiId);
//       await dispatch(submitLOIAsync({ ...draftPayload, submit_status: "Draft" })).unwrap();

//       setLastSaved(new Date().toLocaleTimeString());

//       succeedOverlay(() => {
//         router.push({
//           pathname: "/dashboard/pages/start",
//           query: { success: "loi_submitted" },
//         });
//       });
//     } catch (error: any) {
//       console.error("Failed to save draft:", error);
//       failOverlay(error?.message || "Failed to save draft");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const renderStepContent = (formValues: FormValues) => {
//     switch (currentStep) {
//       case 1:
//         return <BasicInformationStep />;
//       case 2:
//         return <LeaseTermsStep />;
//       case 3:
//         return <PropertyDetailsStep />;
//       case 4:
//         return <AdditionalTermsStep />;
//       case 5:
//         return <ReviewSubmitStep values={formValues} onEdit={jumpToStep} mode={mode} />;
//       default:
//         return null;
//     }
//   };

//   return (
//     <DashboardLayout>
//       <LeaseProcessingOverlay
//         open={overlayOpen}
//         status={overlayStatus}
//         title={overlayTitle}
//         overrideMessage={overlayMsg}
//         successHoldMs={900}
//         errorHoldMs={1200}
//         onAutoClose={() => {
//           const after = afterAutoCloseRef.current;
//           closeOverlay();
//           after?.();
//         }}
//         hint="This may take several minutes. Please don't close this window."
//       />

//       <div className="w-full mx-auto">
//         <Formik
//           initialValues={initialData || INITIAL_VALUES}
//           enableReinitialize
//           validationSchema={VALIDATION_SCHEMAS[currentStep as keyof typeof VALIDATION_SCHEMAS]}
//           onSubmit={handleSubmit}
//         >
//           {({ values, isValid, validateForm }) => {
//             const aiEnabled = currentStep === steps.length;

//             const askAI = async (note: string) => {
//               setApplyingAI(true);
//               openOverlay("AI Assistant", "ai processing");
//               try {
//                 const payload = transformToApiPayload(values);
//                 const res = await dispatch(runAiAssistantAsync({ ...payload, user_message: note })).unwrap();

//                 succeedOverlay(() => {
//                 });

//                 return res || {};
//               } catch (e: any) {
//                 console.error("AI Assistant failed:", e);
//                 failOverlay(e?.message || "AI request failed");
//                 return {};
//               } finally {
//                 setApplyingAI(false);
//               }
//             };

//             return (
//               <Form>
//                 <FormHeader
//                   currentmodule="loi"
//                   mode={mode}
//                   onSaveDraft={() => saveAsDraft(values)}
//                   isLoading={saving} // keep existing UI state
//                   lastSaved={lastSaved}
//                   aiEnabled={aiEnabled}
//                   onOpenAi={() => setShowAiModal(true)}
//                   aiBusy={applyingAI}
//                 />

//                 <AiAssistantModal
//                   open={showAiModal}
//                   onClose={() => setShowAiModal(false)}
//                   onAsk={askAI}
//                   busy={applyingAI}
//                 />

//                 <StepperNavigation
//                   steps={steps}
//                   currentStep={currentStep}
//                   isStepComplete={isStepComplete}
//                   values={values}
//                 />

//                 <div className="p-6 space-y-6 bg-white rounded-lg mt-4">
//                   {renderStepContent(values)}
//                 </div>

//                 <FormNavigation
//                   currentmodule="loi"
//                   lastNavigation={true}
//                   currentStep={currentStep}
//                   totalSteps={steps.length}
//                   isStepValid={isValid}
//                   isSubmitting={submitting} // disables Next
//                   onPrevStep={prevStep}
//                   onSubmit={async () => {
//                     const errors = await validateForm();
//                     if (Object.keys(errors).length === 0) {
//                       await handleSubmit(values);
//                     }
//                   }}
//                 />
//               </Form>
//             );
//           }}
//         </Formik>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default CreateLoiForm;
