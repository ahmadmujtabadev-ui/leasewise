/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Field, ErrorMessage, useFormikContext } from "formik";
import { AssignmentFormValues, DepositHandlingOption } from "@/types/assignments";
import { DEPOSIT_HANDLING_OPTIONS } from "@/constants/assignmentFormData";
import { LoggedInUser } from "@/services/dashboard/asyncThunk";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { uploadAssignmentFileAsync } from "@/services/assignment/asyncThunk";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

const inputBase =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";
const selectBase = inputBase;
const textAreaBase =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
];

interface StartStepProps {
  loggedInUser: LoggedInUser | null;
}

const toDateInput = (v?: string | null) => {
  if (!v) return "";
  return v.includes("T") ? v.split("T")[0] : v;
};

const normalizeEmail = (email?: string | null) => {
  if (!email) return "";
  return email === "N/A" ? "" : email;
};

type DropzoneProps = {
  title: string;
  subtitle?: string;
  helper?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  fileName?: string;
  onFiles: (files: File[]) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
};

const Dropzone: React.FC<DropzoneProps> = ({
  title,
  subtitle = "Drag and drop your documents",
  helper = "or click to browse and select files",
  accept,
  multiple,
  disabled,
  fileName,
  onFiles,
  inputRef,
}) => {
  const localInputRef = useRef<HTMLInputElement>(null);
  const ref = inputRef || localInputRef;

  const [isDragging, setIsDragging] = useState(false);

  const openPicker = () => {
    if (disabled) return;
    ref.current?.click();
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || disabled) return;
    const files = Array.from(fileList);
    if (!files.length) return;
    onFiles(files);
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 16V4m0 0 4 4M12 4 8 8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {title}
      </div>

      <div
        className={[
          "mt-3 rounded-lg border-2 border-dashed p-6 transition",
          disabled ? "bg-gray-50 opacity-60" : "bg-white",
          isDragging ? "border-blue-400 bg-blue-50/40" : "border-gray-200",
        ].join(" ")}
        onClick={openPicker}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (disabled) return;
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          if (disabled) return;
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
      >
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-blue-600">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4m0 0 4 4M12 4 8 8"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="text-[14px] font-medium text-gray-900">{subtitle}</div>
          <div className="mt-1 text-[12px] text-gray-500">{helper}</div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openPicker();
            }}
            disabled={disabled}
            className={[
              "mt-4 inline-flex h-9 items-center justify-center rounded-md border px-4 text-[13px] font-medium",
              disabled
                ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50",
            ].join(" ")}
          >
            Choose Files
          </button>

          {!!fileName && (
            <div className="mt-3 text-[12px] text-gray-600">
              Selected: <span className="font-medium">{fileName}</span>
            </div>
          )}

          <input
            ref={ref}
            type="file"
            accept={accept}
            multiple={multiple}
            className="hidden"
            onChange={(e) => handleFiles(e.currentTarget.files)}
          />
        </div>
      </div>
    </div>
  );
};

