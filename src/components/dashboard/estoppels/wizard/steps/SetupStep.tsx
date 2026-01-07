import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Upload, X, FileText, Image } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { uploadExistingEstoppelAsync } from "@/services/estoppel/asyncthunk";
import { RootState } from "@/redux/store";
import { clearUploadedEstoppelData } from "@/redux/slices/estoppel";


interface SetupValue {
  base_lease_id: string;
  lease_file: File | null;
  existing_estoppel_file: File | null;
  title: string;
  requested_by: "Landlord" | "Tenant" | "Lender" | "Other";
  requester_name: string;
  requester_email: string;
  requester_title: string;
  requester_company: string;
  send_copies_to: string;
  purpose: string;
  attachments_note: string;
  signer_name: string;
  signer_email: string;
  signer_title: string;
  signer_company: string;
  cc_recipients: string;
}

interface Lease {
  _id?: string;
  id?: string;
  lease_id?: string;
  lease_title?: string;
  title?: string;
  tenant_name?: string;
  company_name?: string;
  property_address?: string;
  address?: string;
  property?: {
    address?: string;
  };
}

interface User {
  name?: string;
  full_name?: string;
  email?: string;
  company?: string;
  company_name?: string;
  title?: string;
  role?: string;
}

interface Props {
  value: any;
  onChange: (next: SetupValue) => void;
  onContinue: () => void;
  loading: boolean;
  leases: Lease[];
  leaseLoading?: boolean;
  user?: User;
}

const validationSchema = Yup.object({
//   lease_file: Yup.mixed<File>().when("base_lease_id", {
//     is: (val: string) => !val,
//     then: (schema) => schema.required("Please select a base lease or upload a lease file"),
//     otherwise: (schema) => schema.notRequired(),
//   }),
//   title: Yup.string().required("Title is required").min(3, "Title must be at least 3 characters"),
//   requested_by: Yup.string().required("Please select who requested this"),
//   requester_name: Yup.string().required("Requester name is required"),
//   requester_email: Yup.string()
//     .email("Invalid email address")
//     .required("Requester email is required"),
//   requester_title: Yup.string().required("Requester title is required"),
//   requester_company: Yup.string().required("Requester company is required"),
//   send_copies_to: Yup.string().email("Invalid email address"),
//   purpose: Yup.string().required("Purpose is required"),
//   signer_name: Yup.string().required("Signer name is required"),
//   signer_email: Yup.string()
//     .email("Invalid email address")
//     .required("Signer email is required"),
//   signer_title: Yup.string().required("Signer title is required"),
//   signer_company: Yup.string().required("Signer company is required"),
//   cc_recipients: Yup.string().email("Invalid email address"),
});

