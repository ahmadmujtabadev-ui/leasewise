/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Formik, Form, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getAssignmentDetailsAsync,
  updateUsersDetailsAsync,
  saveAssignmentAsync,
} from "@/services/assignment/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";
import { DashboardLayout } from "@/components/layouts";
import { StepperNavigation } from "@/components/StepperNavigation";
import { stepTitles } from "@/constants/assignmentFormData";
import { TEXTAREA_BASE_CLASS } from "@/constants/assignment/draft";
import { DraftFormValues } from "@/types/assignments";
import { PartySection } from "@/components/dashboard/assignments/draft/partdetails";
import { useDraftUtilities } from "@/hooks/assignment/useDraftutilities";

const DraftStep: React.FC<{ assignmentId?: string }> = () => {
    const { lastCreatedId } =
      useAppSelector((s) => s.assignment);
      console.log("lastCreated", lastCreatedId)
  const router = useRouter();
  const dispatch = useAppDispatch();

  // ---- Determine assignment ID ----
  const id = useMemo(() => {
    return (
 
      (router.query.id as string | undefined) ||
      (router.query.assignmentId as string | undefined) ||
      ""
    );
  }, [ router.query.id, router.query.assignmentId]);

  // ---- Redux state ----
  const { details, detailsLoading } = useAppSelector((s: any) => s.assignment);

  // ---- Local state ----
  const [bootLoading, setBootLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const loading = Boolean(detailsLoading || bootLoading);

  // ---- Use custom hook for utilities ----
  const { clauses, initialValues } = useDraftUtilities(details);

  // ---- Fetch assignment details ----
  useEffect(() => {
    if (!router.isReady || !id) return;

    setBootLoading(true);
    dispatch(getAssignmentDetailsAsync(id) as any)
      .unwrap()
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load assignment details.";
        Toast.fire({ icon: "error", title: "Load Failed", text: msg });
      })
      .finally(() => setBootLoading(false));
  }, [dispatch, router.isReady, id]);

  const noClauses = clauses.length === 0 && !loading;

  // ============================================================================
  // HANDLERS
  // ============================================================================

  /**
   * Save user details only (without changing status)
   */
  const handleSaveUserDetails = useCallback(
    async (values: DraftFormValues) => {
      if (!id) {
        Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
        return;
      }

      setIsSaving(true);
      try {
        const userDetails = {
          assignor: values.assignor,
          assignee: values.assignee,
          landlord: values.landlord,
          ...(values.tenant ? { tenant: values.tenant } : {}),
        };

        await dispatch(
          updateUsersDetailsAsync({
            id,
            userDetails,
            draftText: values.draftText,
          }) as any
        ).unwrap();

        Toast.fire({
          icon: "success",
          title: "Saved",
          text: "User details updated successfully.",
        });
      } catch (err: any) {
        const msg =
          err?.response?.data?.message || err?.message || "Failed to save user details.";
        Toast.fire({ icon: "error", title: "Save Failed", text: msg });
      } finally {
        setIsSaving(false);
      }
    },
    [dispatch, id]
  );

  const handleSubmit = useCallback(
    async (values: DraftFormValues, helpers: FormikHelpers<DraftFormValues>) => {
      if (!id) {
        Toast.fire({ icon: "error", title: "Missing", text: "Assignment ID is missing." });
        return;
      }

      setIsSavingDraft(true);
      try {
        const body = {
          doc_id: id,
          assignment_id: lastCreatedId,
          status: "Review",
          draftText: values.draftText,
          signers_details: {
            assignor: {
              name: values.assignor?.name || "",
              email: values.assignor?.email || "",
              address_line: values.assignor?.addressLine || "",
              city: values.assignor?.city || "",
              state: values.assignor?.state || "",
              zip_code: values.assignor?.zipCode || "",
            },
            assignee: {
              name: values.assignee?.legalName || values.assignee?.name || "",
              email: values.assignee?.email || "",
              address_line: values.assignee?.addressLine || "",
              city: values.assignee?.city || "",
              state: values.assignee?.state || "",
              zip_code: values.assignee?.zipCode || "",
            },
            landlord: {
              name: values.landlord?.name || "",
              email: values.landlord?.email || "",
              address_line: values.landlord?.addressLine || "",
              city: values.landlord?.city || "",
              state: values.landlord?.state || "",
              zip_code: values.landlord?.zipCode || "",
            },
            ...(values.tenant
              ? {
                  tenant: {
                    name: values.tenant?.name || "",
                    email: values.tenant?.email || "",
                  },
                }
              : {}),
          },
        };

        console.log("body",body)

        await dispatch(saveAssignmentAsync({ body }) as any).unwrap();

        Toast.fire({ icon: "success", title: "Saved", text: "Draft saved successfully." });

        setTimeout(() => {
          router.push(`/dashboard/pages/assignments/review/${id}`);
        }, 350);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || "Failed to save draft.";
        Toast.fire({ icon: "error", title: "Save Failed", text: msg });
      } finally {
        setIsSavingDraft(false);
      }
    },
    [dispatch, router, id]
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-10">
          <LoadingOverlay visible />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, submitForm }) => (
          <Form>
            {/* Stepper Navigation */}
            <StepperNavigation
              steps={stepTitles}
              currentStep={2}
              isStepComplete={() => false}
              values={values}
              onStepClick={() => null}
            />

            <div className="space-y-4 mt-6">
              <div className="grid grid-cols-12 gap-6">
                {/* Main Content Area */}
                <div className="col-span-12 xl:col-span-9 space-y-4">
                  <div>
                    <h3 className="text-[16px] font-semibold text-gray-900">
                      Assignment Draft
                    </h3>
                    <p className="text-[13px] text-gray-600 mt-1">
                      Draft is generated from clauses returned by the API. You can edit it before
                      saving.
                    </p>
                  </div>

                  {noClauses && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
                      <p className="text-[12px] text-yellow-800 font-medium">
                        No clauses found!
                      </p>
                      <p className="text-[11px] text-yellow-700 mt-1">
                        Complete Start step first so clauses can be generated on backend.
                      </p>
                    </div>
                  )}

                  <textarea
                    className={TEXTAREA_BASE_CLASS}
                    value={values.draftText}
                    onChange={(e) => setFieldValue("draftText", e.target.value)}
                    placeholder="Assignment clauses will appear here..."
                  />
                </div>

                {/* Sidebar - User Details */}
                <aside className="col-span-12 xl:col-span-3 space-y-4">
                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-[14px] font-semibold text-gray-900">User Details</h4>
                      <span className="text-[10px] text-gray-500 bg-blue-50 px-2 py-1 rounded">
                        From API
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mb-4">
                      Review and edit details before saving
                    </p>

                    <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4">
                      {/* Assignor Section */}
                      <PartySection
                        title="Assignor"
                        party={values.assignor}
                        fieldPrefix="assignor"
                        setFieldValue={setFieldValue}
                      />

                      {/* Assignee Section */}
                      <PartySection
                        title="Assignee"
                        party={values.assignee}
                        fieldPrefix="assignee"
                        setFieldValue={setFieldValue}
                        useLegalName
                      />

                      {/* Landlord Section */}
                      <PartySection
                        title="Landlord"
                        party={values.landlord}
                        fieldPrefix="landlord"
                        setFieldValue={setFieldValue}
                      />

                      {/* Tenant Section (Optional) */}
                      {values.tenant && (
                        <PartySection
                          title="Tenant"
                          party={values.tenant}
                          fieldPrefix="tenant"
                          setFieldValue={setFieldValue}
                          simplified
                        />
                      )}
                    </div>

                    {/* Save User Details Button */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <button
                        type="button"
                        className="w-full h-9 rounded-md bg-green-600 text-white text-[13px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                        onClick={() => handleSaveUserDetails(values)}
                        disabled={isSaving}
                      >
                        {isSaving ? <LoadingOverlay visible /> : "Save User Details"}
                      </button>
                    </div>
                  </div>
                </aside>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  className="h-10 px-6 rounded-md bg-blue-600 text-white text-[14px] font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center min-w-[140px]"
                  onClick={submitForm}
                  disabled={isSavingDraft || isSaving}
                >
                  {isSavingDraft ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    "Save Draft & Next"
                  )}
                </button>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </DashboardLayout>
  );
};

export default DraftStep;