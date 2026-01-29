/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useCallback, useState } from "react";
import { Formik, FormikHelpers, FormikProps } from "formik";
import Toast from "@/components/Toast";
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

import { Step0BaseLease } from "../../dashboard/amendments/steps/Step0BaseLease";
import { Step1Details } from "../../dashboard/amendments/steps/Step01Details";
import { Step2SupportingDocs } from "../../dashboard/amendments/steps/Step03SupportingDocs";
import { FooterNav } from "../../dashboard/amendments/components/ModalFooterNav";

type LoaderStatus = "idle" | "loading" | "success" | "error";

type OverlayApi = {
  open: boolean;
  status: LoaderStatus;
  title: string;
  msg?: string;
  openOverlay: (title: string, msg?: string) => void;
  succeedOverlay: () => void;
  failOverlay: (msg?: string) => void;
  closeOverlay: () => void;
};

type BodyProps = {
  modal: ReturnType<typeof useCreateAmendmentModal>;
  formik: FormikProps<AmendmentFormValues>;
  overlay: OverlayApi;
};

const getErrMsg = (err: any) =>
  err?.response?.data?.message ||
  err?.data?.message ||
  err?.message ||
  "Request failed. Please try again.";

const CreateAmendmentModalBody: React.FC<BodyProps> = ({ modal, formik, overlay }) => {
  const { values, handleSubmit, isValid, setFieldValue, validateForm } = formik;

  useEffect(() => {
    modal.hydrateFromUploaded(setFieldValue);
  }, [modal.uploadedAmendment]);

  const pickStepErrors = (errors: any, keys: string[]) => {
    const out: Record<string, any> = {};
    keys.forEach((k) => {
      if (errors?.[k]) out[k] = errors[k];
    });
    return out;
  };

  const logStepBlock = (label: string, fields: string[], errors: any, values: any) => {
    console.group(`[Amendment] BLOCKED: ${label}`);
    console.log("Step fields:", fields);
    console.log(
      "Values snapshot:",
      fields.reduce((a: any, k) => ((a[k] = values?.[k]), a), {})
    );
    console.log("Errors for step fields:", pickStepErrors(errors, fields));
    console.groupEnd();
  };

  const isOther = values.amendment_reason === "Other";
  const otherOk = !isOther || !!values.other_reason?.trim();
  const canProceed = useMemo(() => {
    if (modal.step === 0) return !!values.baseLeaseId || !!modal.leaseFile;
    if (modal.step === 1) return isValid && otherOk;
    return isValid;
  }, [modal.step, values.baseLeaseId, modal.leaseFile, isValid, otherOk]);

  const handleAmendmentFileUploadWithLoader = useCallback(
    async (files: File[]) => {
      const file = files?.[0];
      if (!file) return;

      try {
        overlay.openOverlay("Uploading Amendment…", `Uploading: ${file.name}`);
        await modal.handleAmendmentFileUpload(setFieldValue, files);
        overlay.succeedOverlay();
      } catch (err: any) {
        const msg = getErrMsg(err);
        overlay.failOverlay(msg);
        Toast.fire({ icon: "error", title: "Upload Failed", text: msg });
      }
    },
    [modal, setFieldValue, overlay]
  );

  const handleNextStrict = useCallback(async () => {
    if (modal.step === 0) {
      await formik.setTouched({ baseLeaseId: true } as any, true);
    }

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

      const touch: any = {};
      step1Fields.forEach((k) => (touch[k] = true));
      touch.assignmentIncluded = true;
      await formik.setTouched(touch, true);

      const errors = await validateForm();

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

    if (modal.step === 2) {
      await formik.setTouched({} as any, true);
    }

    const errors = await validateForm();

    if (modal.step === 0) {
      const ok = Boolean(values.baseLeaseId) || Boolean(modal.leaseFile);
      if (!ok) return;
      handleSubmit();
      return;
    }

    if (modal.step === 1) {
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

    handleSubmit();
  }, [modal.step, modal.leaseFile, values, validateForm, handleSubmit, formik]);

  return (
    <>
      {modal.step === 0 && (
        <Step0BaseLease
          leases={modal.leases}
          selectedLease={modal.leases.find((l: any) => l.lease_id === values.baseLeaseId)}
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
          onCheckChange={(checked) => modal.handleAmendmentCheckChange(setFieldValue, checked)}
          onFileUpload={(files) => handleAmendmentFileUploadWithLoader(files)}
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
          onAssignmentToggle={(checked) => modal.handleAssignmentToggle(setFieldValue, checked)}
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

  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState<string>("Processing");
  const [overlayMsg, setOverlayMsg] = useState<string | undefined>(undefined);

  const openOverlay = (title: string, msg?: string) => {
    setOverlayTitle(title);
    setOverlayMsg(msg);
    setOverlayStatus("loading");
    setOverlayOpen(true);
  };

  const closeOverlay = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMsg(undefined);
  };

  const succeedOverlay = () => {
    setOverlayMsg(undefined);
    setOverlayStatus("success");
  };

  const failOverlay = (msg?: string) => {
    setOverlayMsg(msg || "Request failed");
    setOverlayStatus("error");
  };

  const overlayApi: OverlayApi = {
    open: overlayOpen,
    status: overlayStatus,
    title: overlayTitle,
    msg: overlayMsg,
    openOverlay,
    succeedOverlay,
    failOverlay,
    closeOverlay,
  };

  if (!isOpen) return null;

  const handleFormikSubmit = async (
    values: AmendmentFormValues,
    helpers: FormikHelpers<AmendmentFormValues>
  ) => {
    try {
      if (modal.step === 0) {
        if (!values.baseLeaseId && !modal.leaseFile) return;
        modal.setStep(1);
        return;
      }

      if (modal.step === 1) {
        if (values.amendment_reason === "Other" && !values.other_reason?.trim()) return;
        modal.setStep(2);
        return;
      }

      openOverlay("Creating Amendment…", "submitting amendment");
      await modal.submit(values);

      succeedOverlay();

      onSubmit(values);

      helpers.setSubmitting(false);
    } catch (err: any) {
      const msg = getErrMsg(err);
      failOverlay(msg);

      Toast.fire({
        icon: "error",
        title: "Submit Failed",
        text: msg,
      });

      helpers.setSubmitting(false);
    }
  };

  return (
    <ModalShell title="Create New Amendment" onClose={onClose}>
      <LeaseProcessingOverlay
        open={overlayApi.open}
        status={overlayApi.status}
        title={overlayApi.title}
        overrideMessage={overlayApi.msg}
        onAutoClose={overlayApi.closeOverlay}
      />

      <p className="text-sm text-gray-600 mb-6">
        Start a new lease amendment by selecting the base lease and providing amendment details.
      </p>

      <Formik<AmendmentFormValues>
        initialValues={createAmendmentInitialValues}
        onSubmit={handleFormikSubmit}
        validateOnMount
        validateOnBlur={true}
        validateOnChange={false}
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
        {(formik) => (
          <CreateAmendmentModalBody modal={modal} formik={formik} overlay={overlayApi} />
        )}
      </Formik>
    </ModalShell>
  );
};