const SetupStep: React.FC<Props> = ({
  value,
  onChange,
  onContinue,
  loading,
  leases,
  leaseLoading,
  user,
}) => {
  const dispatch = useDispatch();
  const { uploadedEstoppelData, loading: estoppelLoading } = useSelector(
    (state: RootState) => state.estoppel
  );

  const [dragActive, setDragActive] = useState<boolean>(false);
  const [estoppelDragActive, setEstoppelDragActive] = useState<boolean>(false);

  const formik = useFormik<SetupValue>({
    initialValues: {
      base_lease_id: value.base_lease_id || "",
      lease_file: value.lease_file || null,
      existing_estoppel_file: value.existing_estoppel_file || null,
      title: value.title || "",
      requested_by: value.requested_by || "Landlord",
      requester_name: value.requester_name || "",
      requester_email: value.requester_email || "",
      requester_title: value.requester_title || "",
      requester_company: value.requester_company || "",
      send_copies_to: value.send_copies_to || "",
      purpose: value.purpose || "Refinance",
      attachments_note: value.attachments_note || "",
      signer_name: value.signer_name || "",
      signer_email: value.signer_email || "",
      signer_title: value.signer_title || "",
      signer_company: value.signer_company || "",
      cc_recipients: value.cc_recipients || "",
    },
    validationSchema,
    onSubmit: (values) => {
      onChange(values);
      onContinue();
    },
  });

  const leaseOptions = useMemo(() => {
    return (leases || []).map((l) => ({
      id: l?._id ?? l?.id ?? l?.lease_id ?? "",
      name: l?.lease_title ?? l?.title ?? l?.tenant_name ?? l?.company_name ?? "Lease",
      address: l?.property_address ?? l?.address ?? l?.property?.address ?? "",
    }));
  }, [leases]);

  // Auto-fill from user data (only once on mount)
  useEffect(() => {
    if (!user) return;
    const shouldFill =
      !formik.values.requester_email &&
      !formik.values.requester_name &&
      !formik.values.requester_company &&
      !formik.values.requester_title;

    if (shouldFill) {
      formik.setValues({
        ...formik.values,
        requester_name: user?.name ?? user?.full_name ?? "",
        requester_email: user?.email ?? "",
        requester_company: user?.company ?? user?.company_name ?? "",
        requester_title: user?.title ?? user?.role ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Auto-populate from uploaded estoppel data
  useEffect(() => {
    if (uploadedEstoppelData) {
      // Map the API response to form fields
      const updatedValues: Partial<SetupValue> = {};

      // Title field
      if (uploadedEstoppelData.TitleEstoppel) {
        updatedValues.title = uploadedEstoppelData.TitleEstoppel;
      }

      // Requested by field
      if (uploadedEstoppelData.Requested_by) {
        const requestedBy = uploadedEstoppelData.Requested_by.toLowerCase();
        if (requestedBy === "landlord") updatedValues.requested_by = "Landlord";
        else if (requestedBy === "tenant") updatedValues.requested_by = "Tenant";
        else if (requestedBy === "lender") updatedValues.requested_by = "Lender";
        else updatedValues.requested_by = "Other";
      }

      // Requester info
      if (uploadedEstoppelData.Name) {
        updatedValues.requester_name = uploadedEstoppelData.Name;
      }
      if (uploadedEstoppelData.Email) {
        updatedValues.requester_email = uploadedEstoppelData.Email;
      }
      if (uploadedEstoppelData.Title) {
        updatedValues.requester_title = uploadedEstoppelData.Title;
      }
      if (uploadedEstoppelData.Company) {
        updatedValues.requester_company = uploadedEstoppelData.Company;
      }

      // Send copies to
      if (uploadedEstoppelData.SendCopyTo) {
        updatedValues.send_copies_to = uploadedEstoppelData.SendCopyTo;
      }

      // Purpose field
      if (uploadedEstoppelData.Purpose) {
        const purpose = uploadedEstoppelData.Purpose.toLowerCase();
        if (purpose.includes("refinance")) updatedValues.purpose = "Refinance";
        else if (purpose.includes("sale")) updatedValues.purpose = "Sale";
        else if (purpose.includes("audit")) updatedValues.purpose = "Audit";
        else updatedValues.purpose = "Other";
      }

      // Attachments note
      if (uploadedEstoppelData.Attachments) {
        updatedValues.attachments_note = uploadedEstoppelData.Attachments;
      }

      // Signer info
      if (uploadedEstoppelData.SignerName) {
        updatedValues.signer_name = uploadedEstoppelData.SignerName;
      }
      if (uploadedEstoppelData.SignerEmail) {
        updatedValues.signer_email = uploadedEstoppelData.SignerEmail;
      }
      if (uploadedEstoppelData.SignerTitle) {
        updatedValues.signer_title = uploadedEstoppelData.SignerTitle;
      }
      if (uploadedEstoppelData.SignerCompany) {
        updatedValues.signer_company = uploadedEstoppelData.SignerCompany;
      }

      // CC recipients
      if (uploadedEstoppelData.CCRecipient) {
        updatedValues.cc_recipients = uploadedEstoppelData.CCRecipient;
      }

      // Update formik values with all the populated data
      formik.setValues({
        ...formik.values,
        ...updatedValues,
      });

      // Clear the uploaded data from Redux after using it
      dispatch(clearUploadedEstoppelData());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploadedEstoppelData]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>, isEstoppel: boolean = false): void => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      if (isEstoppel) {
        setEstoppelDragActive(true);
      } else {
        setDragActive(true);
      }
    } else if (e.type === "dragleave") {
      if (isEstoppel) {
        setEstoppelDragActive(false);
      } else {
        setDragActive(false);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, isEstoppel: boolean = false): void => {
    e.preventDefault();
    e.stopPropagation();
    if (isEstoppel) {
      setEstoppelDragActive(false);
    } else {
      setDragActive(false);
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (isEstoppel) {
        formik.setFieldValue("existing_estoppel_file", file);
        // Upload to backend immediately
        dispatch(uploadExistingEstoppelAsync({ file }) as any);
      } else {
        formik.setFieldValue("lease_file", file);
        formik.setFieldValue("base_lease_id", "");
      }
    }
  };

  const handleLeaseFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files?.[0]) {
      formik.setFieldValue("lease_file", e.target.files[0]);
      formik.setFieldValue("base_lease_id", "");
    }
  };

  const handleEstoppelFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      formik.setFieldValue("existing_estoppel_file", file);
      // Upload to backend immediately
      dispatch(uploadExistingEstoppelAsync({ file }) as any);
    }
  };

  const handleRemoveEstoppelFile = (e: React.MouseEvent): void => {
    e.stopPropagation();
    formik.setFieldValue("existing_estoppel_file", null);
    // Clear the uploaded data from Redux
    dispatch(clearUploadedEstoppelData());
  };

  const handleSubmit = (e: React.FormEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    formik.handleSubmit();
  };

  const inputCls = "w-full h-10 rounded-md border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const textareaCls = "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[90px]";
  const selectCls = "w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const errorCls = "text-xs text-red-600 mt-1";
  const labelCls = "text-sm font-medium text-gray-700 mb-1.5 block";

  return (
    <div className="w-full mx-auto p-6">
      <div>
        <div className="border rounded-lg bg-white shadow-sm">
          <div className="p-6 space-y-6">
            {/* Base lease section */}
            <div className="space-y-3">
              <label className={labelCls}>Base lease</label>
              <select
                className={selectCls}
                value={formik.values.base_lease_id}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                name="base_lease_id"
                disabled={!!leaseLoading || !!formik.values.lease_file}
                style={{
                  opacity: formik.values.lease_file ? 0.5 : 1,
                  cursor: formik.values.lease_file ? "not-allowed" : "pointer",
                }}
              >
                <option value="">{leaseLoading ? "Loading leases..." : "Select base lease"}</option>
                {leaseOptions.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                    {l.address ? ` — ${l.address}` : ""}
                  </option>
                ))}
              </select>

              <div className="text-center">
                <span className="inline-block px-3 py-1 text-xs font-medium text-gray-500 bg-gray-100 rounded-full">
                  OR
                </span>
              </div>

              {/* Drag and drop lease upload */}
              <div
                className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
                } ${formik.values.base_lease_id ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-gray-400"}`}
                onDragEnter={(e) => !formik.values.base_lease_id && handleDrag(e)}
                onDragLeave={(e) => !formik.values.base_lease_id && handleDrag(e)}
                onDragOver={(e) => !formik.values.base_lease_id && handleDrag(e)}
                onDrop={(e) => !formik.values.base_lease_id && handleDrop(e)}
                onClick={() => !formik.values.base_lease_id && document.getElementById("lease_file_input")?.click()}
              >
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <div className="text-sm text-gray-600 mb-1">
                  {formik.values.lease_file ? (
                    <div className="flex items-center justify-center gap-2">
                      <FileText className="w-4 h-4" />
                      <span className="font-medium">{formik.values.lease_file.name}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          formik.setFieldValue("lease_file", null);
                        }}
                        className="ml-2 text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                    </>
                  )}
                </div>
                <div className="text-xs text-gray-500">PDF, DOC, DOCX up to 10MB</div>
                <input
                  id="lease_file_input"
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={handleLeaseFileChange}
                  disabled={!!formik.values.base_lease_id}
                />
              </div>

              {formik.touched.lease_file && formik.errors.lease_file && (
                <div className={errorCls}>{String(formik.errors.lease_file)}</div>
              )}
              {formik.touched.base_lease_id && formik.errors.base_lease_id && (
                <div className={errorCls}>{formik.errors.base_lease_id}</div>
              )}
            </div>

            {/* Upload existing estoppel */}
            <div className="space-y-3">
              <label className={labelCls}>Upload Existing Estoppel (Optional)</label>
              <div
                className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  estoppelDragActive ? "border-green-500 bg-green-50" : "border-gray-300"
                } cursor-pointer hover:border-gray-400`}
                onDragEnter={(e) => handleDrag(e, true)}
                onDragLeave={(e) => handleDrag(e, true)}
                onDragOver={(e) => handleDrag(e, true)}
                onDrop={(e) => handleDrop(e, true)}
                onClick={() => document.getElementById("estoppel_file_input")?.click()}
              >
                {estoppelLoading.uploadExistingEstoppel ? (
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-2"></div>
                    <div className="text-sm text-gray-600">Uploading and processing...</div>
                  </div>
                ) : (
                  <>
                    <Image className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <div className="text-sm text-gray-600 mb-1">
                      {formik.values.existing_estoppel_file ? (
                        <div className="flex items-center justify-center gap-2">
                          <FileText className="w-4 h-4" />
                          <span className="font-medium">{formik.values.existing_estoppel_file.name}</span>
                          <button
                            type="button"
                            onClick={handleRemoveEstoppelFile}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium text-green-600">Click to upload</span> or drag and drop
                        </>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">Upload existing estoppel to auto-populate fields</div>
                  </>
                )}
                <input
                  id="estoppel_file_input"
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleEstoppelFileChange}
                  disabled={estoppelLoading.uploadExistingEstoppel}
                />
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <label className={labelCls}>Title</label>
              <input
                className={inputCls}
                name="title"
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Estoppel for ..."
              />
              {formik.touched.title && formik.errors.title && (
                <div className={errorCls}>{formik.errors.title}</div>
              )}
            </div>

            {/* Requested by */}
            <div className="space-y-2">
              <label className={labelCls}>Requested by</label>
              <select 
                className={selectCls} 
                name="requested_by" 
                value={formik.values.requested_by} 
                onChange={formik.handleChange}
              >
                <option value="Landlord">Landlord</option>
                <option value="Tenant">Tenant</option>
                <option value="Lender">Lender</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Requester info grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={labelCls}>Name</label>
                <input
                  className={inputCls}
                  name="requester_name"
                  value={formik.values.requester_name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Jane Patel"
                />
                {formik.touched.requester_name && formik.errors.requester_name && (
                  <div className={errorCls}>{formik.errors.requester_name}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className={labelCls}>Email</label>
                <input
                  className={inputCls}
                  name="requester_email"
                  value={formik.values.requester_email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="jane@acmeretail.com"
                />
                {formik.touched.requester_email && formik.errors.requester_email && (
                  <div className={errorCls}>{formik.errors.requester_email}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className={labelCls}>Title</label>
                <input
                  className={inputCls}
                  name="requester_title"
                  value={formik.values.requester_title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="CFO"
                />
                {formik.touched.requester_title && formik.errors.requester_title && (
                  <div className={errorCls}>{formik.errors.requester_title}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className={labelCls}>Company</label>
                <input
                  className={inputCls}
                  name="requester_company"
                  value={formik.values.requester_company}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Acme Retail LLC"
                />
                {formik.touched.requester_company && formik.errors.requester_company && (
                  <div className={errorCls}>{formik.errors.requester_company}</div>
                )}
              </div>
            </div>

            {/* Send copies */}
            <div className="space-y-2">
              <label className={labelCls}>Send copies to (optional)</label>
              <input
                className={inputCls}
                name="send_copies_to"
                value={formik.values.send_copies_to}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="name@example.com"
              />
              {formik.touched.send_copies_to && formik.errors.send_copies_to && (
                <div className={errorCls}>{formik.errors.send_copies_to}</div>
              )}
            </div>

            {/* Purpose */}
            <div className="space-y-2">
              <label className={labelCls}>Purpose</label>
              <select 
                className={selectCls} 
                name="purpose" 
                value={formik.values.purpose} 
                onChange={formik.handleChange}
              >
                <option value="Refinance">Refinance</option>
                <option value="Sale">Sale</option>
                <option value="Audit">Audit</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Attachments note */}
            <div className="space-y-2">
              <label className={labelCls}>Attachments (note)</label>
              <textarea
                className={textareaCls}
                name="attachments_note"
                value={formik.values.attachments_note}
                onChange={formik.handleChange}
                placeholder="Describe diligence letter, lender form, or excerpts to include."
              />
            </div>

            {/* Signers */}
            <div className="space-y-3">
              <label className={labelCls}>Signers</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <input
                    className={inputCls}
                    name="signer_name"
                    value={formik.values.signer_name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Name"
                  />
                  {formik.touched.signer_name && formik.errors.signer_name && (
                    <div className={errorCls}>{formik.errors.signer_name}</div>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    className={inputCls}
                    name="signer_email"
                    value={formik.values.signer_email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Email"
                  />
                  {formik.touched.signer_email && formik.errors.signer_email && (
                    <div className={errorCls}>{formik.errors.signer_email}</div>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    className={inputCls}
                    name="signer_title"
                    value={formik.values.signer_title}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Title"
                  />
                  {formik.touched.signer_title && formik.errors.signer_title && (
                    <div className={errorCls}>{formik.errors.signer_title}</div>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    className={inputCls}
                    name="signer_company"
                    value={formik.values.signer_company}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder="Company"
                  />
                  {formik.touched.signer_company && formik.errors.signer_company && (
                    <div className={errorCls}>{formik.errors.signer_company}</div>
                  )}
                </div>
              </div>
            </div>

            {/* CC */}
            <div className="space-y-2">
              <label className={labelCls}>CC Recipients</label>
              <input
                className={inputCls}
                name="cc_recipients"
                value={formik.values.cc_recipients}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="cc@example.com"
              />
              {formik.touched.cc_recipients && formik.errors.cc_recipients && (
                <div className={errorCls}>{formik.errors.cc_recipients}</div>
              )}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading || !formik.isValid}
                className="h-11 rounded-md bg-blue-600 text-white text-sm font-medium px-6 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Please wait..." : "Continue to Draft"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupStep;