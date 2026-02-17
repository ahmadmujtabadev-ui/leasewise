/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Formik, Form, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { DashboardLayout } from "@/components/layouts";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import { StepperNavigation } from "@/components/StepperNavigation";
import Toast from "@/components/Toast";
import { useAppDispatch } from "@/hooks/hooks";
import { RootState } from "@/redux/store";
import { resetAssignment, selectAssignment } from "@/redux/slices/assignmentSlice";
import {
  ASSIGNMENT_INITIAL_VALUES,
  ASSIGNMENT_VALIDATION_SCHEMAS,
  stepTitles,
  toAssignmentApiPayload,
} from "@/constants/assignmentFormData";
import { saveAssignmentAsync } from "@/services/assignment/asyncThunk";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { StartStep } from "@/components/dashboard/assignments/steps/StartStep";
import { ArrowLeft } from "lucide-react";
import type { AssignmentFormValues } from "@/types/assignments";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

const flattenErrors = (errs: any, prefix = ""): string[] => {
  if (!errs) return [];
  if (typeof errs === "string") return [prefix ? `${prefix}: ${errs}` : errs];

  if (Array.isArray(errs)) return errs.flatMap((e, i) => flattenErrors(e, `${prefix}[${i}]`));

  if (typeof errs === "object") {
    return Object.keys(errs).flatMap((k) => {
      const nextPrefix = prefix ? `${prefix}.${k}` : k;
      return flattenErrors(errs[k], nextPrefix);
    });
  }

  return [];
};

const markAllTouched = (errors: any) => {
  const touched: any = {};

  const walk = (obj: any, path: string[] = []) => {
    if (!obj) return;

    if (typeof obj === "object") {
      Object.keys(obj).forEach((k) => {
        const val = obj[k];
        if (typeof val === "string") {
          let curr = touched;
          for (const p of path) {
            curr[p] = curr[p] ?? {};
            curr = curr[p];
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

const AssignmentStartCreatePage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loggedInUser = useSelector((s: RootState) => s.dashboard.loggedInUser) as any | null;
  const { current } = useSelector(selectAssignment);
  const { confirm, ConfirmModal } = useConfirmDeduction();
  const [assignmentValue, setAssignmentValues] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<any>("idle");
  const [overlayTitle, setOverlayTitle] = useState<string>("Saving Assignment…");
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
  };

  useEffect(() => {
    dispatch(resetAssignment());
  }, []);


  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch])

  const initialValues = useMemo(() => {

    return ASSIGNMENT_INITIAL_VALUES;
  }, [router.query.mode, assignmentValue, current]);

  const handleSubmit = useCallback(
    async (formValues: AssignmentFormValues, helpers: FormikHelpers<AssignmentFormValues>) => {
      try {
        setOverlayTitle("Saving Assignment…");
        setOverlayMsg("Saving start step");
        setOverlayStatus("loading");
        setOverlayOpen(true);
        const lastCreatedId =
          typeof window !== "undefined" ? localStorage.getItem("assignmentId") : null;

        const baseBody = toAssignmentApiPayload(lastCreatedId, formValues, undefined);
        const file = formValues.baseLease.uploadFile || undefined;

        const body = { ...baseBody, status: "Draft" };

        const saved = await dispatch(saveAssignmentAsync({ body, file }) as any).unwrap();

        if (saved?.form) helpers.setValues(saved.form, false);

        const newId =
          saved?.assignmentId ||
          saved?.form?.meta?.assignmentId ||
          saved?.form?.assignmentId ||
          saved?.form?._id;

        if (!newId) {
          throw new Error("Assignment ID missing after save.");
        }

        localStorage.removeItem("assignmentId");

        setOverlayMsg(undefined);
        setOverlayStatus("success");

        setAssignmentValues(false);

        setTimeout(() => {
          router.push(`/dashboard/pages/assignments/draft/${newId}`);
        }, 350);
      } catch (err: any) {
        console.error("StartStep save failed:", err);

        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Could not save start step. Please try again.";

        setOverlayMsg(msg);
        setOverlayStatus("error");

        Toast.fire({
          icon: "error",
          title: "Save Failed",
          text: msg,
        });
      }
    },
    [dispatch, router]
  );

  return (
    <DashboardLayout>
      {ConfirmModal}

      <button
        onClick={() => router.back()}
        className="flex items-center text-gray-600 hover:text-gray-900 disabled:opacity-50"
      >
        <ArrowLeft className="h-5 w-5 m-2" />
        Back
      </button>

      <div className="w-full mx-auto">
        <Formik
          initialValues={initialValues as any}
          enableReinitialize
          validationSchema={ASSIGNMENT_VALIDATION_SCHEMAS[1]}
          onSubmit={handleSubmit}
        >
          {({ values, isValid, validateForm, setTouched, submitForm }) => (
            <Form>
              <StepperNavigation
                steps={stepTitles}
                currentStep={1}
                isStepComplete={() => false}
                values={values}
                onStepClick={() => null}
              />

              <div className="mt-4 grid grid-cols-12 gap-4">
                <aside className="col-span-12 lg:col-span-3">
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <h3 className="text-sm font-semibold mb-3">Lease Context</h3>

                    <div className="text-xs space-y-2">
                      <div>
                        <div className="text-gray-500">Property</div>
                        <div className="font-medium">{(values as any)?.context?.property || "—"}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-gray-500">Term</div>
                          <div className="font-medium">{(values as any)?.context?.term || "—"}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Rent</div>
                          <div className="font-medium">{(values as any)?.context?.rent || "—"}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Deposit</div>
                          <div className="font-medium">{(values as any)?.context?.deposit || "—"}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <div className="text-gray-500">Assignment Clause</div>
                        <p className="mt-1">{(values as any)?.context?.assignmentClause || "—"}</p>
                      </div>
                    </div>
                  </div>
                </aside>

                <section className="col-span-12 lg:col-span-9">
                  <div className="p-6 space-y-6 bg-white rounded-lg border border-gray-300">
                    <StartStep loggedInUser={loggedInUser} />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => router.back()}
                      className="px-4 h-10 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="px-4 h-10 rounded-md bg-[#2D8EEF] text-white text-[14px] hover:bg-blue-700 disabled:opacity-60"
                      disabled={!isValid}
                      onClick={async () => {
                        const errs = await validateForm();

                        if (Object.keys(errs).length > 0) {
                          await setTouched(markAllTouched(errs), true);

                          const msgs = flattenErrors(errs);
                          Toast.fire(msgs[0] || "Please fix required fields.");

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

                        const ok = await confirm({
                          title: "Disclaimer",
                          description: (
                            <div className="space-y-2">
                              <p className="text-sm text-gray-700">
                                By continuing, you confirm that the information provided is accurate.
                              </p>
                              <p className="text-xs text-gray-500">
                                This will save your Assignment in <b>Draft</b> status and proceed to the next step.
                              </p>
                              <p className="text-xs text-gray-500">
                                Saving this will deduct your amount and this will never be undo.Make sure you add correct information before saving.
                              </p>
                            </div>
                          ),
                          bullets: [
                            <span key="b1">Uploaded documents will processed by AI to extract key details.</span>,
                            <span key="b3">You can review and edit the draft before final execution.</span>,
                          ],
                          cancelText: "Cancel",
                          confirmText: "I Agree & Continue",
                          variant: "danger",
                          lockBackdrop: true,

                        });
                        if (!ok) return;

                        await submitForm();
                      }}
                    >
                      Continue to Review
                    </button>
                  </div>
                </section>
              </div>
            </Form>
          )}
        </Formik>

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

export default AssignmentStartCreatePage;
