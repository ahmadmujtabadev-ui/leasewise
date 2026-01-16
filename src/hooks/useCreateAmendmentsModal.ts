/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { clearUploadedAmendment } from "@/redux/slices/ammendmentSlice";
import {
  submitAmendmentAsync,
  uploadAmendmentFileAsync,
} from "@/services/ammendment/asyncThunk";
import { AmendmentFormValues } from "@/types/amendments";


export function useCreateAmendmentModal(isOpen: boolean, onClose: () => void, onSuccess?: () => void) {
  const dispatch = useAppDispatch();

  const { leaseList } = useAppSelector((s) => s.lease);
  const { uploadedAmendment, uploadLoading, lastCreatedId } = useAppSelector((s) => s.ammendment);

  const leases: any[] = leaseList?.my_lease ?? [];

  const [step, setStep] = useState(0);
  const [leaseFile, setLeaseFile] = useState<File | null>(null);
  const [supportFile, setSupportFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const amendmentUploadInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      dispatch(getUserLeasesAsync());
      dispatch(getLoggedInUserAsync());
    }
  }, [dispatch, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      setLeaseFile(null);
      setSupportFile(null);
      dispatch(clearUploadedAmendment());
    }
  }, [dispatch, isOpen]);

  const selectedLease = useMemo(() => {
    return leases.find((l) => l.lease_id === (uploadedAmendment?.baseLeaseId ?? ""));
  }, [leases, uploadedAmendment?.baseLeaseId]);

  const handleAmendmentCheckChange = (setFieldValue: any, checked: boolean) => {
    setFieldValue("uploadAmendmentDocument", checked);

    if (!checked) {
      setFieldValue("amendmentUploadFile", null);
      dispatch(clearUploadedAmendment());
      if (amendmentUploadInputRef.current) amendmentUploadInputRef.current.value = "";
    }
  };

  const handleAmendmentFileUpload = async (setFieldValue: any, files: File[]) => {
    const file = files?.[0];
    if (!file) return;
    setFieldValue("amendmentUploadFile", file);
    await dispatch(uploadAmendmentFileAsync({ file }));
  };

  const hydrateFromUploaded = (setFieldValue: any) => {
    if (!uploadedAmendment) return;

    if (uploadedAmendment.baseLeaseId) setFieldValue("baseLeaseId", uploadedAmendment.baseLeaseId);
    if (uploadedAmendment.amendmentReason) setFieldValue("amendmentReason", uploadedAmendment.amendmentReason);
    if (uploadedAmendment.other_reason) setFieldValue("other_reason", uploadedAmendment.other_reason);
    if (uploadedAmendment.effectiveDate) setFieldValue("effectiveDate", uploadedAmendment.effectiveDate);
    if (uploadedAmendment.description) setFieldValue("description", uploadedAmendment.description);
    if (uploadedAmendment.tenantName) setFieldValue("tenantName", uploadedAmendment.tenantName);
    if (uploadedAmendment.tenantEmail) setFieldValue("tenantEmail", uploadedAmendment.tenantEmail);
    if (uploadedAmendment.landlordName) setFieldValue("landlordName", uploadedAmendment.landlordName);
    if (uploadedAmendment.landlordEmail) setFieldValue("landlordEmail", uploadedAmendment.landlordEmail);
    if (uploadedAmendment.jurisdiction) setFieldValue("jurisdiction", uploadedAmendment.jurisdiction);

    if (uploadedAmendment.assignmentIncluded) {
      setFieldValue("assignmentIncluded", true);

      if (uploadedAmendment.assignmentStructure?.effectiveDate) {
        setFieldValue("assignmentStructure.effectiveDate", uploadedAmendment.assignmentStructure.effectiveDate);
      }

      // NOTE: your payload sometimes uses securityDeposit_handling vs securityDepositHandling
      const sdh =
        uploadedAmendment.assignmentStructure?.securityDepositHandling ??
        uploadedAmendment.assignmentStructure?.securityDeposit_handling;

      if (sdh) {
        setFieldValue("assignmentStructure.securityDepositHandling", sdh);
      }
    }
  };

  const handleAssignmentToggle = (setFieldValue: any, checked: boolean) => {
    setFieldValue("assignmentIncluded", checked);

    if (!checked) {
      setFieldValue("assignmentStructure.effectiveDate", "");
      setFieldValue("assignmentStructure.securityDepositHandling", "");
      setFieldValue("assignorName", "");
      setFieldValue("assignorEmail", "");
      setFieldValue("assigneeName", "");
      setFieldValue("assigneeEmail", "");
      setFieldValue("assignmentDescription", "");
    }
  };

  const onBack = () => {
    if (step > 0) setStep(step - 1);
    else onClose();
  };

  const submit = async (values: AmendmentFormValues) => {
    setIsSubmitting(true);
    try {
      const finalReason =
        values.amendment_reason === "Other"
          ? values.other_reason.trim()
          : values.amendment_reason;

      const body: any = {
        base_lease_id: values.baseLeaseId,
        amendment_reason: values.amendment_reason,
        other_reason:finalReason,
        effective_date: values.effectiveDate,
        description: values.description || "",
        tenant_name: values.tenantName,
        tenant_email: values.tenantEmail,
        landlord_name: values.landlordName,
        landlord_email: values.landlordEmail,
        jurisdiction: values.jurisdiction,
      };

      if (lastCreatedId) body.amendment_id = lastCreatedId;

      if (values.assignmentIncluded) {
        body.assignment_included = true;
        body.assignment_effective_date = values.assignmentStructure.effectiveDate;
        body.assignment_security_deposit_handling = values.assignmentStructure.securityDepositHandling;
        body.assignor_name = values.assignorName;
        body.assignor_email = values.assignorEmail;
        body.assignee_name = values.assigneeName;
        body.assignee_email = values.assigneeEmail;
        body.assignment_assignment_description = values.assignmentDescription;
      }

      const result = await dispatch(
        submitAmendmentAsync({
          body,
          lease_file: leaseFile ?? undefined,
          file: supportFile ?? undefined,
        })
      );

      if (submitAmendmentAsync.fulfilled.match(result)) {
        onSuccess?.();
        onClose();
        setStep(0);
        setLeaseFile(null);
        setSupportFile(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    leases,
    selectedLease,

    step,
    setStep,

    leaseFile,
    setLeaseFile,

    supportFile,
    setSupportFile,

    isSubmitting,

    amendmentUploadInputRef,
    uploadLoading,
    uploadedAmendment,

    handleAmendmentCheckChange,
    handleAmendmentFileUpload,
    hydrateFromUploaded,
    handleAssignmentToggle,

    onBack,
    submit,
  };
}
