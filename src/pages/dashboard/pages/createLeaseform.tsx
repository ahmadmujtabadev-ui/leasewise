/* eslint-disable @typescript-eslint/no-explicit-any */

// pages/.../CreateLeaseForm.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Formik, Form } from 'formik';
import { DashboardLayout } from '@/components/layouts';
import { useFormStepper } from '../../../hooks/useLeaseFormStepper';
import { LEASE_VALIDATION_SCHEMAS } from '@/validations/leaseValidation';
import { StepperNavigation } from '../../../components/StepperNavigation';
import ls from 'localstorage-slim';
import { FormNavigation } from '../../../components/FormNavigation';
import { LEASE_INITIAL_VALUES, LeaseFormValues } from '@/types/lease';
import { BasicInformationStep } from '@/components/dashboard/lease/steps/leasebasicInformation';
import { LeasePremisesStep } from '@/components/dashboard/lease/steps/premises';
import { LeaseReviewSubmitStep } from '@/components/dashboard/lease/steps/reviewlease';
import { normalizeLease } from '@/utils/normalizeLease';
import { LeaseOpsMaintenanceStep } from '@/components/dashboard/lease/steps/LeaseOpsMaintenance';
import { LeaseRentEconomicsStep } from '@/components/dashboard/lease/steps/rentEconomics';
import { LeaseTermTimingStep } from '@/components/dashboard/lease/steps/termTiming';
import { UseHoursExclusivesSection } from '@/components/dashboard/lease/steps/rightOptions';
import { useAppDispatch } from '@/hooks/hooks';
import { getLeaseDetailsById } from '@/services/lease/asyncThunk';
import { useRouter } from 'next/router';
import { unwrapResult } from '@reduxjs/toolkit';
import { mapLeaseApiToForm } from '@/components/dashboard/lease/utils/leaseMappers';
import { clearLeaseIdInSession, getLeaseIdFromSession } from '@/utils/leasesession';
import Toast from '@/components/Toast';
import axios from 'axios';
import { API_ENDPOINT } from '@/config';
import { FormHeader } from '@/components/FormHeader';

interface Props {
  mode?: 'edit' | 'create';
  leaseId?: string;
}

