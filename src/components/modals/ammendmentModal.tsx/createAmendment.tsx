/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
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
      if (values.amendment_reason === "Other" && !values.other_reason?.trim())
        return;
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
      <LeaseProcessingOverlay
        open={modal.overlay.open}
        status={modal.overlay.status}
        title={modal.overlay.title}
        overrideMessage={modal.overlay.msg}
        onAutoClose={modal.overlay.closeOverlay}
      />

      <p className="text-sm text-gray-600 mb-6">
        Start a new lease amendment by selecting the base lease and providing
        amendment details.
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