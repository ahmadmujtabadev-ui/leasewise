/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch } from '@/hooks/hooks';
import { StepperNavigation } from '@/components/StepperNavigation';
import { FormNavigation } from '@/components/FormNavigation';
import { AssignmentFormValues } from '@/types/assignments';
import { useSearchParams } from 'next/navigation';
import {
  ASSIGNMENT_INITIAL_VALUES,
  ASSIGNMENT_VALIDATION_SCHEMAS,
  toAssignmentApiPayload,
  mapAssignmentApiToFormValues,
} from '@/constants/assignmentFormData';

import { Step } from '@/types/loi';
import {
  saveAssignmentAsync,
  submitAssignmentAsync,
  getAssignmentDetailsAsync,
} from '@/services/assignment/asyncThunk';
import { selectAssignment } from '@/redux/slices/assignmentSlice';
import { getLoggedInUserAsync } from '@/services/dashboard/asyncThunk';
import { RootState } from '@/redux/store';
import { ArrowLeft } from 'lucide-react';
import { LoadingOverlay } from '@/components/loaders/overlayloader';
import Toast from '@/components/Toast';
import { StartStep } from '@/components/dashboard/assignments/steps/StartStep';
import { DraftStep } from '@/components/dashboard/assignments/steps/DraftStep';
import { InternalReviewStep } from '@/components/dashboard/assignments/steps/InternelStep';
import { SignatureStep } from '@/components/dashboard/assignments/steps/SignatureStep';
import { ExecutedStep } from '@/components/dashboard/assignments/steps/Executed';
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import { LoggedInUser } from '@/types/user';

interface Props {
  mode?: 'edit' | 'create';
  assignmentId?: string;
}