const CreateLeaseForm: React.FC<Props> = ({ mode = 'create', leaseId }) => {
  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper();

  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<LeaseFormValues | null>(null);

  // Optional AI-related controls to satisfy <FormHeader> props (no-ops by default)
  const [aiEnabled] = useState(false);
  const [, setShowAiModal] = useState(false);
  const [applyingAI] = useState(false);

  // Prevent double submit
  const isSubmittingRef = useRef(false);
  // Prevent double draft-save
  const isSavingRef = useRef(false);

  const STEP_TITLES: Record<number, string> = {
    1: 'Basic Information',
    2: 'Premises & Property',
    3: 'Term, Timing & Triggers',
    4: 'Rent & Economics',
    5: 'Operations & Maintenance',
    6: 'Rights / Options',
    7: 'Review & Submit',
  };

  function humanize(name: string) {
    return name
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .replace(/S1\b/, 'Line 1')
      .replace(/S2\b/, 'Line 2');
  }

  function flattenErrors(err: any, prefix = ''): Record<string, string> {
    if (!err || typeof err !== 'object') return {};
    const out: Record<string, string> = {};
    for (const key of Object.keys(err)) {
      const val = err[key];
      const path = prefix ? `${prefix}.${key}` : key;
      if (val && typeof val === 'object') Object.assign(out, flattenErrors(val, path));
      else if (typeof val === 'string') out[path] = val;
    }
    return out;
  }

  const dispatch = useAppDispatch();
  const router = useRouter();

  // On create, clear any session lease id
  useEffect(() => {
    if (mode === 'create') {
      clearLeaseIdInSession();
      console.log('[LEASE] reset lease_id for new Create session');
    }
  }, [mode]);

  // On edit, load initial data
  useEffect(() => {
    if (mode === 'edit' && leaseId) {
      (async () => {
        try {
          const resultAction = await dispatch(getLeaseDetailsById(leaseId));
          const payload = unwrapResult(resultAction);
          setInitialData(mapLeaseApiToForm(payload));
        } catch (err) {
          console.error('Error fetching Lease details', err);
        }
      })();
    }
  }, [mode, leaseId, dispatch]);

  // Final submit (Submitted)
  const handleSubmit = async (formValues: LeaseFormValues) => {
    if (isSubmittingRef.current) {
      console.log('Already submitting, ignoring duplicate request');
      return;
    }

    try {
      isSubmittingRef.current = true;
      setSubmitting(true);

      const token = ls.get('access_token', { decrypt: true });
      if (!token) throw new Error('Authentication token not found');

      const storedLeaseId = getLeaseIdFromSession();
      const effectiveLeaseId = storedLeaseId || leaseId || undefined;
      const apiPayload = normalizeLease(formValues, effectiveLeaseId);

      Toast.fire({
        icon: 'info',
        title: 'Submitting Lease...',
        text: "This may take several minutes. Please don't close this window.",
        showConfirmButton: false,
        allowOutsideClick: false,
        didOpen: () => {
          Toast.showLoading();
        },
      });

      const response = await axios.post(
        `${API_ENDPOINT}/leases/submit`,
        { ...apiPayload, submit_status: 'Submitted' },
        {
          timeout: 660000, // 11 minutes
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('Lease submitted successfully:', response.data);
      Toast.close();
      Toast.fire({ icon: 'success', title: 'Lease Submitted Successfully!', timer: 2000 });

      setLastSaved(new Date().toLocaleTimeString());

      router.push({
        pathname: '/dashboard/pages/mainpage',
        query: { success: 'lease_submitted' },
      });
    } catch (error: any) {
      console.error('Failed to submit Lease:', error);
      Toast.close();
      Toast.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: error?.response?.data?.message || 'Failed to submit lease. Please try again.',
      });
    } finally {
      setSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  // Save as Draft (same endpoint as submit; just submit_status = "Draft")
  const saveAsDraft = async (formValues: LeaseFormValues) => {
    if (isSavingRef.current) {
      console.log('Already saving draft, ignoring duplicate request');
      return;
    }

    try {
      isSavingRef.current = true;
      setSaving(true);

      const token = ls.get('access_token', { decrypt: true });
      if (!token) throw new Error('Authentication token not found');

      const storedLeaseId = getLeaseIdFromSession();
      const effectiveLeaseId = storedLeaseId || leaseId || undefined;
      const draftPayload = normalizeLease(formValues, effectiveLeaseId);

      Toast.fire({
        icon: 'info',
        title: 'Saving Draft...',
        showConfirmButton: false,
        allowOutsideClick: false,
        didOpen: () => {
          Toast.showLoading();
        },
      });

      const response = await axios.post(
        `${API_ENDPOINT}/leases/submit`,
        { ...draftPayload, submitted_status: 'Draft' },
        {
          // Draft usually faster; keep a decent timeout
          timeout: 180000, // 3 minutes
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log('Draft saved:', response.data);
      Toast.close();
      Toast.fire({ icon: 'success', title: 'Draft Saved', timer: 1500 });

      setLastSaved(new Date().toLocaleTimeString());

      // Stay on the same page so the user can continue editing
      // If you prefer redirect, uncomment:
      router.push({ pathname: '/dashboard/pages/uploadLeaseform', query: { success: 'lease_draft_saved' } });
    } catch (error: any) {
      console.error('Failed to save draft:', error);
      Toast.close();
      Toast.fire({
        icon: 'error',
        title: 'Draft Save Failed',
        text: error?.response?.data?.message || 'Could not save draft. Please try again.',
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
          validationSchema={
            LEASE_VALIDATION_SCHEMAS[currentStep as keyof typeof LEASE_VALIDATION_SCHEMAS]
          }
          onSubmit={(values) => {
            // Only submit on last step
            if (currentStep === steps.length) {
              handleSubmit(values);
            } else {
              nextStep();
            }
          }}
        >
          {({ values, isValid, validateForm, submitForm }) => (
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
                currentStep={currentStep}
                totalSteps={steps.length}
                isStepValid={isValid}
                isSubmitting={submitting}
                onPrevStep={prevStep}
                onSubmit={async () => {
                  if (isSubmittingRef.current) {
                    console.log('Already submitting, ignoring button click');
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
                      const preview = fields.slice(0, 6).join(', ');
                      const more = fields.length > 6 ? ` +${fields.length - 6} more` : '';

                      Toast.fire({
                        icon: 'error',
                        title: `Please complete required fields (${STEP_TITLES[currentStep]})`,
                        text: `${preview}${more}`,
                      });
                    }
                    return;
                  }

                  // Final submit at last step
                  if (Object.keys(validationErrors).length === 0) {
                    submitForm();
                  } else {
                    const flat = flattenErrors(validationErrors);
                    const fields = Object.keys(flat).map(humanize);
                    const preview = fields.slice(0, 6).join(', ');
                    const more = fields.length > 6 ? ` +${fields.length - 6} more` : '';

                    Toast.fire({
                      icon: 'error',
                      title: `Please complete required fields (${STEP_TITLES[currentStep]})`,
                      text: `${preview}${more}`,
                    });
                  }
                }}
              />
            </Form>
          )}
        </Formik>
      </div>
    </DashboardLayout>
  );
};

export default CreateLeaseForm;
