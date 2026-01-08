import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Upload, X, FileText, Image } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { uploadExistingEstoppelAsync } from "@/services/estoppel/asyncthunk";
import { RootState } from "@/redux/store";
import { clearUploadedEstoppelData } from "@/redux/slices/estoppel";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { Props, SetupValue } from "@/types/estoppel";

const splitEmails = (s: string) =>
  s
    .split(/[;,]+/g)
    .map((x) => x.trim())
    .filter(Boolean);

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const emailListSchema = (label: string) =>
  Yup.string()
    .test("email-list", `Invalid ${label} email(s)`, (value) => {
      if (!value) return true;
      const emails = splitEmails(value);
      return emails.every(isValidEmail);
    })
    .nullable();

export const validationSchema = Yup.object({
  base_lease_id: Yup.string().nullable(),
  lease_file: Yup.mixed<File>().nullable(),

  title: Yup.string().required("Title is required").min(3, "Title must be at least 3 characters"),
  requested_by: Yup.string().required("Please select who requested this"),
  requester_name: Yup.string().required("Requester name is required"),
  requester_email: Yup.string().email("Invalid email address").required("Requester email is required"),
  requester_title: Yup.string().required("Requester title is required"),
  requester_company: Yup.string().required("Requester company is required"),

  send_copies_to: emailListSchema("Send copies to"),
  purpose: Yup.string().required("Purpose is required"),

  signer_name: Yup.string().required("Signer name is required"),
  signer_email: Yup.string().email("Invalid email address").required("Signer email is required"),
  signer_title: Yup.string().required("Signer title is required"),
  signer_company: Yup.string().required("Signer company is required"),

  cc_recipients: emailListSchema("CC recipients"),
}).test(
  "base-lease-or-file",
  "Select a base lease or upload a lease file",
  function (values) {
    const hasBaseLease = !!values?.base_lease_id;
    const hasFile = !!values?.lease_file;

    if (hasBaseLease || hasFile) return true;

    return this.createError({
      path: "base_lease_id",
      message: "Select a base lease or upload a lease file",
    });
  }
);

const getFirstError = (errors: Record<string, any>): string | null => {
  const keys = Object.keys(errors);
  if (!keys.length) return null;

  for (const k of keys) {
    const v = errors[k];
    if (typeof v === "string") return v;
    if (v && typeof v === "object") {
      const nested = getFirstError(v);
      if (nested) return nested;
    }
  }
  return null;
};

