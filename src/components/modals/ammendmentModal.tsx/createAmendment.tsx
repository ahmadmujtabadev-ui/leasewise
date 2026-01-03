/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo } from "react";
import { Formik, FormikHelpers, FormikProps } from "formik";
import { AmendmentFormValues, CreateAmendmentModalProps } from "../../../types/amendments";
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
  const { values, handleSubmit, isValid, setFieldValue } = formik;

  useEffect(() => {
    modal.hydrateFromUploaded(setFieldValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal.uploadedAmendment]);

  const isOther = values.amendmentReason === "Other";
  const otherOk = !isOther || !!values.other_reason?.trim();

  const canProceed = useMemo(() => {
    if (modal.step === 0) return !!values.baseLeaseId || !!modal.leaseFile;
    if (modal.step === 1) return isValid && otherOk;
    return isValid;
  }, [modal.step, values.baseLeaseId, modal.leaseFile, isValid, otherOk]);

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
          onFileUpload={(files) => modal.handleAmendmentFileUpload(setFieldValue, files)}
          inputRef={modal.amendmentUploadInputRef as React.RefObject<HTMLInputElement>}
        />
      )}

      {modal.step === 1 && (
        <Step1Details
          isOther={isOther}
          otherValue={values.other_reason}
          onReasonChange={(v) => {
            setFieldValue("amendmentReason", v);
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
        onNext={() => handleSubmit()}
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
    // step navigation
    if (modal.step === 0) {
      if (!values.baseLeaseId && !modal.leaseFile) return;
      modal.setStep(1);
      return;
    }

    if (modal.step === 1) {
      if (values.amendmentReason === "Other" && !values.other_reason.trim()) return;
      modal.setStep(2);
      return;
    }

    // final submit
    await modal.submit(values);
    onSubmit(values);
    helpers.setSubmitting(false);
  };

  return (
    <ModalShell title="Create New Amendment" onClose={onClose}>
      <p className="text-sm text-gray-600 mb-6">
        Start a new lease amendment by selecting the base lease and providing amendment details.
      </p>

      <Formik<AmendmentFormValues>
        initialValues={createAmendmentInitialValues}
        onSubmit={handleFormikSubmit}
      >
        {(formik) => <CreateAmendmentModalBody modal={modal} formik={formik} />}
      </Formik>
    </ModalShell>
  );
};


// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useEffect, useMemo } from "react";
// import { Formik } from "formik";
// import { AmendmentFormValues, CreateAmendmentModalProps } from "../../types";
// import { useCreateAmendmentModal } from "@/hooks/useCreateAmendmentsModal";
// import { ModalShell } from "../components/ModelShell";
// import { createAmendmentInitialValues } from "../../constants/initialValues";
// import { Step0BaseLease } from "../components/steps/Step0BaseLease";
// import { Step1Details } from "../components/steps/Step01Details";
// import { Step2SupportingDocs } from "../components/steps/Step03SupportingDocs";
// import { FooterNav } from "../components/ModalFooterNav";

// export const CreateAmendmentModal: React.FC<CreateAmendmentModalProps> = ({
//     isOpen,
//     onClose,
//     onSubmit,
//     onSuccess,
// }) => {
//     const modal = useCreateAmendmentModal(isOpen, onClose, onSuccess);

//     if (!isOpen) return null;

//     return (
//         <ModalShell title="Create New Amendment" onClose={onClose}>
//             <p className="text-sm text-gray-600 mb-6">
//                 Start a new lease amendment by selecting the base lease and providing amendment details.
//             </p>

//             <Formik<AmendmentFormValues>
//                 initialValues={createAmendmentInitialValues}
//                 onSubmit={async (values, helpers) => {
//                     // step navigation
//                     if (modal.step === 0) {
//                         if (!values.baseLeaseId && !modal.leaseFile) return;
//                         modal.setStep(1);
//                         return;
//                     }

//                     if (modal.step === 1) {
//                         if (values.amendmentReason === "Other" && !values.other_reason.trim()) return;
//                         modal.setStep(2);
//                         return;
//                     }

//                     // final submit
//                     await modal.submit(values);
//                     onSubmit(values);
//                     helpers.setSubmitting(false);
//                 }}
//             >
//                 {({ values, handleSubmit, isValid, setFieldValue }) => {
//                     useEffect(() => {
//                         modal.hydrateFromUploaded(setFieldValue);
//                         // eslint-disable-next-line react-hooks/exhaustive-deps
//                     }, [modal.uploadedAmendment]);

//                     const isOther = values.amendmentReason === "Other";
//                     const otherOk = !isOther || !!values.other_reason.trim();

//                     const canProceed = useMemo(() => {
//                         if (modal.step === 0) return !!values.baseLeaseId || !!modal.leaseFile;
//                         if (modal.step === 1) return isValid && otherOk;
//                         return isValid;
//                     }, [modal.step, values.baseLeaseId, modal.leaseFile, isValid, otherOk]);

//                     return (
//                         <>
//                             {modal.step === 0 && (
//                                 <Step0BaseLease
//                                     leases={modal.leases}
//                                     selectedLease={modal.leases.find((l: any) => l.lease_id === values.baseLeaseId)}
//                                     baseLeaseId={values.baseLeaseId}
//                                     leaseFile={modal.leaseFile}
//                                     onSelectLease={(id) => {
//                                         setFieldValue("baseLeaseId", id);
//                                         if (id && modal.leaseFile) modal.setLeaseFile(null);
//                                     }}
//                                     onUploadLease={(file) => {
//                                         modal.setLeaseFile(file);
//                                         if (file) setFieldValue("baseLeaseId", "");
//                                     }}
//                                     onRemoveLease={() => modal.setLeaseFile(null)}
//                                     uploadAmendmentChecked={!!values.uploadAmendmentDocument}
//                                     uploadLoading={modal.uploadLoading}
//                                     uploadedAmendment={modal.uploadedAmendment}
//                                     selectedAmendmentFileName={values.amendmentUploadFile?.name || ""}
//                                     onCheckChange={(checked) => modal.handleAmendmentCheckChange(setFieldValue, checked)}
//                                     onFileUpload={(files) => modal.handleAmendmentFileUpload(setFieldValue, files)}
//                                     inputRef={modal.amendmentUploadInputRef as React.RefObject<HTMLInputElement>}
//                                 />
//                             )}

//                             {modal.step === 1 && (
//                                 <Step1Details
//                                     isOther={isOther}
//                                     otherValue={values.other_reason}
//                                     onReasonChange={(v) => {
//                                         setFieldValue("amendmentReason", v);
//                                         if (v !== "Other") setFieldValue("other_reason", "");
//                                     }}
//                                     onOtherChange={(v) => setFieldValue("other_reason", v)}
//                                     assignmentIncluded={values.assignmentIncluded}
//                                     onAssignmentToggle={(checked) => modal.handleAssignmentToggle(setFieldValue, checked)}
//                                 />
//                             )}

//                             {modal.step === 2 && (
//                                 <Step2SupportingDocs
//                                     supportFile={modal.supportFile}
//                                     onUpload={(file) => modal.setSupportFile(file)}
//                                     onRemove={() => modal.setSupportFile(null)}
//                                 />
//                             )}

//                             <FooterNav
//                                 step={modal.step}
//                                 isSubmitting={modal.isSubmitting}
//                                 canProceed={canProceed}
//                                 onBack={modal.onBack}
//                                 onNext={() => handleSubmit()}
//                             />
//                         </>
//                     );
//                 }}
//             </Formik>
//         </ModalShell>
//     );
// };
