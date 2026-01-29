/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFormikContext } from "formik";
import { AssignmentFormValues, DepositHandlingOption } from "@/types/assignments";
import { LoggedInUser } from "@/services/dashboard/asyncThunk";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { uploadAssignmentFileAsync } from "@/services/assignment/asyncThunk";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { AmendmentDetails } from "./startStep/AmendmentsDetails";
import { AssignmentStructure } from "./startStep/AssignmentStructure";
import { ReviewAssignment } from "./startStep/ReviewAssignment";
import { RoleSelection } from "./startStep/RoleSelection";
import { BaseLease } from "./startStep/BaseLease";
import { PartyDetails } from "./startStep/PartyDetails";
import { ConsentAndAttachments } from "./startStep/ConsentAndAttachments";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import Toast from "@/components/Toast";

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

const DEPOSIT_HANDLING_REVERSE_MAP: Record<string, DepositHandlingOption> = {
  "Transfer existing deposit": "transfer",
  "Top-up required": "topup",
  "Return to assignor": "return",
};

export const StartStep: React.FC<StartStepProps> = ({ loggedInUser }) => {

  const [uploadOverlayOpen, setUploadOverlayOpen] = useState(false);
  const [uploadOverlayStatus, setUploadOverlayStatus] = useState<any>("idle");
  const [uploadOverlayTitle, setUploadOverlayTitle] = useState("Uploading Assignment…");
  const [uploadOverlayMsg, setUploadOverlayMsg] = useState<string | undefined>(undefined);
  const dispatch = useAppDispatch();
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const [userRole, setUserRole] = useState<"assignor" | "assignee" | "">("");
  console.log(userRole)

  const { leaseList: leases } = useAppSelector((s) => s.lease);
  const { current, uploadedAssignment, uploadLoading, lastCreatedId } =
    useAppSelector((s) => s.assignment);
  const assignmentUploadInputRef = useRef<HTMLInputElement | null>(null);
  const leaseUploadInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentsInputRef = useRef<HTMLInputElement | null>(null);
  const userRoleMeta = values.meta.userRole;

  const openUploadOverlay = (title: string, msg?: string) => {
    setUploadOverlayTitle(title);
    setUploadOverlayMsg(msg);
    setUploadOverlayStatus("loading");
    setUploadOverlayOpen(true);
  };

  const succeedUploadOverlay = () => {
    setUploadOverlayMsg(undefined);
    setUploadOverlayStatus("success");
  };

  const failUploadOverlay = (msg?: string) => {
    setUploadOverlayMsg(msg || "Upload failed");
    setUploadOverlayStatus("error");
  };

  const closeUploadOverlay = () => {
    setUploadOverlayOpen(false);
    setUploadOverlayStatus("idle");
    setUploadOverlayMsg(undefined);
  };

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

  useEffect(() => {
    if (uploadAssignmentChecked) return;

    if ((values as any)?.meta?.assignmentUploadFile) {
      setFieldValue("meta.assignmentUploadFile", null);
    }
    if (assignmentUploadInputRef.current) {
      assignmentUploadInputRef.current.value = "";
    }
  }, [uploadAssignmentChecked, setFieldValue, values]);

  useEffect(() => {
    const a: any = current || uploadedAssignment;
    if (!a) return;

    // ✅ set role so UI sections appear
    const role =
      a?.meta?.userRole ||
      (typeof a?.assignor === "boolean" ? (a.assignor ? "assignor" : "assignee") : "");

    if (role) {
      setUserRole(role);
      setFieldValue("meta.userRole", role);
    }

    // ✅ assignment id (optional)
    if (lastCreatedId) setFieldValue("meta.assignmentId", lastCreatedId);
    else if (a?.assignmentId) setFieldValue("meta.assignmentId", a.assignmentId);

    // ✅ base lease (support both shapes)
    const baseLeaseId = a?.baseLease?.leaseId ?? a?.base_lease_id ?? "";
    if (baseLeaseId) {
      setFieldValue("baseLease.leaseId", baseLeaseId);
      setFieldValue("base_lease_id", baseLeaseId); // keep only if your backend needs it
    }

    const mapParty = (prefix: string, src: any) => {
      if (!src || typeof src !== "object") return;
      setFieldValue(`${prefix}.name`, src.name ?? "");
      setFieldValue(`${prefix}.email`, normalizeEmail(src.email));
      setFieldValue(`${prefix}.addressLine`, src.address_line ?? src.addressLine ?? "");
      setFieldValue(`${prefix}.city`, src.city ?? "");
      setFieldValue(`${prefix}.state`, src.state ?? "");
      setFieldValue(`${prefix}.zipCode`, src.zip_code ?? src.zipCode ?? "");
    };

    // ✅ parties (support *_details and direct objects)
    mapParty("tenant", a?.tenant_details ?? a?.tenant);

    // 🚫 IMPORTANT: do NOT setFieldValue("assignor", ...)
    mapParty("assignor", a?.assignor_details ?? a?.assignor);

    // assignee has "legalName" in form; API might send name
    const assigneeSrc = a?.assignee_details ?? a?.assignee;
    if (assigneeSrc && typeof assigneeSrc === "object") {
      setFieldValue("assignee.legalName", assigneeSrc.legalName ?? assigneeSrc.name ?? "");
      setFieldValue("assignee.email", normalizeEmail(assigneeSrc.email));
      setFieldValue("assignee.addressLine", assigneeSrc.address_line ?? assigneeSrc.addressLine ?? "");
      setFieldValue("assignee.city", assigneeSrc.city ?? "");
      setFieldValue("assignee.state", assigneeSrc.state ?? "");
      setFieldValue("assignee.zipCode", assigneeSrc.zip_code ?? assigneeSrc.zipCode ?? "");
    }

    // ✅ landlord mapping FIX (write to landlord.*, not assignee.*)
    mapParty("landlord", a?.landlord_details ?? a?.landlord);

    // ✅ assignment structure (support both shapes + normalize depositHandling)
    const structure = a?.assignmentStructure ?? a?.assignment_structure ?? a?.assignment_structure_data ?? null;
    console.log("structure", structure)
    if (structure) {
      const rawEffectiveDate = structure.effectiveDate ?? structure.effective_date ?? "";
      const rawDepositHandling = structure.depositHandling ?? structure.security_deposit_handling ?? "";

      setFieldValue("assignmentStructure.effectiveDate", toDateInput(rawEffectiveDate));

      const normalizedDepositHandling =
        DEPOSIT_HANDLING_REVERSE_MAP[String(rawDepositHandling)] ||
        (["transfer", "topup", "return"].includes(String(rawDepositHandling))
          ? (rawDepositHandling as DepositHandlingOption)
          : "");

      setFieldValue("assignmentStructure.depositHandling", normalizedDepositHandling);
    }

    // ✅ attachments (support list object, array, or file_url)
    const att = a?.attachments;
    if (Array.isArray(att) && att.length) {
      setFieldValue("attachments.list", att.join(", "));
    } else if (att && typeof att === "object" && typeof att.list === "string") {
      setFieldValue("attachments.list", att.list);
    } else if (a?.file_url) {
      setFieldValue("attachments.list", a.file_url);
    }

    // ✅ amendment (support both shapes/keys)
    const amendmentIncluded = Boolean(a?.amendmentIncluded ?? a?.amendment_included);
    setFieldValue("amendmentIncluded", amendmentIncluded);

    const amend = a?.amendmentDetails ?? a?.amendment_details;
    if (amendmentIncluded && amend) {
      setFieldValue(
        "amendmentDetails.amendmentReason",
        amend.amendmentReason ?? amend.amendment_reason ?? ""
      );

      setFieldValue(
        "amendmentDetails.otherReason",
        amend.otherReason ?? amend.other_reason ?? ""
      );

      setFieldValue(
        "amendmentDetails.effectiveDate",
        toDateInput(amend.effectiveDate ?? amend.effective_date ?? "")
      );

      setFieldValue("amendmentDetails.description", amend.description ?? "");
    }

    // ✅ consent (support both keys)
    const consent = Boolean(
      a?.landlordConsentRequired ?? a?.requiresLandlordConsent ?? a?.landlord_consent_required
    );
    setFieldValue("landlordConsentRequired", consent);
    setFieldValue("requiresLandlordConsent", consent);
  }, [current, uploadedAssignment, lastCreatedId, setFieldValue]);

  const handleBaseLeaseSelect = (leaseId: string) => {
    setFieldValue("baseLease.leaseId", leaseId);
  };

  const handleAssignmentFileUpload = async (files: File[]) => {
    const file = files?.[0];
    if (!file) return;

    try {
      if (uploadOverlayOpen && uploadOverlayStatus === "loading") return;

      setFieldValue("meta.assignmentUploadFile", file);

      openUploadOverlay("Uploading Assignment…", `Uploading: ${file.name}`);

      await dispatch(uploadAssignmentFileAsync({ file }) as any).unwrap();

      succeedUploadOverlay();

      setTimeout(() => {
        closeUploadOverlay();
      }, 900);
    } catch (err: any) {
      console.error("Upload assignment file failed:", err);

      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not upload assignment file. Please try again.";

      failUploadOverlay(msg);

      Toast.fire({
        icon: "error",
        title: "Upload Failed",
        text: msg,
      });
    }
  };

  const handleLeaseUpload = (files: File[]) => {
    const file = files?.[0] || null;
    setFieldValue("baseLease.uploadFile", file);
  };

  const handleDepositHandling = (opt: DepositHandlingOption | "") => {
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

  return (
    <div className="space-y-8">

      <RoleSelection
        loggedInUser={loggedInUser}
        userRoleMeta={userRoleMeta}
        onRoleSelect={handleRoleSelection}
      />

      <ReviewAssignment
        uploadAssignmentChecked={uploadAssignmentChecked}
        uploadLoading={uploadLoading}
        uploadedAssignment={uploadedAssignment}
        selectedAssignmentFileName={selectedAssignmentFileName}
        onCheckChange={handleAssignmentCheckChange}
        onFileUpload={handleAssignmentFileUpload}
        inputRef={assignmentUploadInputRef}
      />

      <BaseLease
        leases={leases?.my_lease || []}
        selectedLeaseId={values.baseLease.leaseId || ""}
        baseLeaseSelected={baseLeaseSelected}
        selectedLeaseFileName={selectedLeaseFileName}
        onLeaseSelect={handleBaseLeaseSelect}
        onLeaseUpload={handleLeaseUpload}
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
            depositHandling={(values.assignmentStructure.depositHandling as DepositHandlingOption) ?? ""}
            onDepositHandlingChange={handleDepositHandling}
          />

          <AmendmentDetails
            amendmentIncluded={values.amendmentIncluded}
            amendmentReason={(values as any)?.amendmentDetails?.amendmentReason ?? ""}
            otherReason={(values as any)?.amendmentDetails?.other_reason ?? ""}
            effectiveDate={(values as any)?.amendmentDetails?.effectiveDate ?? ""}
            description={(values as any)?.amendmentDetails?.description ?? ""}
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

      </div>

      <LeaseProcessingOverlay
        open={uploadOverlayOpen}
        status={uploadOverlayStatus}
        title={uploadOverlayTitle}
        overrideMessage={uploadOverlayMsg}
        onAutoClose={closeUploadOverlay}
      />
    </div>
  );
};