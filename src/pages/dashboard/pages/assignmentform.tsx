/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch } from '@/hooks/hooks';
import { useFormStepper } from '@/hooks/useFormStepper';
import { StepperNavigation } from '@/components/StepperNavigation';
import { FormNavigation } from '@/components/FormNavigation';
import { AssignmentFormValues } from '@/types/assignments';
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

interface Props {
  mode?: 'edit' | 'create';
  assignmentId?: string;
}

const AssignmentsForm: React.FC<Props> = ({ mode = 'create', assignmentId }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  
  // ✅ Get assignment details from Redux
  const { current, lastCreatedId, details, loading } = useSelector(selectAssignment);
  
  const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper({});
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formInitialized, setFormInitialized] = useState(false);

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

  // ✅ Load logged in user
  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  // ✅ Load assignment details in edit mode
  useEffect(() => {
    if (derivedMode === 'edit' && effectiveAssignmentId && !formInitialized) {
      console.log("🔄 Fetching assignment details:", effectiveAssignmentId);
      dispatch(getAssignmentDetailsAsync(effectiveAssignmentId) as any);
      setFormInitialized(true);
    }
  }, [derivedMode, effectiveAssignmentId, dispatch, formInitialized]);

  const statusFromDetails = useMemo(() => {
    if (!details) return '';
    return ((details as any).status || (details as any).submit_status || '') as string;
  }, [details]);

  // ✅ Jump to appropriate step based on status
  useEffect(() => {
    if (derivedMode !== 'edit' || !statusFromDetails) return;

    const s = statusFromDetails.toLowerCase();

    if (s === 'draft') {
      jumpToStep(2);
      return;
    }
    if (s === 'review') {
      jumpToStep(3);
      return;
    }
    if (s === 'signature') {
      jumpToStep(4);
      return;
    }
    if (s === 'executed') {
      jumpToStep(5);
      return;
    }
    jumpToStep(1);
  }, [derivedMode, statusFromDetails, jumpToStep]);

  // ✅ CRITICAL FIX: Check if we have assignment data loaded WITH CLAUSES
  const hasAssignmentData = useMemo(() => {
    // If there's an effectiveAssignmentId, we need to wait for data WITH clauses
    if (effectiveAssignmentId) {
      const source = details || current;
      // Check if we have the source AND it has clauses data
      const hasClauses = source?.clauses && Object.keys(source.clauses).length > 0;
      console.log("🔍 hasAssignmentData check:", { 
        hasSource: Boolean(source), 
        hasClauses,
        clausesKeys: source?.clauses ? Object.keys(source.clauses) : []
      });
      return Boolean(source && hasClauses);
    }
    // No assignment ID means create mode - no need to wait
    return true;
  }, [effectiveAssignmentId, details, current]);

  // ✅ CRITICAL FIX: Properly determine if this is truly a create or edit scenario
  const isEditMode = useMemo(() => {
    // If we have an assignment ID and data, it's edit mode
    return Boolean(effectiveAssignmentId && (details || current));
  }, [effectiveAssignmentId, details, current]);

  // ✅ CRITICAL FIX: Map initial values correctly
  const initialValues = useMemo(() => {
    console.log("🔍 Computing initialValues...");
    console.log("🔍 derivedMode:", derivedMode);
    console.log("🔍 isEditMode:", isEditMode);
    console.log("🔍 effectiveAssignmentId:", effectiveAssignmentId);
    console.log("🔍 details:", details);
    console.log("🔍 current:", current);

    // ✅ If we have an assignment ID and data, use it (EDIT MODE)
    if (effectiveAssignmentId && (details || current)) {
      const source = details || current;
      console.log("✅ EDIT MODE: Mapping assignment from Redux state");
      console.log("✅ Source data:", source);
      console.log("✅ Source clauses:", source?.clauses);
      console.log("✅ Source clauses keys:", source?.clauses ? Object.keys(source.clauses) : []);
      
      // ✅ CRITICAL: Only map if we have clauses data
      if (!source?.clauses || Object.keys(source.clauses).length === 0) {
        console.log("⚠️ Source has no clauses yet, returning initial values");
        return ASSIGNMENT_INITIAL_VALUES;
      }
      
      const mapped = mapAssignmentApiToFormValues(source);
      console.log("✅ Mapped values:", mapped);
      console.log("✅ Mapped values.clauses:", mapped.clauses);
      console.log("✅ Mapped values.clauses length:", mapped.clauses?.length);
      console.log("✅ First mapped clause:", mapped.clauses?.[0]);
      return mapped;
    }

    // ✅ No assignment ID = CREATE MODE
    console.log("✅ CREATE MODE: Using ASSIGNMENT_INITIAL_VALUES");
    return ASSIGNMENT_INITIAL_VALUES;
  }, [effectiveAssignmentId, details, current]);

  // ✅ Debug log when initialValues change
  useEffect(() => {
    console.log("🎨 initialValues updated:", initialValues);
    console.log("🎨 initialValues.clauses:", initialValues.clauses);
    console.log("🎨 initialValues.clauses length:", initialValues.clauses?.length);
  }, [initialValues]);

  const handleSubmit = async (formValues: AssignmentFormValues) => {
    try {
      const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
      const file = formValues.baseLease.uploadFile || undefined;

      // Determine the status based on current step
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
          default:
            return 'Draft';
        }
      };

      if (currentStep === steps.length) {
        setSubmitting(true);
        await dispatch(submitAssignmentAsync({ body: baseBody, file })).unwrap();
        router.push({
          pathname: '/dashboard/pages/mainpage',
          query: { success: 'assignment_submitted' },
        });
      } else {
        setSaving(true);
        const status = getStatusForStep(currentStep);

        const body = { ...baseBody, status };
        await dispatch(saveAssignmentAsync({ body, file })).unwrap();
        nextStep();
      }
    } catch (e) {
      console.error('Submit failed', e);
    } finally {
      setSubmitting(false);
      setSaving(false);
    }
  };

  const renderStepContent = (values: AssignmentFormValues) => {
    switch (currentStep) {
      case 1:
        return <StartStep loggedInUser={loggedInUser} />;
      case 2:
        return <DraftStep />;
      case 3:
        return <InternalReviewStep assignmentId={effectiveAssignmentId} />;
      case 4:
        return <SignatureStep />;
      case 5:
        return <ExecutedStep />;
      default:
        return null;
    }
  };

  const stepTitles: Step[] = [
    { id: 1, title: 'Start', subtitle: 'Property and party details' },
    { id: 2, title: 'Draft', subtitle: 'Assignment document' },
    { id: 3, title: 'Internal Review', subtitle: 'Review clauses' },
    { id: 4, title: 'Signature', subtitle: 'Collect signatures' },
    { id: 5, title: 'Executed', subtitle: 'Completed assignment' },
  ];

  // ✅ Show loading state while fetching assignment data
  if (effectiveAssignmentId && !hasAssignmentData) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading assignment data...</p>
            <p className="mt-2 text-xs text-gray-500">Assignment ID: {effectiveAssignmentId}</p>
            <p className="mt-1 text-xs text-gray-400">Waiting for clauses data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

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
        <Formik
          initialValues={initialValues}
          enableReinitialize={true} // ✅ CRITICAL: Allow Formik to update when initialValues changes
          validationSchema={
            ASSIGNMENT_VALIDATION_SCHEMAS[
              currentStep as keyof typeof ASSIGNMENT_VALIDATION_SCHEMAS
            ]
          }
          onSubmit={handleSubmit}
        >
          {({ values, isValid, validateForm }) => {
            // ✅ Debug log Formik values
            console.log("🔍 Formik render - Full values object:", values);
            console.log("🔍 Formik render - values.clauses:", values.clauses);
            console.log("🔍 Formik render - clauses length:", values.clauses?.length);
            console.log("🔍 Formik render - isEditMode:", isEditMode);

            return (
              <Form>
                <StepperNavigation
                  steps={stepTitles}
                  currentStep={currentStep}
                  isStepComplete={isStepComplete}
                  values={values}
                  onStepClick={jumpToStep}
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

                        {/* ✅ Enhanced Debug Panel */}
                        <div className="pt-2 border-t">
                          <div className="text-gray-500 mb-1 font-semibold">Debug Info</div>
                          <div className="text-[10px] space-y-1 font-mono">
                            <div className={values.clauses?.length > 0 ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                              Clauses: {values.clauses?.length || 0}
                            </div>
                            <div>Mode: {isEditMode ? 'EDIT' : 'CREATE'}</div>
                            <div>Step: {currentStep}</div>
                            <div>Has Data: {hasAssignmentData ? 'Yes' : 'No'}</div>
                            <div>Assignment ID: {effectiveAssignmentId || 'None'}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </aside>

                  <section className="col-span-12 lg:col-span-9">
                    <div className="p-6 space-y-6 bg-white rounded-lg border border-gray-300">
                      {renderStepContent(values)}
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
            );
          }}
        </Formik>
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsForm;

// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useEffect, useMemo, useState } from 'react';
// import { Formik, Form } from 'formik';
// import { useRouter } from 'next/router';
// import { useSelector } from 'react-redux';
// import { DashboardLayout } from '@/components/layouts';
// import { useAppDispatch } from '@/hooks/hooks';
// import { useFormStepper } from '@/hooks/useFormStepper';
// import { StepperNavigation } from '@/components/StepperNavigation';
// import { FormNavigation } from '@/components/FormNavigation';
// import { AssignmentFormValues } from '@/types/assignments';
// import {
//   ASSIGNMENT_INITIAL_VALUES,
//   ASSIGNMENT_VALIDATION_SCHEMAS,
//   toAssignmentApiPayload,
//   mapAssignmentApiToFormValues,
// } from '@/constants/assignmentFormData';
// import { StartStep } from '@/components/dashboard/assignments/steps/StartStep';
// import { DraftStep } from '@/components/dashboard/assignments/steps/DraftStep';
// import { InternalReviewStep } from '@/components/dashboard/assignments/steps/InternelStep';
// import { SignatureStep } from '@/components/dashboard/assignments/steps/Signature';
// import { ExecutedStep } from '@/components/dashboard/assignments/steps/Executed';
// import { Step } from '@/types/loi';
// import {
//   saveAssignmentAsync,
//   submitAssignmentAsync,
//   getAssignmentDetailsAsync,
// } from '@/services/assignment/asyncThunk';
// import { selectAssignment } from '@/redux/slices/assignmentSlice';
// import { getLoggedInUserAsync, LoggedInUser } from '@/services/dashboard/asyncThunk';
// import { RootState } from '@/redux/store';
// import { ArrowLeft } from 'lucide-react';

// interface Props {
//   mode?: 'edit' | 'create';
//   assignmentId?: string;
// }

// const AssignmentsForm: React.FC<Props> = ({ mode = 'create', assignmentId }) => {
//   const dispatch = useAppDispatch();
//   const router = useRouter();
//   const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
//   const { current, lastCreatedId, details } = useSelector(selectAssignment);
//   const { currentStep, nextStep, prevStep, isStepComplete, steps, jumpToStep } = useFormStepper({});
//   const [saving, setSaving] = useState(false);
//   const [submitting, setSubmitting] = useState(false);
//   const [formInitialized, setFormInitialized] = useState(false);

//   const derivedMode: 'edit' | 'create' = useMemo(() => {
//     const qMode = router.query.mode as string | undefined;
//     if (qMode === 'edit') return 'edit';
//     return mode === 'edit' ? 'edit' : 'create';
//   }, [router.query.mode, mode]);

//   const effectiveAssignmentId = useMemo(
//     () =>
//       assignmentId ||
//       (router.query.assignmentId as string | undefined) ||
//       lastCreatedId ||
//       undefined,
//     [assignmentId, router.query.assignmentId, lastCreatedId],
//   );

//   useEffect(() => {
//     dispatch(getLoggedInUserAsync());
//   }, [dispatch]);

//   useEffect(() => {
//     if (derivedMode === 'edit' && effectiveAssignmentId && !formInitialized) {
//       dispatch(getAssignmentDetailsAsync(effectiveAssignmentId) as any);
//       setFormInitialized(true);
//     }
//   }, [derivedMode, effectiveAssignmentId, dispatch, formInitialized]);

//   const statusFromDetails = useMemo(() => {
//     if (!details) return '';
//     return ((details as any).status || (details as any).submit_status || '') as string;
//   }, [details]);

//   useEffect(() => {
//     if (derivedMode !== 'edit' || !statusFromDetails) return;

//     const s = statusFromDetails.toLowerCase();

//     if (s === 'draft') {
//       jumpToStep(2);
//       return;
//     }
//     if (s === 'review') {
//       jumpToStep(3);
//       return;
//     }
//     if (s === 'signature') {
//       jumpToStep(4);
//       return;
//     }
//     if (s === 'executed') {
//       jumpToStep(5);
//       return;
//     }
//     jumpToStep(1);
//   }, [derivedMode, statusFromDetails, jumpToStep]);

//   const initialValues = useMemo(() => {
//     if (derivedMode === 'create') {
//       return ASSIGNMENT_INITIAL_VALUES;
//     }

//     if (details && derivedMode === 'edit') {
//       return mapAssignmentApiToFormValues(details);
//     }

//     return current || ASSIGNMENT_INITIAL_VALUES;
//   }, [derivedMode, details, current]);

//   const handleSubmit = async (formValues: AssignmentFormValues) => {
//     try {
//       const baseBody = toAssignmentApiPayload(formValues, effectiveAssignmentId);
//       const file = formValues.baseLease.uploadFile || undefined;

//       // Determine the status based on current step
//       const getStatusForStep = (step: number): string => {
//         switch (step) {
//           case 1:
//             return 'Draft';
//           case 2:
//             return 'Review';
//           case 3:
//             return 'Signature';
//           case 4:
//             return 'Executed';
//           default:
//             return 'Draft';
//         }
//       };

//       if (currentStep === steps.length) {
//         setSubmitting(true);
//         await dispatch(submitAssignmentAsync({ body: baseBody, file })).unwrap();
//         router.push({
//           pathname: '/dashboard/pages/mainpage',
//           query: { success: 'assignment_submitted' },
//         });
//       } else {
//         setSaving(true);
//         const status = derivedMode === 'create'
//           ? getStatusForStep(currentStep)
//           : getStatusForStep(currentStep);

//         const body = { ...baseBody, status };
//         await dispatch(saveAssignmentAsync({ body, file })).unwrap();
//         nextStep();
//       }
//     } catch (e) {
//       console.error('Submit failed', e);
//     } finally {
//       setSubmitting(false);
//       setSaving(false);
//     }
//   };

//   const renderStepContent = (values: AssignmentFormValues) => {
//     switch (currentStep) {
//       case 1:
//         return <StartStep loggedInUser={loggedInUser} />;
//       case 2:
//         return <DraftStep />;
//       case 3:
//         return <InternalReviewStep assignmentId={effectiveAssignmentId} />;
//       case 4:
//         return <SignatureStep />;
//       case 5:
//         return <ExecutedStep />;
//       default:
//         return null;
//     }
//   };

//   const stepTitles: Step[] = [
//     { id: 1, title: 'Start', subtitle: 'Property and party details' },
//     { id: 2, title: 'Draft', subtitle: 'Assignment document' },
//     { id: 3, title: 'Internal Review', subtitle: 'Review clauses' },
//     { id: 4, title: 'Signature', subtitle: 'Collect signatures' },
//     { id: 5, title: 'Executed', subtitle: 'Completed assignment' },
//   ];

//   return (
//     <DashboardLayout>
//       <button
//         onClick={() => router.back()}
//         className="flex items-center text-gray-600 hover:text-gray-900 disabled:opacity-50"
//       >
//         <ArrowLeft className="h-5 w-5 m-2" />
//         Back
//       </button>

//       <div className="w-full mx-auto">
//         <Formik
//           initialValues={initialValues}
//         enableReinitialize={true} // ✅ CRITICAL: Allow Formik to update when initialValues changes
//           validationSchema={
//             ASSIGNMENT_VALIDATION_SCHEMAS[
//             currentStep as keyof typeof ASSIGNMENT_VALIDATION_SCHEMAS
//             ]
//           }
//           onSubmit={handleSubmit}
//         >
//           {({ values, isValid, validateForm }) => (
//             <Form>
//               <StepperNavigation
//                 steps={stepTitles}
//                 currentStep={currentStep}
//                 isStepComplete={isStepComplete}
//                 values={values}
//                 onStepClick={jumpToStep}
//               />

//               <div className="mt-4 grid grid-cols-12 gap-4">
//                 <aside className="col-span-12 lg:col-span-3">
//                   <div className="bg-white rounded-lg p-4 border border-gray-200">
//                     <h3 className="text-sm font-semibold mb-3">Lease Context</h3>

//                     <div className="text-xs space-y-2">
//                       <div>
//                         <div className="text-gray-500">Property</div>
//                         <div className="font-medium">
//                           {values.context.property || '—'}
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-2 gap-2">
//                         <div>
//                           <div className="text-gray-500">Term</div>
//                           <div className="font-medium">{values.context.term || '—'}</div>
//                         </div>
//                         <div>
//                           <div className="text-gray-500">Rent</div>
//                           <div className="font-medium">{values.context.rent || '—'}</div>
//                         </div>
//                         <div>
//                           <div className="text-gray-500">Deposit</div>
//                           <div className="font-medium">{values.context.deposit || '—'}</div>
//                         </div>
//                       </div>

//                       <div className="pt-2 border-t">
//                         <div className="text-gray-500">Assignment Clause</div>
//                         <p className="mt-1">
//                           {values.context.assignmentClause || '—'}
//                         </p>
//                       </div>

//                       <div className="pt-2 border-t">
//                         <div className="text-gray-500">Reminders</div>
//                         <ul className="list-disc ml-5 mt-1 space-y-1">
//                           {values.context.reminders?.length
//                             ? values.context.reminders.map((r, i) => <li key={i}>{r}</li>)
//                             : [<li key="empty">—</li>]}
//                         </ul>
//                       </div>

//                       <div className="pt-2">
//                         {values.requiresLandlordConsent && (
//                           <div className="inline-flex items-center text-xs px-2 py-1 rounded bg-blue-50 border text-blue-700">
//                             Landlord consent required
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </aside>

//                 <section className="col-span-12 lg:col-span-9">
//                   <div className="p-6 space-y-6 bg-white rounded-lg border border-gray-300">
//                     {renderStepContent(values)}
//                   </div>

//                   <div className="mt-4">
//                     <FormNavigation
//                       currentStep={currentStep}
//                       totalSteps={stepTitles.length}
//                       isStepValid={isValid}
//                       isSubmitting={submitting || saving}
//                       onPrevStep={prevStep}
//                       onSubmit={async () => {
//                         const errors = await validateForm();
//                         if (Object.keys(errors).length === 0) {
//                           await handleSubmit(values);
//                         }
//                       }}
//                     />
//                   </div>
//                 </section>
//               </div>
//             </Form>
//           )}
//         </Formik>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default AssignmentsForm;