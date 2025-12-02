/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Formik, Form } from 'formik';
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
import { StartStep } from '@/components/dashboard/assignments/steps/StartStep';
import { DraftStep } from '@/components/dashboard/assignments/steps/DraftStep';
import { InternalReviewStep } from '@/components/dashboard/assignments/steps/InternelStep';
import { SignatureStep } from '@/components/dashboard/assignments/steps/Signature';
import { ExecutedStep } from '@/components/dashboard/assignments/steps/Executed';
import { Step } from '@/types/loi';
import {
  saveAssignmentAsync,
  submitAssignmentAsync,
  getAssignmentDetailsAsync,
} from '@/services/assignment/asyncThunk';
import { selectAssignment } from '@/redux/slices/assignmentSlice';
import { getLoggedInUserAsync, LoggedInUser } from '@/services/dashboard/asyncThunk';
import { RootState } from '@/redux/store';
import { ArrowLeft } from 'lucide-react';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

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
  console.log("------------------------> next pr value ", assignmentValue)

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
    console.log("📊 Status from database:", status);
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
      console.log('📍 Create mode - starting at step 1');
      setStepReady(true);
      return;
    }

    if (!details || !statusFromDetails) {
      console.log('📍 Waiting for details and status...', { hasDetails: !!details, hasStatus: !!statusFromDetails });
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

  console.log('🔄 RENDERING - currentStep:', currentStep, '| status:', statusFromDetails);

  const nextStep = () => {
    const next = Math.min(currentStep + 1, 5);
    console.log('➡️ Next step:', currentStep, '->', next);
    setLocalCurrentStep(next);
    setAssignmentValues(false)
  };

  const prevStep = () => {
    const prev = Math.max(currentStep - 1, 1);
    console.log('⬅️ Prev step:', currentStep, '->', prev);
    setLocalCurrentStep(prev);
  };

  const goToStep = (step: number) => {
    if (step >= 1 && step <= 5) {
      console.log('👆 Manual navigation to step:', step);

      // Show loader during step transition
      setStepReady(false);
      setIsLoadingStep(true);

      // Use requestAnimationFrame to ensure smooth transition
      requestAnimationFrame(() => {
        setLocalCurrentStep(step);

        // Hide loader after a brief delay
        setTimeout(() => {
          setStepReady(true);
          setIsLoadingStep(false);
        }, 500); // 300ms delay for smooth transition
      });
    }
  };

  const isStepComplete = useCallback((step: number) => {
    return step < currentStep;
  }, [currentStep]);

  // const initialValues = useMemo(() => {
  //   if (derivedMode === 'create') {
  //     return current || ASSIGNMENT_INITIAL_VALUES;
  //   }

  //   if (derivedMode === 'edit' && details) {
  //     return mapAssignmentApiToFormValues(details);
  //   }

  //   return current || ASSIGNMENT_INITIAL_VALUES;
  // }, [derivedMode, details, current]);

  const initialValues = useMemo(() => {

    if (derivedMode === 'create' && isMappedMode && assignmentValue === true) {
      return ASSIGNMENT_INITIAL_VALUES;
    }
    if (derivedMode === 'create' && assignmentMapped && assignmentValue === false ) {
      return current
    }
    if (derivedMode === 'edit' && details) {
      return mapAssignmentApiToFormValues(details);
    }

    return ASSIGNMENT_INITIAL_VALUES;
  }, [derivedMode, details, current, isMappedMode]);

  console.log("initialValues", initialValues)

  const stepTitles: Step[] = [
    { id: 1, title: 'Start', subtitle: 'Property and party details' },
    { id: 2, title: 'Draft', subtitle: 'Assignment document' },
    { id: 3, title: 'Internal Review', subtitle: 'Review clauses' },
    { id: 4, title: 'Signature', subtitle: 'Collect signatures' },
    { id: 5, title: 'Executed', subtitle: 'Completed assignment' },
  ];

  const handleSubmit = async (formValues: AssignmentFormValues) => {
    try {
      nextStep();
      const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
      const file = formValues.baseLease.uploadFile || undefined;

      const getStatusForStep = (step: number): string => {
        switch (step) {
          case 1:
            return 'Draft';
          case 2:
            return 'Review';
          case 3:
            return 'Signature';
          case 4:
            return 'Executed';
          case 5:
            return 'Submit';
          default:
            return 'Draft';
        }
      };

      const isLastStep = currentStep === stepTitles.length;

      if (isLastStep) {
        setSubmitting(true);
        const status = 'Submit'
        const body = { ...baseBody, status };

        await dispatch(submitAssignmentAsync({ body, file })).unwrap();

        router.push({
          pathname: '/dashboard/pages/mainpage',
          query: { success: 'assignment_submitted' },
        });
      } else {
        setSaving(true);
        const status = getStatusForStep(currentStep);
        const body = { ...baseBody, status };

        console.log('💾 Saving - Current step:', currentStep, '| Status:', status);

        await dispatch(saveAssignmentAsync({ body, file })).unwrap();

        console.log('✅ Save successful, moving to next step');
      }
    } catch (e) {
      console.error('❌ Submit failed', e);
    } finally {
      setSubmitting(false);
      setSaving(false);
    }
  };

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
            {({ values, isValid, validateForm }) => (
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
                        currentStep={currentStep}
                        totalSteps={stepTitles.length}
                        isStepValid={isValid}
                        isSubmitting={submitting || saving}
                        onPrevStep={prevStep}
                        onSubmit={async () => {
                          const errors = await validateForm();
                          if (Object.keys(errors).length === 0) {
                            await handleSubmit(values);
                          }
                        }}
                      />
                    </div>
                  </section>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsForm;
