/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFormikContext } from "formik";
import { AssignmentFormValues, DepositHandlingOption } from "@/types/assignments";
import { LoggedInUser } from "@/services/dashboard/asyncThunk";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { uploadAssignmentFileAsync } from "@/services/assignment/asyncThunk";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

// Import sub-components

import { validateStartStep } from "./startStep/validation";
import { AmendmentDetails } from "./startStep/AmendmentsDetails";
import { AssignmentStructure } from "./startStep/AssignmentStructure";
import { ReviewAssignment } from "./startStep/ReviewAssignment";
import { RoleSelection } from "./startStep/RoleSelection";
import { BaseLease } from "./startStep/BaseLease";
import { PartyDetails } from "./startStep/PartyDetails";
import { ConsentAndAttachments } from "./startStep/ConsentAndAttachments";

interface StartStepProps {
  loggedInUser: LoggedInUser | null;
  onNext?: () => void;
}

const toDateInput = (v?: string | null) => {
  if (!v) return "";
  return v.includes("T") ? v.split("T")[0] : v;
};

const normalizeEmail = (email?: string | null) => {
  if (!email) return "";
  return email === "N/A" ? "" : email;
};

export const StartStep: React.FC<StartStepProps> = ({ loggedInUser, onNext }) => {
  const dispatch = useAppDispatch();
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();

  const [userRole, setUserRole] = useState<"assignor" | "assignee" | "">("");
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const { leaseList: leases } = useAppSelector((s) => s.lease);
  const { current, uploadedAssignment, uploadLoading, lastCreatedId } =
    useAppSelector((s) => s.assignment);

  // ✅ FIX: these refs are ALWAYS (HTMLInputElement | null)
  const assignmentUploadInputRef = useRef<HTMLInputElement | null>(null);
  const leaseUploadInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentsInputRef = useRef<HTMLInputElement | null>(null);

  const userRoleMeta = values.meta.userRole;

  const uploadAssignmentChecked = Boolean(
    (values as any)?.meta?.uploadAssignmentDocument
  );

  const baseLeaseSelected = Boolean(values.baseLease?.leaseId);

  const selectedLeaseFileName = useMemo(() => {
    const f = (values as any)?.baseLease?.uploadFile as File | null | undefined;
    return f?.name || "";
  }, [values]);

  const selectedAssignmentFileName = useMemo(() => {
    const f = (values as any)?.meta?.assignmentUploadFile as File | null | undefined;
    return f?.name || "";
  }, [values]);

  const selectedAttachmentsLabel = useMemo(() => {
    const list = (values as any)?.attachments?.list as string | undefined;
    if (!list) return "";
    const parts = list.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return "";
    if (parts.length === 1) return parts[0];
    return `${parts.length} files selected`;
  }, [values]);

  useEffect(() => {
    dispatch(getUserLeasesAsync());
  }, [dispatch]);

  // Clear assignment upload when unchecked
  useEffect(() => {
    if (uploadAssignmentChecked) return;

    if ((values as any)?.meta?.assignmentUploadFile) {
      setFieldValue("meta.assignmentUploadFile", null);
    }
    if (assignmentUploadInputRef.current) {
      assignmentUploadInputRef.current.value = "";
    }
  }, [uploadAssignmentChecked, setFieldValue, values]);

  // Populate form when assignment file is uploaded
  useEffect(() => {
    if (!uploadedAssignment) return;

    const assignment = current || uploadedAssignment;

    if (lastCreatedId) {
      setFieldValue("meta.assignmentId", lastCreatedId);
    }

    if (assignment?.base_lease_id) {
      setFieldValue("base_lease_id", assignment?.base_lease_id);
    }

    if (assignment?.tenant) {
      const tenant = assignment.tenant;
      setFieldValue("tenant.name", tenant.name || "");
      setFieldValue("tenant.email", normalizeEmail(tenant.email));
      setFieldValue("tenant.addressLine", tenant.address_line || "");
      setFieldValue("tenant.city", tenant.city || "");
      setFieldValue("tenant.state", tenant.state || "");
      setFieldValue("tenant.zipCode", tenant.zip_code ?? "");
    }

    if (assignment?.assignor) {
      const assignor = assignment.assignor;
      setFieldValue("assignor.name", assignor.name || "");
      setFieldValue("assignor.email", normalizeEmail(assignor.email));
      setFieldValue("assignor.addressLine", assignor.address_line || "");
      setFieldValue("assignor.city", assignor.city || "");
      setFieldValue("assignor.state", assignor.state || "");
      setFieldValue("assignor.zipCode", assignor.zip_code ?? "");
      setFieldValue("assignor", assignor.role ?? "");
    }

    if (assignment?.assignee) {
      const assignee = assignment.assignee;
      setFieldValue("assignee.legalName", assignee.name || "");
      setFieldValue("assignee.email", normalizeEmail(assignee.email));
      setFieldValue("assignee.addressLine", assignee.address_line || "");
      setFieldValue("assignee.city", assignee.city || "");
      setFieldValue("assignee.state", assignee.state || "");
      setFieldValue("assignee.zipCode", assignee.zip_code ?? "");
    }

    if (assignment.assignment_structure || assignment.assignmentStructure) {
      const structure =
        assignment.assignment_structure || assignment.assignmentStructure;

      setFieldValue(
        "assignmentStructure.effectiveDate",
        toDateInput(structure.effective_date)
      );

      setFieldValue(
        "assignmentStructure.depositHandling",
        structure.security_deposit_handling as unknown as DepositHandlingOption
      );
    }

    if (assignment.Lease_data) {
      setFieldValue("baseLease.title", assignment.Lease_data.Title || "");
      setFieldValue(
        "baseLease.propertyAddress",
        assignment.Lease_data.property_address || ""
      );
    }

    if (assignment.attachments?.length) {
      setFieldValue("attachments.list", assignment.attachments.join(", "));
    } else if (assignment.file_url) {
      setFieldValue("attachments.list", assignment.file_url);
    }

    setFieldValue("amendmentIncluded", !!assignment.amendment_included);

    if (assignment.amendment_included && assignment.amendment_details) {
      setFieldValue(
        "amendmentDetails.amendmentReason",
        assignment.amendment_details.amendment_reason ?? ""
      );

      setFieldValue(
        "amendmentDetails.otherReason",
        assignment.amendment_details.other_reason ?? ""
      );
      setFieldValue(
        "amendmentDetails.other_reason",
        assignment.amendment_details.other_reason ?? ""
      );

      setFieldValue(
        "amendmentDetails.effectiveDate",
        toDateInput(assignment.amendment_details.effective_date)
      );
      setFieldValue(
        "amendmentDetails.description",
        assignment.amendment_details.description ?? ""
      );
    }

    setFieldValue(
      "landlordConsentRequired",
      assignment.landlord_consent_required ?? false
    );
    setFieldValue(
      "requiresLandlordConsent",
      assignment.landlord_consent_required ?? false
    );
  }, [uploadedAssignment, lastCreatedId, setFieldValue, current]);

  const handleBaseLeaseSelect = (leaseId: string) => {
    setFieldValue("baseLease.leaseId", leaseId);
  };

  const handleAssignmentFileUpload = async (files: File[]) => {
    const file = files?.[0];
    if (!file) return;
    setFieldValue("meta.assignmentUploadFile", file);
    await dispatch(uploadAssignmentFileAsync({ file }));
  };

  const handleLeaseUpload = (files: File[]) => {
    const file = files?.[0] || null;
    setFieldValue("baseLease.uploadFile", file);
  };

  const handleDepositHandling = (opt: DepositHandlingOption) => {
    setFieldValue("assignmentStructure.depositHandling", opt);
  };

  const handleRoleSelection = (role: "assignor" | "assignee") => {
    setUserRole(role);
    setFieldValue("meta.userRole", role);

    if (loggedInUser?.role === "tenant") {
      const userName = loggedInUser.name || "";
      const userEmail = loggedInUser.email || "";

      if (role === "assignor") {
        setFieldValue("assignor.name", userName);
        setFieldValue("assignor.email", userEmail);
      } else {
        setFieldValue("assignee.legalName", userName);
        setFieldValue("assignee.email", userEmail);
      }
    }

    if (loggedInUser?.role === "landlord") {
      const userName = loggedInUser.name || "";
      const userEmail = loggedInUser.email || "";
      setFieldValue("landlord.name", userName);
      setFieldValue("landlord.email", userEmail);
    }
  };

  const handleAttachmentsUpload = (files: File[]) => {
    const names = files.map((f) => f.name);
    const existing = (values as any)?.attachments?.list?.trim?.() || "";
    const merged = [existing, names.join(", ")].filter(Boolean).join(", ");
    setFieldValue("attachments.list", merged);
  };

  const handleAmendmentToggle = (checked: boolean) => {
    setFieldValue("amendmentIncluded", checked);

    if (!checked) {
      setFieldValue("amendmentDetails.amendmentReason", "");
      setFieldValue("amendmentDetails.effectiveDate", "");
      setFieldValue("amendmentDetails.other_reason", "");
      setFieldValue("amendmentDetails.otherReason", "");
      setFieldValue("amendmentDetails.description", "");
    }
  };

  const handleAmendmentReasonChange = (reason: string) => {
    setFieldValue("amendmentDetails.amendmentReason", reason);

    if (reason !== "Other" && reason !== "Miscellaneous") {
      setFieldValue("amendmentDetails.other_reason", "");
      setFieldValue("amendmentDetails.otherReason", "");
    }
  };

  const handleOtherReasonChange = (value: string) => {
    setFieldValue("amendmentDetails.other_reason", value);
    setFieldValue("amendmentDetails.otherReason", value);
  };

  const handleAssignmentCheckChange = (checked: boolean) => {
    setFieldValue("meta.uploadAssignmentDocument", checked);

    if (!checked) {
      setFieldValue("meta.assignmentUploadFile", null);
      if (assignmentUploadInputRef.current) {
        assignmentUploadInputRef.current.value = "";
      }
    }
  };

  const handleNext = () => {
    const errors = validateStartStep(values);
    setValidationErrors(errors);

    if (errors.length === 0) {
      onNext?.();
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-8">
      {validationErrors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-red-800 mb-2">
            Please fix the following errors:
          </h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
            {validationErrors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <ReviewAssignment
        uploadAssignmentChecked={uploadAssignmentChecked}
        uploadLoading={uploadLoading}
        uploadedAssignment={uploadedAssignment}
        selectedAssignmentFileName={selectedAssignmentFileName}
        onCheckChange={handleAssignmentCheckChange}
        onFileUpload={handleAssignmentFileUpload}
        // ✅ FIX: component prop must accept RefObject<HTMLInputElement | null>
        inputRef={assignmentUploadInputRef}
      />

      <RoleSelection
        loggedInUser={loggedInUser}
        userRoleMeta={userRoleMeta}
        onRoleSelect={handleRoleSelection}
      />

      <BaseLease
        leases={leases?.my_lease || []}
        selectedLeaseId={values.baseLease.leaseId || ""}
        baseLeaseSelected={baseLeaseSelected}
        selectedLeaseFileName={selectedLeaseFileName}
        onLeaseSelect={handleBaseLeaseSelect}
        onLeaseUpload={handleLeaseUpload}
        // ✅ FIX: component prop must accept RefObject<HTMLInputElement | null>
        inputRef={leaseUploadInputRef}
      />

      {userRoleMeta === "assignor" && (
        <>
          <PartyDetails
            title="Assignor Details"
            nameField="assignor.name"
            emailField="assignor.email"
            addressField="assignor.addressLine"
            cityField="assignor.city"
            stateField="assignor.state"
            zipField="assignor.zipCode"
            namePlaceholder="Enter assignor name"
            emailPlaceholder="assignor@example.com"
          />

          <PartyDetails
            title="Assignee Details"
            nameField="assignee.legalName"
            emailField="assignee.email"
            addressField="assignee.addressLine"
            cityField="assignee.city"
            stateField="assignee.state"
            zipField="assignee.zipCode"
            namePlaceholder="Enter assignee name"
            emailPlaceholder="assignee@example.com"
            showEmailIcon
          />
        </>
      )}

      {userRoleMeta === "assignee" && (
        <>
          <PartyDetails
            title="Assignee Details"
            nameField="assignee.legalName"
            emailField="assignee.email"
            addressField="assignee.addressLine"
            cityField="assignee.city"
            stateField="assignee.state"
            zipField="assignee.zipCode"
            namePlaceholder="Enter assignee name"
            emailPlaceholder="assignee@example.com"
            showEmailIcon
          />

          <PartyDetails
            title="Assignor Details"
            nameField="assignor.name"
            emailField="assignor.email"
            addressField="assignor.addressLine"
            cityField="assignor.city"
            stateField="assignor.state"
            zipField="assignor.zipCode"
            namePlaceholder="Enter assignor name"
            emailPlaceholder="assignor@example.com"
          />
        </>
      )}

      {loggedInUser && loggedInUser.role === "tenant" && userRoleMeta && (
        <PartyDetails
          title="Landlord Details"
          nameField="landlord.name"
          emailField="landlord.email"
          addressField="landlord.addressLine"
          cityField="landlord.city"
          stateField="landlord.state"
          zipField="landlord.zipCode"
          namePlaceholder="Landlord name"
          emailPlaceholder="landlord@example.com"
        />
      )}

      {loggedInUser && loggedInUser.role === "landlord" && userRoleMeta && (
        <PartyDetails
          title="Tenant Details"
          nameField="tenant.name"
          emailField="tenant.email"
          addressField="tenant.addressLine"
          cityField="tenant.city"
          stateField="tenant.state"
          zipField="tenant.zipCode"
          namePlaceholder="Tenant name"
          emailPlaceholder="tenant@example.com"
        />
      )}

      {userRoleMeta && (
        <>
          <AssignmentStructure
            effectiveDate={values.assignmentStructure.effectiveDate}
            depositHandling={values.assignmentStructure.depositHandling}
            onDepositHandlingChange={handleDepositHandling}
          />

          <AmendmentDetails
            amendmentIncluded={values.amendmentIncluded}
            amendmentReason={(values as any)?.amendmentDetails?.amendmentReason || ""}
            otherReason={
              (values as any)?.amendmentDetails?.other_reason ??
              (values as any)?.amendmentDetails?.otherReason ??
              ""
            }
            effectiveDate={(values as any)?.amendmentDetails?.effectiveDate || ""}
            description={(values as any)?.amendmentDetails?.description || ""}
            onAmendmentToggle={handleAmendmentToggle}
            onReasonChange={handleAmendmentReasonChange}
            onOtherReasonChange={handleOtherReasonChange}
          />

          <ConsentAndAttachments
            requiresLandlordConsent={values.requiresLandlordConsent}
            landlordConsentRequired={values.landlordConsentRequired}
            selectedAttachmentsLabel={selectedAttachmentsLabel}
            onAttachmentsUpload={handleAttachmentsUpload}
            inputRef={attachmentsInputRef}
          />
        </>
      )}

      <div className="flex justify-between pt-2">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-4 h-10 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
        >
          Cancel
        </button>

        {/* <button
          type="button"
          onClick={handleNext}
          className="px-6 h-10 rounded-md bg-blue-600 text-white text-[14px] font-medium hover:bg-blue-700"
        >
          Next Step
        </button> */}
      </div>
    </div>
  );
};