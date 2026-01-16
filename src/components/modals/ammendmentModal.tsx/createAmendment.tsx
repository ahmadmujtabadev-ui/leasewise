/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useCallback } from "react";
import { Formik, FormikHelpers, FormikProps } from "formik";
import {
  AmendmentFormValues,
  CreateAmendmentModalProps,
  getSchemaForStep,
  yupToFormikErrors,
} from "../../../types/amendments";
import { useCreateAmendmentModal } from "@/hooks/useCreateAmendmentsModal";
import { ModalShell } from "../../dashboard/amendments/components/ModelShell";
import { createAmendmentInitialValues } from "../../../constants/initialValues";
import { Step0BaseLease } from "../../dashboard/amendments/steps/Step0BaseLease";
import { Step1Details } from "../../dashboard/amendments/steps/Step01Details";
import { Step2SupportingDocs } from "../../dashboard/amendments/steps/Step03SupportingDocs";
import { FooterNav } from "../../dashboard/amendments/components/ModalFooterNav";

type BodyProps = {
  modal: ReturnType<typeof useCreateAmendmentModal>;
  formik: FormikProps<AmendmentFormValues>;
};

const CreateAmendmentModalBody: React.FC<BodyProps> = ({ modal, formik }) => {
  const { values, handleSubmit, isValid, setFieldValue, validateForm } = formik;

  useEffect(() => {
    modal.hydrateFromUploaded(setFieldValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal.uploadedAmendment]);

  const pickStepErrors = (errors: any, keys: string[]) => {
    const out: Record<string, any> = {};
    keys.forEach((k) => {
      if (errors?.[k]) out[k] = errors[k];
    });
    return out;
  };

  const logStepBlock = (label: string, fields: string[], errors: any, values: any) => {
    // eslint-disable-next-line no-console
    console.group(`[Amendment] BLOCKED: ${label}`);
    // eslint-disable-next-line no-console
    console.log("Step fields:", fields);
    // eslint-disable-next-line no-console
    console.log("Values snapshot:", fields.reduce((a: any, k) => ((a[k] = values?.[k]), a), {}));
    // eslint-disable-next-line no-console
    console.log("Errors for step fields:", pickStepErrors(errors, fields));
    // eslint-disable-next-line no-console
    console.groupEnd();
  };


  const isOther = values.amendment_reason === "Other";
  const otherOk = !isOther || !!values.other_reason?.trim();

  // Button gating (UI only)
  const canProceed = useMemo(() => {
    if (modal.step === 0) return !!values.baseLeaseId || !!modal.leaseFile;
    if (modal.step === 1) return isValid && otherOk;
    return isValid;
  }, [modal.step, values.baseLeaseId, modal.leaseFile, isValid, otherOk]);

  /**
   * STRICT next:
   * - touch required fields for current step (so errors show)
   * - validateForm
   * - block if errors in current step fields
   * - submit (onSubmit will advance step)
   */
  const handleNextStrict = useCallback(async () => {
    // STEP 0 touched
    if (modal.step === 0) {
      await formik.setTouched({ baseLeaseId: true } as any, true);
    }

    // STEP 1 touched (include assignment fields only if checkbox enabled)
    if (modal.step === 1) {
      const step1Fields = [
        "amendment_reason",
        "other_reason",
        "effectiveDate",
        "landlordName",
        "landlordEmail",
        "tenantName",
        "tenantEmail",
        "jurisdiction",
        ...(values.assignmentIncluded
          ? [
            "assignmentEffectiveDate",
            "securityDepositHandling",
            "assignorName",
            "assignorEmail",
            "assigneeName",
            "assigneeEmail",
          ]
          : []),
      ];

      // touch them so errors appear
      const touch: any = {};
      step1Fields.forEach((k) => (touch[k] = true));
      touch.assignmentIncluded = true;
      await formik.setTouched(touch, true);

      const errors = await validateForm();

      // Manual "Other" safeguard
      if (values.amendment_reason === "Other" && !values.other_reason?.trim()) {
        logStepBlock("Other reason missing", step1Fields, errors, values);
        return;
      }

      const stepErrors = pickStepErrors(errors, step1Fields);
      const hasStep1Error = Object.keys(stepErrors).length > 0;

      if (hasStep1Error) {
        logStepBlock("Step 1 has validation errors", step1Fields, errors, values);
        return;
      }

      handleSubmit();
      return;
    }


    // STEP 2 touched (optional step)
    if (modal.step === 2) {
      await formik.setTouched({} as any, true);
    }

    // Validate current form with validate() from Formik props
    const errors = await validateForm();

    // Manual rule not in schema: Step 0 needs baseLeaseId OR leaseFile
    if (modal.step === 0) {
      const ok = Boolean(values.baseLeaseId) || Boolean(modal.leaseFile);
      if (!ok) return;
      handleSubmit();
      return;
    }

    if (modal.step === 1) {
      // Manual safety for "Other"
      if (values.amendment_reason === "Other" && !values.other_reason?.trim()) return;

      const step1Fields = [
        "amendment_reason",
        "other_reason",
        "effectiveDate",
        "landlordName",
        "landlordEmail",
        "tenantName",
        "tenantEmail",
        "jurisdiction",
        ...(values.assignmentIncluded
          ? [
            "assignmentEffectiveDate",
            "securityDepositHandling",
            "assignorName",
            "assignorEmail",
            "assigneeName",
            "assigneeEmail",
          ]
          : []),
      ];

      const hasStep1Error = step1Fields.some((k) => (errors as any)?.[k]);
      if (hasStep1Error) return;

      handleSubmit();
      return;
    }

    // Step 2
    handleSubmit();
  }, [modal.step, modal.leaseFile, values, validateForm, handleSubmit, formik]);

  return (
    <>
      {modal.step === 0 && (
        <Step0BaseLease
          leases={modal.leases}
          selectedLease={modal.leases.find(
            (l: any) => l.lease_id === values.baseLeaseId
          )}
          baseLeaseId={values.baseLeaseId}
          leaseFile={modal.leaseFile}
          onSelectLease={(id) => {
            setFieldValue("baseLeaseId", id);
            if (id && modal.leaseFile) modal.setLeaseFile(null);
          }}
          onUploadLease={(file) => {
            modal.setLeaseFile(file);
            if (file) setFieldValue("baseLeaseId", "");
          }}
          onRemoveLease={() => modal.setLeaseFile(null)}
          uploadAmendmentChecked={!!values.uploadAmendmentDocument}
          uploadLoading={modal.uploadLoading}
          uploadedAmendment={modal.uploadedAmendment}
          selectedAmendmentFileName={values.amendmentUploadFile?.name || ""}
          onCheckChange={(checked) =>
            modal.handleAmendmentCheckChange(setFieldValue, checked)
          }
          onFileUpload={(files) =>
            modal.handleAmendmentFileUpload(setFieldValue, files)
          }
          inputRef={modal.amendmentUploadInputRef as React.RefObject<HTMLInputElement>}
        />
      )}

      {modal.step === 1 && (
        <Step1Details
          isOther={isOther}
          otherValue={values.other_reason}
          onReasonChange={(v) => {
            setFieldValue("amendment_reason", v);
            if (v !== "Other") setFieldValue("other_reason", "");
          }}
          onOtherChange={(v) => setFieldValue("other_reason", v)}
          assignmentIncluded={values.assignmentIncluded}
          onAssignmentToggle={(checked) =>
            modal.handleAssignmentToggle(setFieldValue, checked)
          }
        />
      )}

      {modal.step === 2 && (
        <Step2SupportingDocs
          supportFile={modal.supportFile}
          onUpload={(file) => modal.setSupportFile(file)}
          onRemove={() => modal.setSupportFile(null)}
        />
      )}

      <FooterNav
        step={modal.step}
        isSubmitting={modal.isSubmitting}
        canProceed={canProceed}
        onBack={modal.onBack}
        onNext={handleNextStrict}
      />
    </>
  );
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
    // Step navigation only (submission handled at step 2)
    if (modal.step === 0) {
      if (!values.baseLeaseId && !modal.leaseFile) return;
      modal.setStep(1);
      return;
    }

    if (modal.step === 1) {
      // Strict safety: "Other" requires other_reason
      if (values.amendment_reason === "Other" && !values.other_reason?.trim()) return;
      modal.setStep(2);
      return;
    }

    // Final submit
    await modal.submit(values);
    onSubmit(values);
    helpers.setSubmitting(false);
  };

  return (
    <ModalShell title="Create New Amendment" onClose={onClose}>
      <p className="text-sm text-gray-600 mb-6">
        Start a new lease amendment by selecting the base lease and providing
        amendment details.
      </p>

      <Formik<AmendmentFormValues>
        initialValues={createAmendmentInitialValues}
        onSubmit={handleFormikSubmit}
        validateOnMount
        validateOnBlur={true}
        validateOnChange={false}
        validate={async (values) => {
          // 1) Validate with schema for current step
          const schema = getSchemaForStep(modal.step);

          try {
            await schema.validate(values, { abortEarly: false });
          } catch (err: any) {
            return yupToFormikErrors(err);
          }

          // 2) Custom Step-0 rule (leaseFile is outside Formik)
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
