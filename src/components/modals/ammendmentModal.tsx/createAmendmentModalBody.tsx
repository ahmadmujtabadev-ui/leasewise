/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback, useEffect, useMemo } from "react";
import { BodyProps } from "./createAmendment";
import { Step0BaseLease } from "@/components/dashboard/amendments/steps/Step0BaseLease";
import { Step1Details } from "@/components/dashboard/amendments/steps/Step01Details";
import { Step2SupportingDocs } from "@/components/dashboard/amendments/steps/Step03SupportingDocs";
import { FooterNav } from "@/components/dashboard/amendments/components/ModalFooterNav";

export const CreateAmendmentModalBody: React.FC<BodyProps> = ({ modal, formik }) => {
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

    const handleNextStrict = useCallback(async () => {
        if (modal.step === 0) {
            await formik.setTouched({ baseLeaseId: true } as any, true);
            // const errors = await validateForm();
            const ok = Boolean(values.baseLeaseId) || Boolean(modal.leaseFile);
            if (!ok) return;
            handleSubmit();
            return;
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
            handleSubmit();
            return;
        }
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
                    onFileUpload={(files) => modal.handleAmendmentFileUpload(setFieldValue, files)}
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