const AssignmentsForm: React.FC<Props> = ({ mode = 'create', assignmentId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const { current, lastCreatedId, details } = useSelector(selectAssignment);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formInitialized, setFormInitialized] = useState(false);
  const [localCurrentStep, setLocalCurrentStep] = useState<number>(1);
  const [isLoadingStep, setIsLoadingStep] = useState(false);
  const [stepReady, setStepReady] = useState(false);
  const [assignmentMapped, setAssignmentMapped] = useState(false);
  console.log(stepReady)
  const searchParams = useSearchParams();
  const assignmentMode = searchParams.get('mode');
  const isMappedMode = assignmentMode === 'new';
  const [assignmentValue, setAssignmentValues] = useState(isMappedMode)
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<any>("idle");
  const [overlayTitle, setOverlayTitle] = useState<string>("Processing");
  console.log(setOverlayTitle)
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  // const isSubmittingRef = useRef(false);
  // const isSavingRef = useRef(false);

  // const openOverlay = (title: string, message?: string) => {
  //   setOverlayTitle(title);
  //   setOverlayMsg(message);
  //   setOverlayStatus("loading");
  //   setOverlayOpen(true);
  // };

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
  };

  // const succeedOverlay = () => {
  //   setOverlayMsg(undefined);
  //   setOverlayStatus("success");
  // };

  // const failOverlay = (message?: string) => {
  //   setOverlayMsg(message || "Request failed");
  //   setOverlayStatus("error");
  // };

  const derivedMode: 'edit' | 'create' = useMemo(() => {
    const qMode = router.query.mode as string | undefined;
    if (qMode === 'edit') return 'edit';
    return mode === 'edit' ? 'edit' : 'create';
  }, [router.query.mode, mode]);

  const effectiveAssignmentId = useMemo(
    () =>
      assignmentId ||
      (router.query.assignmentId as string | undefined) ||
      lastCreatedId ||
      undefined,
    [assignmentId, router.query.assignmentId, lastCreatedId],
  );

  const isAssignmentMapped = (): boolean => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('assignmentMapped') === 'true';
  };
  

  useEffect(() => {
    const mapped = isAssignmentMapped();
    console.log("mapped status from localstorage", mapped)
    setAssignmentMapped(mapped);
  }, []);

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  useEffect(() => {
    if (derivedMode === 'edit' && effectiveAssignmentId && !formInitialized) {
      setIsLoadingStep(true);
      setStepReady(false);
      dispatch(getAssignmentDetailsAsync(effectiveAssignmentId) as any);
      setFormInitialized(true);
    } else if (derivedMode === 'create') {
      setIsLoadingStep(false);
      setStepReady(true);
    }
  }, [derivedMode, effectiveAssignmentId, dispatch, formInitialized]);

  const statusFromDetails = useMemo(() => {
    if (!details) return '';
    const status = ((details as any).status || (details as any).submit_status || '') as string;
    console.log(" Status from database:", status);
    return status;
  }, [details]);

  const getStepFromStatus = useCallback((status: string): number => {
    if (!status) return 1;

    const s = status.toLowerCase().trim();
    console.log("🔍 Determining step from status:", s);

    switch (s) {
      case 'draft':
        return 2;
      case 'review':
        return 3;
      case 'signature':
        return 4;
      case 'executed':
        return 5;
      default:
        return 1;
    }
  }, []);

  useEffect(() => {
    if (derivedMode !== 'edit') {
      setStepReady(true);
      return;
    }

    if (!details || !statusFromDetails) {
      setStepReady(false);
      return;
    }

    const targetStep = getStepFromStatus(statusFromDetails);

    setLocalCurrentStep(targetStep);
    setStepReady(true);

    requestAnimationFrame(() => {
      setTimeout(() => setIsLoadingStep(false), 300);
    });
  }, [derivedMode, details, statusFromDetails, getStepFromStatus]);

  const currentStep = localCurrentStep;

  const nextStep = () => {
    const next = Math.min(currentStep + 1, 5);
    setLocalCurrentStep(next);
    setAssignmentValues(false)
  };

  const prevStep = () => {
    const prev = Math.max(currentStep - 1, 1);
    console.log('Prev step:', currentStep, '->', prev);
    setLocalCurrentStep(prev);
  };

  const goToStep = (step: number) => {
    if (step >= 1 && step <= 5) {

      setStepReady(false);
      setIsLoadingStep(true);

      requestAnimationFrame(() => {
        setLocalCurrentStep(step);

        setTimeout(() => {
          setStepReady(true);
          setIsLoadingStep(false);
        }, 500);
      });
    }
  };

  const flattenErrors = (errs: any, prefix = ""): string[] => {
    if (!errs) return [];
    if (typeof errs === "string") return [prefix ? `${prefix}: ${errs}` : errs];

    if (Array.isArray(errs)) {
      return errs.flatMap((e, i) => flattenErrors(e, `${prefix}[${i}]`));
    }

    if (typeof errs === "object") {
      return Object.keys(errs).flatMap((k) => {
        const nextPrefix = prefix ? `${prefix}.${k}` : k;
        return flattenErrors(errs[k], nextPrefix);
      });
    }

    return [];
  }

  const markAllTouched = (errors: any) => {
    const touched: any = {};

    const walk = (obj: any, path: string[] = []) => {
      if (!obj) return;
      if (typeof obj === "string") {
        let curr = touched;
        for (let i = 0; i < path.length; i++) {
          const key = path[i];
          curr[key] = curr[key] ?? {};
          curr = curr[key];
        }
        return true;
      }
      if (typeof obj === "object") {
        Object.keys(obj).forEach((k) => {
          const val = obj[k];
          if (typeof val === "string") {
            let curr = touched;
            for (let i = 0; i < path.length; i++) {
              const key = path[i];
              curr[key] = curr[key] ?? {};
              curr = curr[key];
            }
            curr[k] = true;
          } else {
            walk(val, [...path, k]);
          }
        });
      }
    };

    walk(errors);
    return touched;
  };

  const isStepComplete = useCallback((step: number) => {
    return step < currentStep;
  }, [currentStep]);

  // const initialValues = useMemo(() => {

  //   if (derivedMode === 'create' && isMappedMode && assignmentValue === true) {
  //     return ASSIGNMENT_INITIAL_VALUES;
  //   }
  //   if (derivedMode === 'create' && assignmentMapped && assignmentValue === false) {
  //     return current
  //   }
  //   if (derivedMode === 'edit' && details) {
  //     return mapAssignmentApiToFormValues(details);
  //   }

  //   return ASSIGNMENT_INITIAL_VALUES;
  // }, [derivedMode, details, current, isMappedMode]);

  const initialValues = useMemo(() => {
    if (derivedMode === "create" && isMappedMode && assignmentValue === true) {
      return ASSIGNMENT_INITIAL_VALUES;
    }
    if (derivedMode === "create" && assignmentMapped && assignmentValue === false) {
      return current;
    }
    if (derivedMode === "edit" && details) {
      return mapAssignmentApiToFormValues(details);
    }
    return ASSIGNMENT_INITIAL_VALUES;
  }, [
    derivedMode,
    details,
    current,
    isMappedMode,
    assignmentMapped,  // ✅ add
    assignmentValue,   // ✅ add
  ]);


  const stepTitles: Step[] = [
    { id: 1, title: 'Start', subtitle: 'Property and party details' },
    { id: 2, title: 'Draft', subtitle: 'Assignment document' },
    { id: 3, title: 'Internal Review', subtitle: 'Review clauses' },
    { id: 4, title: 'Signature', subtitle: 'Collect signatures' },
    { id: 5, title: 'Executed', subtitle: 'Completed assignment' },
  ];

  const handleSubmit = async (
    formValues: AssignmentFormValues,
    helpers?: FormikHelpers<AssignmentFormValues>
  ) => {
    try {
            nextStep();

      const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
      const file = formValues.baseLease.uploadFile || undefined;

      const getStatusForStep = (step: number): string => {
        switch (step) {
          case 1: return "Draft";
          case 2: return "Review";
          case 3: return "Signature";
          case 4: return "Executed";
          case 5: return "Submit";
          default: return "Draft";
        }
      };

      const isLastStep = currentStep === stepTitles.length;

      if (isLastStep) {
        setSubmitting(true);
        const body = { ...baseBody, status: "Submit" };
        await dispatch(submitAssignmentAsync({ body, file })).unwrap();

        router.push({
          pathname: "/dashboard/pages/mainpage",
          query: { success: "assignment_submitted" },
        });
        return;
      }

      setSaving(true);
      const status = getStatusForStep(currentStep);
      const body = { ...baseBody, status };

      // ✅ your thunk returns { form, assignmentId, message }
      const saved = await dispatch(saveAssignmentAsync({ body, file }) as any).unwrap();

      // ✅ immediately inject mapped form into Formik state
      if (saved?.form) {
        helpers?.setValues(saved.form, false);
      }

      // ✅ if still empty clauses, refetch (backend might generate clauses async)
      if (!saved?.form?.clauses?.length && saved?.assignmentId) {
        const fresh = await dispatch(getAssignmentDetailsAsync(saved.assignmentId) as any).unwrap();
        helpers?.setValues(mapAssignmentApiToFormValues(fresh), false);
      }

      // ✅ go next only after values are in Formik
      setAssignmentValues(false);
    } catch (e) {
      console.error("Submit failed", e);
    } finally {
      setSubmitting(false);
      setSaving(false);
    }
  };

  //   const handleSubmit = async (formValues: AssignmentFormValues) => {
  //   try {

  //     nextStep();

  //     const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
  //     const file = formValues.baseLease.uploadFile || undefined;

  //     const getStatusForStep = (step: number): string => {
  //       switch (step) {
  //         case 1:
  //           return 'Draft';
  //         case 2:
  //           return 'Review';
  //         case 3:
  //           return 'Signature';
  //         case 4:
  //           return 'Executed';
  //         case 5:
  //           return 'Submit';
  //         default:
  //           return 'Draft';
  //       }
  //     };

  //     const isLastStep = currentStep === stepTitles.length;

  //     if (isLastStep) {
  //       setSubmitting(true);
  //       const status = 'Submit'
  //       const body = { ...baseBody, status };
  //       await dispatch(submitAssignmentAsync({ body, file })).unwrap();

  //       router.push({
  //         pathname: '/dashboard/pages/mainpage',
  //         query: { success: 'assignment_submitted' },
  //       });
  //     } else {
  //       setSaving(true);
  //       const status = getStatusForStep(currentStep);
  //       const body = { ...baseBody, status };
  //       await dispatch(saveAssignmentAsync({ body, file })).unwrap();

  //     }
  //   } catch (e) {
  //     console.error(' Submit failed', e);
  //   } finally {
  //     setSubmitting(false);
  //     setSaving(false);
  //   }
  // };

  // const handleSubmit = async (formValues: AssignmentFormValues) => {
  //   try {

  //     nextStep();

  //     console.log("formValues", formValues)

  //     const baseBody = toAssignmentApiPayload(formValues, effectiveAssifgnmentId);
  //     console.log("base", baseBody)
  //     const file = formValues.baseLease.uploadFile || undefined;

  //     const getStatusForStep = (step: number): string => {
  //       switch (step) {
  //         case 1:
  //           return 'Draft';
  //         case 2:
  //           return 'Review';
  //         case 3:
  //           return 'Signature';
  //         case 4:
  //           return 'Executed';
  //         case 5:
  //           return 'Submit';
  //         default:
  //           return 'Draft';
  //       }
  //     };

  //     const isLastStep = currentStep === stepTitles.length;

  //     if (isLastStep) {
  //       setSubmitting(true);
  //       const status = 'Submit'
  //       const body = { ...baseBody, status };

  //       console.log("body", body)
  //       await dispatch(submitAssignmentAsync({ body, file })).unwrap();

  //       router.push({
  //         pathname: '/dashboard/pages/mainpage',
  //         query: { success: 'assignment_submitted' },
  //       });
  //     } else {
  //       setSaving(true);
  //       const status = getStatusForStep(currentStep);
  //       const body = { ...baseBody, status };
  //       console.log("body", body)


  //       await dispatch(saveAssignmentAsync({ body, file })).unwrap();

  //     }
  //   } catch (e) {
  //     console.error(' Submit failed', e);
  //   } finally {
  //     setSubmitting(false);
  //     setSaving(false);
  //   }
  // };

  // const handleSubmit = async (formValues: AssignmentFormValues) => {
  //   if (isSubmittingRef.current || isSavingRef.current) return;

  //   const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
  //   const file = formValues.baseLease.uploadFile || undefined;

  //   const getStatusForStep = (step: number): string => {
  //     switch (step) {
  //       case 1:
  //         return "Draft";
  //       case 2:
  //         return "Review";
  //       case 3:
  //         return "Signature";
  //       case 4:
  //         return "Executed";
  //       case 5:
  //         return "Submit";
  //       default:
  //         return "Draft";
  //     }
  //   };

  //   const isLastStep = currentStep === stepTitles.length;

  //   try {
  //     if (isLastStep) {
  //       isSubmittingRef.current = true;
  //       setSubmitting(true);

  //       openOverlay("Submitting Assignment…", "submitting assignment");
  //       const body = { ...baseBody, status: "Submit" };

  //       await dispatch(submitAssignmentAsync({ body, file }) as any).unwrap();

  //       succeedOverlay();

  //       // optional: move to next UI state OR navigate
  //       setTimeout(() => {
  //         router.push({
  //           pathname: "/dashboard/pages/mainpage",
  //           query: { success: "assignment_submitted" },
  //         });
  //       }, 950);

  //       return;
  //     }

  //     // save step
  //     isSavingRef.current = true;
  //     setSaving(true);

  //     openOverlay("Saving Assignment…", "saving assignment draft");
  //     const status = getStatusForStep(currentStep);
  //     const body = { ...baseBody, status };

  //     await dispatch(saveAssignmentAsync({ body, file }) as any).unwrap();

  //     succeedOverlay();

  //     // ✅ move step only after successful save
  //     nextStep();
  //     setAssignmentValues(false);
  //   } catch (err: any) {
  //     console.error("Assignment save/submit failed", err);

  //     const msg =
  //       err?.response?.data?.message ||
  //       err?.message ||
  //       "Request failed. Please try again.";

  //     failOverlay(msg);
  //     Toast.fire({
  //       icon: "error",
  //       title: "Request Failed",
  //       text: msg,
  //     });
  //   } finally {
  //     setSubmitting(false);
  //     setSaving(false);
  //     isSubmittingRef.current = false;
  //     isSavingRef.current = false;
  //   }
  // };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <StartStep loggedInUser={loggedInUser} />;
      case 2:
        return <DraftStep />;
      case 3:
        return <InternalReviewStep assignmentId={effectiveAssignmentId} />;
      case 4:
        return <SignatureStep loggedInUser={loggedInUser} />;
      case 5:
        return <ExecutedStep />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <button
        onClick={() => router.back()}
        className="flex items-center text-gray-600 hover:text-gray-900 disabled:opacity-50"
      >
        <ArrowLeft className="h-5 w-5 m-2" />
        Back
      </button>

      <div className="w-full mx-auto">
        {isLoadingStep ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingOverlay visible />
          </div>
        ) : (
          <Formik
            initialValues={initialValues}
            enableReinitialize={true}
            validationSchema={
              ASSIGNMENT_VALIDATION_SCHEMAS[
              currentStep as keyof typeof ASSIGNMENT_VALIDATION_SCHEMAS
              ]
            }
            onSubmit={handleSubmit}
          >
            {({ values, isValid, validateForm, setTouched }) => (
              <Form>
                <StepperNavigation
                  steps={stepTitles}
                  currentStep={currentStep}
                  isStepComplete={isStepComplete}
                  values={values}
                  onStepClick={goToStep}
                />

                <div className="mt-4 grid grid-cols-12 gap-4">
                  <aside className="col-span-12 lg:col-span-3">
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <h3 className="text-sm font-semibold mb-3">Lease Context</h3>

                      <div className="text-xs space-y-2">
                        <div>
                          <div className="text-gray-500">Property</div>
                          <div className="font-medium">
                            {values.context.property || '—'}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-gray-500">Term</div>
                            <div className="font-medium">{values.context.term || '—'}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Rent</div>
                            <div className="font-medium">{values.context.rent || '—'}</div>
                          </div>
                          <div>
                            <div className="text-gray-500">Deposit</div>
                            <div className="font-medium">{values.context.deposit || '—'}</div>
                          </div>
                        </div>

                        <div className="pt-2 border-t">
                          <div className="text-gray-500">Assignment Clause</div>
                          <p className="mt-1">
                            {values.context.assignmentClause || '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </aside>

                  <section className="col-span-12 lg:col-span-9">
                    <div className="p-6 space-y-6 bg-white rounded-lg border border-gray-300">
                      {renderStepContent()}
                    </div>

                    <div className="mt-4">
                      <FormNavigation
                        currentmodule='assignment'
                        lastNavigation={false}
                        currentStep={currentStep}
                        totalSteps={stepTitles.length}
                        isStepValid={isValid}
                        isSubmitting={submitting || saving}
                        onPrevStep={prevStep}
                        onSubmit={async () => {
                          const errs = await validateForm();

                          if (Object.keys(errs).length > 0) {
                            await setTouched(markAllTouched(errs), true);

                            const msgs = flattenErrors(errs);
                            const firstMsg = msgs[0] || "Please fix required fields.";
                            Toast.fire(firstMsg);

                            requestAnimationFrame(() => {
                              const el =
                                document.querySelector("[data-error='true']") ||
                                document.querySelector(".formik-error") ||
                                document.querySelector("[aria-invalid='true']");
                              if (el && "scrollIntoView" in el) {
                                (el as any).scrollIntoView({ behavior: "smooth", block: "center" });
                              }
                            });

                            return;
                          }

                          await handleSubmit(values);
                        }}
                      />

                    </div>
                  </section>
                </div>
              </Form>
            )}
          </Formik>
        )}
        <LeaseProcessingOverlay
          open={overlayOpen}
          status={overlayStatus}
          title={overlayTitle}
          overrideMessage={overlayMsg}
          onAutoClose={closeOverlay}
        />
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsForm;