const touchAllFields = (values: SetupValue) => {
  const touched: Record<string, boolean> = {};
  (Object.keys(values) as Array<keyof SetupValue>).forEach((k) => {
    touched[k as string] = true;
  });
  return touched;
};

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

  const [dragActive, setDragActive] = useState(false);
  const [estoppelDragActive, setEstoppelDragActive] = useState(false);

  const formik = useFormik<SetupValue>({
    validateOnMount: true,
    initialValues: {
      base_lease_id: value?.base_lease_id ?? "",
      lease_file: value?.lease_file ?? null,
      existing_estoppel_file: value?.existing_estoppel_file ?? null,
      title: value?.title ?? "",
      requested_by: value?.requested_by ?? "Landlord",
      requester_name: value?.requester_name ?? "",
      requester_email: value?.requester_email ?? "",
      requester_title: value?.requester_title ?? "",
      requester_company: value?.requester_company ?? "",
      send_copies_to: value?.send_copies_to ?? "",
      purpose: value?.purpose ?? "",
      attachments_note: value?.attachments_note ?? "",
      signer_name: value?.signer_name ?? "",
      signer_email: value?.signer_email ?? "",
      signer_title: value?.signer_title ?? "",
      signer_company: value?.signer_company ?? "",
      cc_recipients: value?.cc_recipients ?? "",
    },
    validationSchema,
    onSubmit: async (values) => {
      onChange(values);

      if (typeof onContinue === "function" && onContinue.length >= 1) {
        (onContinue as (v: SetupValue) => void)(values);
      } else {
        queueMicrotask(() => (onContinue as () => void)());
      }
    },
  });

  const leaseOptions = useMemo(() => {
    return (leases || []).map((l) => ({
      id: l?._id ?? l?.id ?? l?.lease_id ?? "",
      name: l?.lease_title ?? l?.title ?? l?.tenant_name ?? l?.company_name ?? "Lease",
      address: l?.property_address ?? l?.address ?? l?.property?.address ?? "",
    }));
  }, [leases]);

  useEffect(() => {
    if (!user) return;

    const shouldFill =
      !formik.values.requester_email &&
      !formik.values.requester_name &&
      !formik.values.requester_company &&
      !formik.values.requester_title;

    if (shouldFill) {
      formik.setValues(
        {
          ...formik.values,
          requester_name: user?.name ?? user?.full_name ?? "",
          requester_email: user?.email ?? "",
          requester_company: user?.company ?? user?.company_name ?? "",
          requester_title: user?.title ?? user?.role ?? "",
        },
        true
      );
    }
  }, [user]);

  useEffect(() => {
    if (!uploadedEstoppelData) return;

    const updatedValues: Partial<SetupValue> = {};

    if (uploadedEstoppelData.TitleEstoppel) updatedValues.title = uploadedEstoppelData.TitleEstoppel;

    if (uploadedEstoppelData.Requested_by) {
      const rb = String(uploadedEstoppelData.Requested_by).toLowerCase();
      if (rb === "landlord") updatedValues.requested_by = "Landlord";
      else if (rb === "tenant") updatedValues.requested_by = "Tenant";
      else if (rb === "lender") updatedValues.requested_by = "Lender";
      else updatedValues.requested_by = "Other";
    }

    if (uploadedEstoppelData.Name) updatedValues.requester_name = uploadedEstoppelData.Name;
    if (uploadedEstoppelData.Email) updatedValues.requester_email = uploadedEstoppelData.Email;
    if (uploadedEstoppelData.Title) updatedValues.requester_title = uploadedEstoppelData.Title;
    if (uploadedEstoppelData.Company) updatedValues.requester_company = uploadedEstoppelData.Company;

    if (uploadedEstoppelData.SendCopyTo) updatedValues.send_copies_to = uploadedEstoppelData.SendCopyTo;

    if (uploadedEstoppelData.Purpose) {
      const p = String(uploadedEstoppelData.Purpose).toLowerCase();
      if (p.includes("refinance")) updatedValues.purpose = "Refinance";
      else if (p.includes("new buyer") || p.includes("buyer")) updatedValues.purpose = "New Buyer";
      else updatedValues.purpose = String(uploadedEstoppelData.Purpose);
    }

    if (uploadedEstoppelData.Attachments) updatedValues.attachments_note = uploadedEstoppelData.Attachments;

    if (uploadedEstoppelData.SignerName) updatedValues.signer_name = uploadedEstoppelData.SignerName;
    if (uploadedEstoppelData.SignerEmail) updatedValues.signer_email = uploadedEstoppelData.SignerEmail;
    if (uploadedEstoppelData.SignerTitle) updatedValues.signer_title = uploadedEstoppelData.SignerTitle;
    if (uploadedEstoppelData.SignerCompany) updatedValues.signer_company = uploadedEstoppelData.SignerCompany;

    if (uploadedEstoppelData.CCRecipient) updatedValues.cc_recipients = uploadedEstoppelData.CCRecipient;

    formik.setValues({ ...formik.values, ...updatedValues }, true);
    dispatch(clearUploadedEstoppelData());

    Toast.fire("Fields auto-populated from uploaded estoppel.");
  }, [uploadedEstoppelData]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>, isEstoppel = false) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      isEstoppel ? setEstoppelDragActive(true) : setDragActive(true);
    } else if (e.type === "dragleave") {
      isEstoppel ? setEstoppelDragActive(false) : setDragActive(false);
    }
  };

  const uploadEstoppel = async (file: File) => {
    try {
      const action: any = await dispatch(uploadExistingEstoppelAsync({ file }) as any);
      if (action?.error) throw action.error;
    } catch (err: any) {
      Toast.fire(err?.message || "Failed to upload/process estoppel.");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, isEstoppel = false) => {
    e.preventDefault();
    e.stopPropagation();
    isEstoppel ? setEstoppelDragActive(false) : setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (isEstoppel) {
      formik.setFieldValue("existing_estoppel_file", file, true);
      void uploadEstoppel(file);
    } else {
      formik.setFieldValue("lease_file", file, true);
      formik.setFieldValue("base_lease_id", "", true);
    }
  };

  const handleLeaseFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    formik.setFieldValue("lease_file", file, true);
    formik.setFieldValue("base_lease_id", "", true);
  };

  const handleEstoppelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    formik.setFieldValue("existing_estoppel_file", file, true);
    void uploadEstoppel(file);
  };

  const handleRemoveEstoppelFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    formik.setFieldValue("existing_estoppel_file", null, true);
    dispatch(clearUploadedEstoppelData());
  };

  const handleContinueClick = async () => {
    const errors = await formik.validateForm();
    formik.setTouched(touchAllFields(formik.values), true);

    const first = getFirstError(errors as any);
    if (first) {
      Toast.fire(first);
      return;
    }

    formik.submitForm();
  };

  const inputCls =
    "w-full h-10 rounded-md border border-gray-300 px-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const textareaCls =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[90px]";
  const selectCls =
    "w-full h-10 rounded-md border border-gray-300 px-3 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const errorCls = "text-xs text-red-600 mt-1";
  const labelCls = "text-sm font-medium text-gray-700 mb-1.5 block";

  const isProcessing = loading || !!estoppelLoading?.uploadExistingEstoppel;

  return (
    <div className="w-full mx-auto p-6">
      <div className="border border-gray-200 rounded-lg bg-white shadow-sm">
        <div className="p-6 space-y-6">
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
              <option value="">{leaseLoading ? <LoadingOverlay visible /> : "Select base lease"}</option>
              {leaseOptions.map((l: any) => (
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

            <div
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
                } ${formik.values.base_lease_id ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-gray-400"}`}
              onDragEnter={(e) => !formik.values.base_lease_id && handleDrag(e)}
              onDragLeave={(e) => !formik.values.base_lease_id && handleDrag(e)}
              onDragOver={(e) => !formik.values.base_lease_id && handleDrag(e)}
              onDrop={(e) => !formik.values.base_lease_id && handleDrop(e)}
              onClick={() =>
                !formik.values.base_lease_id &&
                document.getElementById("lease_file_input")?.click()
              }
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
                        formik.setFieldValue("lease_file", null, true);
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

            {(formik.touched.base_lease_id && formik.errors.base_lease_id) && (
              <div className={errorCls}>{String(formik.errors.base_lease_id)}</div>
            )}
            {(formik.touched.lease_file && formik.errors.lease_file) && (
              <div className={errorCls}>{String(formik.errors.lease_file)}</div>
            )}
          </div>

          <div className="space-y-3">
            <label className={labelCls}>Upload Existing Estoppel (Optional)</label>
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${estoppelDragActive ? "border-green-500 bg-green-50" : "border-gray-300"
                } cursor-pointer hover:border-gray-400`}
              onDragEnter={(e) => handleDrag(e, true)}
              onDragLeave={(e) => handleDrag(e, true)}
              onDragOver={(e) => handleDrag(e, true)}
              onDrop={(e) => handleDrop(e, true)}
              onClick={() => document.getElementById("estoppel_file_input")?.click()}
            >
              {estoppelLoading?.uploadExistingEstoppel ? (
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-2" />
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
                  <div className="text-xs text-gray-500">
                    Upload existing estoppel to auto-populate fields
                  </div>
                </>
              )}
              <input
                id="estoppel_file_input"
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleEstoppelFileChange}
                disabled={!!estoppelLoading?.uploadExistingEstoppel}
              />
            </div>
          </div>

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
            {formik.touched.title && formik.errors.title && <div className={errorCls}>{formik.errors.title}</div>}
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Requested by</label>
            <select
              className={selectCls}
              name="requested_by"
              value={formik.values.requested_by}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="Landlord">Landlord</option>
              <option value="Tenant">Tenant</option>
              <option value="Lender">Lender</option>
              <option value="Other">Other</option>
            </select>
            {formik.touched.requested_by && formik.errors.requested_by && (
              <div className={errorCls}>{String(formik.errors.requested_by)}</div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={labelCls}>Name</label>
              <input
                className={inputCls}
                name="requester_name"
                value={formik.values.requester_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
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
              />
              {formik.touched.requester_company && formik.errors.requester_company && (
                <div className={errorCls}>{formik.errors.requester_company}</div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Send copies to (optional)</label>
            <input
              className={inputCls}
              name="send_copies_to"
              value={formik.values.send_copies_to}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="name@example.com, other@example.com"
            />
            {formik.touched.send_copies_to && formik.errors.send_copies_to && (
              <div className={errorCls}>{String(formik.errors.send_copies_to)}</div>
            )}
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Purpose</label>
            <select
              className={selectCls}
              name="purpose"
              value={formik.values.purpose}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="">Select purpose</option>
              <option value="Refinance">Refinance</option>
              <option value="New Buyer">New Buyer</option>
            </select>
            {formik.touched.purpose && formik.errors.purpose && (
              <div className={errorCls}>{String(formik.errors.purpose)}</div>
            )}
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Attachments (note)</label>
            <textarea
              className={textareaCls}
              name="attachments_note"
              value={formik.values.attachments_note}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </div>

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

          <div className="space-y-2">
            <label className={labelCls}>CC Recipients</label>
            <input
              className={inputCls}
              name="cc_recipients"
              value={formik.values.cc_recipients}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="cc@example.com, cc2@example.com"
            />
            {formik.touched.cc_recipients && formik.errors.cc_recipients && (
              <div className={errorCls}>{String(formik.errors.cc_recipients)}</div>
            )}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="button"
              onClick={handleContinueClick}
              disabled={isProcessing}
              className="h-11 rounded-md bg-blue-600 text-white text-sm font-medium px-6 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? <LoadingOverlay visible /> : "Continue to Draft"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupStep;
