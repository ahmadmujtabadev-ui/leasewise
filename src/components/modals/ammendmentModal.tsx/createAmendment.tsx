/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef } from "react";
import { Formik, FormikHelpers, FormikProps } from "formik";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import {
  AmendmentFormValues,
  CreateAmendmentModalProps,
  getSchemaForStep,
  yupToFormikErrors,
} from "../../../types/amendments";
import { useCreateAmendmentModal } from "@/hooks/useCreateAmendmentsModal";
import { ModalShell } from "../../dashboard/amendments/components/ModelShell";
import { createAmendmentInitialValues } from "../../../constants/initialValues";
import { CreateAmendmentModalBody } from "./createAmendmentModalBody";

// ✅ add this import (adjust path if needed)
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

export type BodyProps = {
  modal: ReturnType<typeof useCreateAmendmentModal>;
  formik: FormikProps<AmendmentFormValues>;
};

export const CreateAmendmentModal: React.FC<CreateAmendmentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onSuccess,
}) => {
  const modal = useCreateAmendmentModal(isOpen, onClose, onSuccess);

  // ✅ disclaimer modal hook
  const { confirm, ConfirmModal } = useConfirmDeduction();

  // ✅ ensures disclaimer shows only once per open (handles StrictMode double-effect)
  const disclaimerShownRef = useRef(false);

  useEffect(() => {
    // reset when modal closes
    if (!isOpen) {
      disclaimerShownRef.current = false;
      return;
    }

    // show only on step 0
    if (modal.step !== 0) return;

    // show once
    if (disclaimerShownRef.current) return;
    disclaimerShownRef.current = true;

    (async () => {
      const ok = await confirm({
        title: "Disclaimer",
        description: (
          <div className="space-y-2">
            <p className="text-sm text-gray-700">
              Please review and accept the following before creating an amendment.
            </p>
          </div>
        ),
        bullets: [
          <span key="b1">
            Amendments should be based on an executed lease and may have legal implications.
          </span>,
          <span key="b2">
            Ensure the selected base lease is correct and upload right document on review before continuing.
          </span>,
          <span key="b3">
            You are responsible for reviewing the final generated document for accuracy.
          </span>,
        ],
        checkboxLabel: (
          <span>
            I understand and agree to proceed.
          </span>
        ),
        confirmText: "I Agree",
        cancelText: "Cancel",
        variant: "primary",
        lockBackdrop: true, // ✅ prevents click-out to bypass
      });

      if (!ok) {
        onClose(); // ✅ user declined → close create amendment modal
      }
    })();
  }, [isOpen, modal.step, confirm, onClose]);

  if (!isOpen) return null;

  const handleFormikSubmit = async (
    values: AmendmentFormValues,
    helpers: FormikHelpers<AmendmentFormValues>
  ) => {
    // Step 0: Base Lease Selection
    if (modal.step === 0) {
      if (!values.baseLeaseId && !modal.leaseFile) return;
      modal.setStep(1);
      return;
    }

    // Step 1: Amendment Details
    if (modal.step === 1) {
      if (values.amendment_reason === "Other" && !values.other_reason?.trim()) return;
      modal.setStep(2);
      return;
    }

    // Step 2: Final Submission
    await modal.submit(values);
    onSubmit(values);
    helpers.setSubmitting(false);
  };

  return (
    <ModalShell title="Create New Amendment" onClose={onClose}>
      {/* ✅ Render disclaimer modal portal */}
      {ConfirmModal}

      <LeaseProcessingOverlay
        open={modal.overlay.open}
        status={modal.overlay.status}
        title={modal.overlay.title}
        overrideMessage={modal.overlay.msg}
        onAutoClose={modal.overlay.closeOverlay}
      />

      <p className="text-sm text-gray-600 mb-6">
        Start a new lease amendment by selecting the base lease and providing amendment details.
      </p>

      <Formik<AmendmentFormValues>
        initialValues={createAmendmentInitialValues}
        onSubmit={handleFormikSubmit}
        validateOnBlur={true}
        validateOnChange={true}
        validate={async (values) => {
          const schema = getSchemaForStep(modal.step);

          try {
            await schema.validate(values, { abortEarly: false });
          } catch (err: any) {
            return yupToFormikErrors(err);
          }

          if (modal.step === 0) {
            const ok = Boolean(values.baseLeaseId) || Boolean(modal.leaseFile);
            if (!ok) {
              return { baseLeaseId: "Select a base lease or upload a lease" };
            }
          }

          return {};
        }}
      >
        {(formik) => <CreateAmendmentModalBody modal={modal} formik={formik} />}
      </Formik>
    </ModalShell>
  );
};