export const StartStep: React.FC<StartStepProps> = ({ loggedInUser }) => {
  const dispatch = useAppDispatch();
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();

  const [userRole, setUserRole] = useState<"assignor" | "assignee" | "">("");

  const { leaseList: leases } = useAppSelector((s) => s.lease);
  const { current, uploadedAssignment, uploadLoading, lastCreatedId } =
    useAppSelector((s) => s.assignment);

  const assignmentUploadInputRef = useRef<HTMLInputElement>(null);
  const leaseUploadInputRef = useRef<HTMLInputElement>(null);
  const attachmentsInputRef = useRef<HTMLInputElement>(null);

  const userRoleMeta = userRole || values.meta.userRole;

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

  // If user unchecks "Review Existing Assignment", hide + clear local file + clear input value
  useEffect(() => {
    if (uploadAssignmentChecked) return;

    // clear form-level assignment upload file (only UI file, not redux)
    if ((values as any)?.meta?.assignmentUploadFile) {
      setFieldValue("meta.assignmentUploadFile", null);
    }
    if (assignmentUploadInputRef.current) {
      assignmentUploadInputRef.current.value = "";
    }
  }, [uploadAssignmentChecked, setFieldValue, values]);

  // Populate form when assignment file is uploaded (your existing mapping)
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
      const assignee =
        assignment.assignment_structure || assignment.assignmentStructure;

      setFieldValue(
        "assignmentStructure.effectiveDate",
        toDateInput(assignee.effective_date)
      );

      setFieldValue(
        "assignmentStructure.depositHandling",
        assignee.security_deposit_handling as unknown as DepositHandlingOption
      );
    }

    if (assignment.Lease_data) {
      setFieldValue("baseLease.title", assignment.Lease_data.Title || "");
      setFieldValue(
        "baseLease.propertyAddress",
        assignment.Lease_data.property_address || ""
      );
    }

    // keep list for backend compatibility (we’re not showing textarea anymore)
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
    // store file in form for showing selected file name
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

  return (
    <div className="space-y-8">
      {loggedInUser && (
        <section className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="space-y-3">
            {loggedInUser.role === "tenant" && (
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-gray-700">
                  Select Role:
                </label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignor"
                      checked={userRoleMeta === "assignor"}
                      onChange={() => handleRoleSelection("assignor")}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">Existing Tenant (Assignor)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignee"
                      checked={userRoleMeta === "assignee"}
                      onChange={() => handleRoleSelection("assignee")}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">New Tenant (Assignee)</span>
                  </label>
                </div>
              </div>
            )}

            {loggedInUser.role === "landlord" && (
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-gray-700">
                  Select your role:
                </label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignor"
                      checked={userRoleMeta === "assignor"}
                      onChange={() => handleRoleSelection("assignor")}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">Existing Landlord (Assignor)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignee"
                      checked={userRoleMeta === "assignee"}
                      onChange={() => handleRoleSelection("assignee")}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">New Landlord (Assignee)</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Base lease */}
      <section>
        <h3 className="text-[15px] font-semibold mb-3">Base lease</h3>

        <div className="grid gap-4">
          <div>
            <label className="block text-[13px] text-gray-700 mb-1">
              Select base lease
            </label>
            <select
              value={values.baseLease.leaseId || ""}
              onChange={(e) => handleBaseLeaseSelect(e.target.value)}
              className={selectBase}
            >
              <option value="">Select Lease</option>
              {leases?.my_lease.map((l) => (
                <option key={l.lease_id} value={l.lease_id}>
                  {l.lease_title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 my-1">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-[12px] text-gray-500">OR</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Upload lease (blur when dropdown selected) */}
          <div
            className={[
              "transition",
              baseLeaseSelected ? "pointer-events-none blur-[1px] opacity-60" : "",
            ].join(" ")}
          >
            <Dropzone
              title="Document Upload"
              subtitle="Drag and drop your lease documents"
              helper="or click to browse and select files"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple={false}
              disabled={false}
              fileName={selectedLeaseFileName}
              onFiles={handleLeaseUpload}
              inputRef={leaseUploadInputRef}
            />
          </div>

          <div className="flex items-center gap-3 my-1">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-[12px] text-gray-500">OR</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Review Existing Assignment */}
          <div className="space-y-3">
            <Field name="meta.uploadAssignmentDocument">
              {({ field }: any) => (
                <label className="flex items-start gap-2 text-[14px]">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4"
                    checked={!!field.value}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFieldValue("meta.uploadAssignmentDocument", checked);

                      // when turning off, clear UI file + hide content immediately
                      if (!checked) {
                        setFieldValue("meta.assignmentUploadFile", null);
                        if (assignmentUploadInputRef.current) {
                          assignmentUploadInputRef.current.value = "";
                        }
                      }
                    }}
                  />
                  <span>Review Existing Assignment</span>
                </label>
              )}
            </Field>

            {uploadAssignmentChecked && (
              <div className="space-y-2">
                <Dropzone
                  title="Review Existing Assignment"
                  subtitle="Upload the assignment document to extract and prefill details"
                  helper="Drag & drop files here, or use the file picker."
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  multiple={false}
                  disabled={uploadLoading}
                  fileName={selectedAssignmentFileName}
                  onFiles={handleAssignmentFileUpload}
                  inputRef={assignmentUploadInputRef}
                />

                {uploadLoading && (
                  <p className="text-[12px] text-blue-600">Uploading and extracting data...</p>
                )}
                {!!uploadedAssignment && !uploadLoading && (
                  <p className="text-[12px] text-green-600">Assignment data loaded successfully</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Assignor / Assignee details */}
      {userRoleMeta === "assignor" && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignor Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignor legal name</label>
              <Field name="assignor.name" className={inputBase} placeholder="Enter assignor name" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignor email</label>
              <Field name="assignor.email" type="email" className={inputBase} placeholder="assignor@example.com" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="assignor.addressLine" className={inputBase} placeholder="123 Main Street" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignor.city" className={inputBase} placeholder="New York" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="assignor.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="assignor.zipCode" className={inputBase} placeholder="10001" />
            </div>
          </div>
        </section>
      )}

      {userRoleMeta === "assignor" && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignee Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignee legal name</label>
              <Field name="assignee.legalName" className={inputBase} placeholder="Enter assignee name" />
            </div>

            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">Assignee email</label>
              <Field name="assignee.email" type="email" className={`${inputBase} pr-10`} placeholder="assignee@example.com" />
              <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 0l8 6 8-6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="assignee.addressLine" className={inputBase} placeholder="456 Oak Avenue" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignee.city" className={inputBase} placeholder="Los Angeles" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="assignee.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="assignee.zipCode" className={inputBase} placeholder="90001" />
            </div>
          </div>
        </section>
      )}

      {userRoleMeta === "assignee" && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignee Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignee legal name</label>
              <Field name="assignee.legalName" className={inputBase} placeholder="Enter assignee name" />
            </div>

            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">Assignee email</label>
              <Field name="assignee.email" type="email" className={`${inputBase} pr-10`} placeholder="assignee@example.com" />
              <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 0l8 6 8-6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="assignee.addressLine" className={inputBase} placeholder="456 Oak Avenue" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignee.city" className={inputBase} placeholder="Los Angeles" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="assignee.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="assignee.zipCode" className={inputBase} placeholder="90001" />
            </div>
          </div>
        </section>
      )}

      {userRoleMeta === "assignee" && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignor Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignor legal name</label>
              <Field name="assignor.name" className={inputBase} placeholder="Enter assignor name" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Assignor email</label>
              <Field name="assignor.email" type="email" className={inputBase} placeholder="assignor@example.com" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="assignor.addressLine" className={inputBase} placeholder="123 Main Street" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignor.city" className={inputBase} placeholder="New York" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="assignor.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="assignor.zipCode" className={inputBase} placeholder="10001" />
            </div>
          </div>
        </section>
      )}

      {/* Landlord details – shown for tenant users only */}
      {loggedInUser && loggedInUser.role === "tenant" && userRoleMeta && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Landlord Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Landlord name</label>
              <Field name="landlord.name" className={inputBase} placeholder="Landlord name" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Landlord email</label>
              <Field name="landlord.email" type="email" className={inputBase} placeholder="landlord@example.com" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="landlord.addressLine" className={inputBase} placeholder="2336 Madison Avenue" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="landlord.city" className={inputBase} placeholder="Reynoldsburg" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="landlord.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="landlord.zipCode" className={inputBase} placeholder="43004" />
            </div>
          </div>
        </section>
      )}

      {/* Tenant details – shown for landlord users only */}
      {loggedInUser && loggedInUser.role === "landlord" && userRoleMeta && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Tenant Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Tenant name</label>
              <Field name="tenant.name" className={inputBase} placeholder="Tenant name" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Tenant email</label>
              <Field name="tenant.email" type="email" className={inputBase} placeholder="tenant@example.com" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Address line</label>
              <Field name="tenant.addressLine" className={inputBase} placeholder="123 Main Street" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="tenant.city" className={inputBase} placeholder="New York" />
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field as="select" name="tenant.state" className={selectBase}>
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
              <Field name="tenant.zipCode" className={inputBase} placeholder="10001" />
            </div>
          </div>
        </section>
      )}

      {userRoleMeta && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignment Structure</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">Effective date</label>
              <Field
                name="assignmentStructure.effectiveDate"
                type="date"
                placeholder="dd-mm-yyyy"
                className={`${inputBase} pr-10`}
              />
              <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <div>
              <label className="block text-[13px] text-gray-700 mb-1">Security Deposit handling</label>
              <select
                value={values.assignmentStructure.depositHandling}
                onChange={(e) => handleDepositHandling(e.target.value as DepositHandlingOption)}
                className={selectBase}
              >
                {DEPOSIT_HANDLING_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Amendment Details */}
      {userRoleMeta && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Amendment Details</h3>

          <label className="flex items-start gap-2 text-[14px] mb-4">
            <Field type="checkbox" name="amendmentIncluded" className="mt-1 h-4 w-4" />
            <span>Include Amendment</span>
          </label>

          {values.amendmentIncluded && (
            <div className="pl-6 border-l-2 border-gray-200 space-y-4">
              {(() => {
                const reason =
                  (values as any)?.amendmentDetails?.amendmentReason || "";
                const showOtherReason =
                  reason === "Other" || reason === "Miscellaneous";

                return (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Amendment Reason <span className="text-red-500">*</span>
                        </label>

                        <Field
                          as="select"
                          name="amendmentDetails.amendmentReason"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                            const next = e.target.value;
                            setFieldValue("amendmentDetails.amendmentReason", next);

                            if (next !== "Other" && next !== "Miscellaneous") {
                              setFieldValue("amendmentDetails.other_reason", "");
                              setFieldValue("amendmentDetails.otherReason", "");
                            }
                          }}
                          value={reason}
                        >
                          <option value="">Select reason...</option>
                          <option value="Rent Increase">Rent Increase</option>
                          <option value="Rent Decrease">Rent Decrease</option>
                          <option value="Term">Term</option>
                          <option value="Renewal Options">Renewal Options</option>
                          <option value="Miscellaneous">Miscellaneous</option>
                          <option value="Other">Other</option>
                        </Field>

                        <ErrorMessage
                          name="amendmentDetails.amendmentReason"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Effective Date <span className="text-red-500">*</span>
                        </label>
                        <Field
                          type="date"
                          name="amendmentDetails.effectiveDate"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <ErrorMessage
                          name="amendmentDetails.effectiveDate"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    </div>

                    {showOtherReason && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">
                            Other Reason <span className="text-red-500">*</span>
                          </label>

                          <Field
                            name="amendmentDetails.other_reason"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Specify other reason"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              setFieldValue("amendmentDetails.other_reason", e.target.value);
                              setFieldValue("amendmentDetails.otherReason", e.target.value);
                            }}
                            value={
                              (values as any)?.amendmentDetails?.other_reason ??
                              (values as any)?.amendmentDetails?.otherReason ??
                              ""
                            }
                          />

                          <ErrorMessage
                            name="amendmentDetails.other_reason"
                            component="div"
                            className="text-red-500 text-sm mt-1"
                          />
                        </div>
                        <div className="hidden md:block" />
                      </div>
                    )}

                    <div>
                      <label className="block text-[13px] text-gray-700 mb-1">
                        Description
                      </label>
                      <Field
                        name="amendmentDetails.description"
                        as="textarea"
                        rows={3}
                        className={textAreaBase}
                        placeholder="Describe the amendment"
                      />
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </section>
      )}

      {/* Consent & Attachments (removed link textarea; only dropzone) */}
      {userRoleMeta && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Consent &amp; Attachments</h3>

          <div className="space-y-3">
            <label className="flex items-start gap-2 text-[14px]">
              <Field type="checkbox" name="requiresLandlordConsent" className="mt-1 h-4 w-4" />
              <span>Lease requires landlord consent. You can override if clause is ambiguous.</span>
            </label>

            <label className="flex items-start gap-2 text-[14px]">
              <Field type="checkbox" name="landlordConsentRequired" className="mt-1 h-4 w-4" />
              <span>Landlord consent required</span>
            </label>

            <Dropzone
              title="Attachments"
              subtitle="Drag and drop your supporting documents"
              helper="or click to browse and select files"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              multiple
              disabled={false}
              fileName={selectedAttachmentsLabel}
              onFiles={handleAttachmentsUpload}
              inputRef={attachmentsInputRef}
            />
          </div>
        </section>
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
    </div>
  );
};
