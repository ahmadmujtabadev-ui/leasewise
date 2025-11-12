// pages/.../AssignmentsForm.tsx
import React, { useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch } from '@/hooks/hooks';
import { useFormStepper } from '@/hooks/useFormStepper';
import { useRouter } from 'next/router';
import { unwrapResult } from '@reduxjs/toolkit';

import { FormHeader } from '@/components/FormHeader';
import { StepperNavigation } from '@/components/StepperNavigation';
import { FormNavigation } from '@/components/FormNavigation';
import { AssignmentFormValues } from '@/types/assignments';
import { ASSIGNMENT_INITIAL_VALUES, ASSIGNMENT_VALIDATION_SCHEMAS, toAssignmentApiPayload } from '@/constants/assignmentFormData';
import { StartStep } from '@/components/dashboard/assignments/steps/StartStep';
import { DraftStep } from '@/components/dashboard/assignments/steps/DraftStep';
import { InternalReviewStep } from '@/components/dashboard/assignments/steps/InternelStep';
import { SignatureStep } from '@/components/dashboard/assignments/steps/Signature';
import { ExecutedStep } from '@/components/dashboard/assignments/steps/Executed';

// Stubs for later steps – create when you share designs

interface Props {
  mode?: 'edit' | 'create';
  assignmentId?: string;
}

const AssignmentsForm: React.FC<Props> = ({ mode = 'create', assignmentId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper({

  });

  const [initialData, setInitialData] = useState<AssignmentFormValues | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  // Preload Edit data (stubbed – wire to your thunk)
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (mode === 'edit' && assignmentId) {
        try {
          // const result = await dispatch(getAssignmentById(assignmentId));
          // const assignment = unwrapResult(result);
          // setInitialData(editTransform(assignment));
          // For now, reuse INITIAL and let you wire later:
          if (mounted) setInitialData(ASSIGNMENT_INITIAL_VALUES);
        } catch (e) {
          console.error('Error loading assignment', e);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [mode, assignmentId, dispatch]);

  const handleSubmit = async (formValues: AssignmentFormValues) => {
    try {
      if (currentStep === steps.length) {
        setSubmitting(true);

        console.log("formData", formValues)
        // const payload = toAssignmentApiPayload(formValues, assignmentId);
        // await dispatch(submitAssignmentAsync(payload)).unwrap();

        setLastSaved(new Date().toLocaleTimeString());
        router.push({
          pathname: '/dashboard/pages/mainpage',
          query: { success: 'assignment_submitted' },
        });
      } else {
        nextStep();
      }
    } catch (e) {
      console.error('Submit failed', e);
    } finally {
      setSubmitting(false);
    }
  };

  const saveAsDraft = async (formValues: AssignmentFormValues) => {
    try {
      setSaving(true);
      console.log("formData", formValues)
      const payload = { ...toAssignmentApiPayload(formValues, assignmentId), submit_status: 'Draft' as const };
      // await dispatch(saveAssignmentAsync(payload)).unwrap();

      setLastSaved(new Date().toLocaleTimeString());
      router.push({ pathname: '/dashboard/pages/start', query: { success: 'assignment_saved' } });
    } catch (e) {
      console.error('Save draft failed', e);
    } finally {
      setSaving(false);
    }
  };

  const renderStepContent = (values: AssignmentFormValues) => {
    switch (currentStep) {
      case 1:
        return <StartStep values={values} />;
      case 2:
        return (
          <DraftStep
            lastSaved={lastSaved}
            onSave={(v) => saveAsDraft(v)}
            onContinue={() => nextStep()}
          />
        ); case 3:
        return <InternalReviewStep />;
      case 4:
        return <SignatureStep />;
      case 5:
        return <ExecutedStep />;
      default:
        return null;
    }
  };

  const stepTitles: Step[] = [
    { id: 1, title: "Start", subtitle: "Property and party details" },
    { id: 2, title: "Draft", subtitle: "Key lease particulars" },
    { id: 3, title: " Internal Review", subtitle: "Size and specifications" },
    { id: 4, title: "Signature", subtitle: "Options and conditions" },
    { id: 5, title: "Executed", subtitle: "Final review" },
  ];

  return (
    <DashboardLayout>
      <div className="w-full mx-auto">
        <Formik
          initialValues={initialData || ASSIGNMENT_INITIAL_VALUES}
          enableReinitialize
          validationSchema={
            ASSIGNMENT_VALIDATION_SCHEMAS[currentStep as keyof typeof ASSIGNMENT_VALIDATION_SCHEMAS]
          }
          onSubmit={handleSubmit}
        >
          {({ values, isValid, validateForm }) => (
            <Form>
              <FormHeader
                mode={mode}
                onSaveDraft={() => saveAsDraft(values)}
                isLoading={saving}
                lastSaved={lastSaved}
                aiEnabled={false}
                onOpenAi={() => { }}
                aiBusy={false}
              />

              <StepperNavigation
                steps={stepTitles}
                currentStep={currentStep}
                isStepComplete={isStepComplete}
                values={values}
                onStepClick={jumpToStep}
              />

              <div className="mt-4 grid grid-cols-12 gap-4">
                {/* Left context panel like screenshot */}
                <aside className="col-span-12 lg:col-span-3">
                  {/* This panel reflects chosen base lease; mocked until wired */}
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
                          {values.context.assignmentClause ||
                            '—'}
                        </p>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-gray-500">Reminders</div>
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                          {values.context.reminders?.length
                            ? values.context.reminders.map((r, i) => <li key={i}>{r}</li>)
                            : [<li key="empty">—</li>]}
                        </ul>
                      </div>

                      <div className="pt-2">
                        {values.requiresLandlordConsent && (
                          <div className="inline-flex items-center text-xs px-2 py-1 rounded bg-blue-50 border text-blue-700">
                            Landlord consent required
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </aside>

                {/* Right content */}
                <section className="col-span-12 lg:col-span-9">
                  <div className="p-6 space-y-6 bg-white rounded-lg border border-gray-300">
                    {renderStepContent(values)}
                  </div>

                  <div className="mt-4">
                    <FormNavigation
                      currentStep={currentStep}
                      totalSteps={stepTitles.length}
                      isStepValid={isValid}
                      isSubmitting={submitting}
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
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsForm;
