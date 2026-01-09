// src/components/dashboard/estoppels/wizard/steps/SetupStep.tsx
import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { useDispatch, useSelector } from "react-redux";

import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { RootState } from "@/redux/store";
import { clearUploadedEstoppelData } from "@/redux/slices/estoppel";
import { uploadExistingEstoppelAsync } from "@/services/estoppel/asyncthunk";

import type { Props, SetupValue } from "@/types/estoppel";
import { validationSchema } from "@/validations/estoppelValidation";
import FileDropZone from "./FileDropZone";

type LeaseContext = {
  tenant?: string;
  landlord?: string;
  premises?: string;
  commencement_date?: string;
  expiration_date?: string;

  monthly_base_rent?: string;
  next_rent_payment?: string;
  security_deposit?: string;

  base_lease_file?: string | null;
  estoppel_id?: string | null;
};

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

function mapRequestedBy(v: any): SetupValue["requested_by"] | undefined {
  if (!v) return undefined;
  const s = String(v).toLowerCase();
  if (s === "landlord") return "Landlord";
  if (s === "tenant") return "Tenant";
  if (s === "lender") return "Lender";
  return "Other";
}

function normalizeUploadedEstoppel(uploaded: any): { estoppel: any | null; estoppelId: string | null } {
  if (!uploaded) return { estoppel: null, estoppelId: null };

  const estoppel = uploaded?.data?.estoppel ?? uploaded?.estoppel ?? uploaded;
  const estoppelId = uploaded?.data?.estoppel_id ?? uploaded?.estoppel_id ?? estoppel?._id ?? estoppel?.id ?? null;

  if (!estoppel || typeof estoppel !== "object") return { estoppel: null, estoppelId: null };
  return { estoppel, estoppelId };
}

function safeMergeByTouched<T extends Record<string, any>>(current: T, next: Partial<T>, touched: any): T {
  const out: any = { ...current };
  (Object.keys(next) as Array<keyof T>).forEach((k) => {
    const nextVal = next[k];
    if (nextVal === undefined) return;

    const isTouched = !!touched?.[k as any];
    if (isTouched) return;

    out[k] = nextVal;
  });
  return out as T;
}

export default function SetupStep({
  value,
  onChange,
  onContinue,
  loading,
  leases,
  leaseLoading,
  user,
}: Props) {
  const dispatch = useDispatch();
  const { uploadedEstoppelData, loading: estoppelLoading } = useSelector((state: RootState) => state.estoppel);

  const [leaseContext, setLeaseContext] = useState<LeaseContext | null>(null);

  const formik = useFormik<SetupValue>({
    validateOnMount: true,
    enableReinitialize: true,
    initialValues: {
      base_lease_id: value?.base_lease_id ?? "",
      lease_file: value?.lease_file ?? null,

      existing_estoppel_file: value?.existing_estoppel_file ?? null,
      template_file: value?.template_file ?? null,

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
      await onContinue(values);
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

    if (!shouldFill) return;

    formik.setValues(
      safeMergeByTouched(
        formik.values,
        {
          requester_name: user?.name ?? user?.full_name ?? "",
          requester_email: user?.email ?? "",
          requester_company: user?.company ?? user?.company_name ?? "",
          requester_title: user?.title ?? user?.role ?? "",
        },
        formik.touched
      ),
      true
    );
  }, [user]);
 
  useEffect(() => {
    if (!uploadedEstoppelData) return;

    const { estoppel, estoppelId } = normalizeUploadedEstoppel(uploadedEstoppelData);
    if (!estoppel) return;

    const mapped: Partial<SetupValue> = {
      title: estoppel?.TitleEstoppel ?? undefined,
      requested_by: mapRequestedBy(estoppel?.Requested_by) ?? undefined,

      requester_name: estoppel?.Name ?? undefined,
      requester_email: estoppel?.Email ?? undefined,
      requester_title: estoppel?.Title ?? undefined,
      requester_company: estoppel?.Company ?? undefined,

      send_copies_to: estoppel?.SendCopyTo ?? undefined,
      purpose: estoppel?.Purpose ?? undefined,
      attachments_note: estoppel?.Attachments ?? undefined,

      signer_name: estoppel?.SignerName ?? undefined,
      signer_email: estoppel?.SignerEmail ?? undefined,
      signer_title: estoppel?.SignerTitle ?? undefined,
      signer_company: estoppel?.SignerCompany ?? undefined,

      cc_recipients: estoppel?.CCRecipient ?? undefined,
    };

    // safe merge (do not overwrite touched fields)
    const merged = safeMergeByTouched(formik.values, mapped, formik.touched);
    formik.setValues(merged, true);

    // 2) Extract lease context from Certificate + Varibles
    const meta = estoppel?.Certificate?.metadata ?? {};
    const details = estoppel?.Certificate?.details ?? {};
    const vars = estoppel?.Varibles ?? {};

    // Security deposit often appears both places; prefer Varibles if present
    const securityDepositFromVars =
      vars?.Security_deposit !== undefined && vars?.Security_deposit !== null
        ? String(vars.Security_deposit)
        : undefined;

    const securityDepositFromDetails = details?.security_deposit ? String(details.security_deposit) : undefined;

    const ctx: LeaseContext = {
      tenant: meta?.tenant ? String(meta.tenant) : undefined,
      landlord: meta?.landlord ? String(meta.landlord) : undefined,
      premises: meta?.premises ? String(meta.premises) : undefined,
      commencement_date: meta?.commencement_date ? String(meta.commencement_date) : undefined,
      expiration_date: meta?.expiration_date ? String(meta.expiration_date) : undefined,

      monthly_base_rent: details?.monthly_base_rent ? String(details.monthly_base_rent) : undefined,
      next_rent_payment: details?.next_rent_payment ? String(details.next_rent_payment) : undefined,
      security_deposit: securityDepositFromVars ?? securityDepositFromDetails,

      base_lease_file: estoppel?.base_lease_file ?? estoppel?.base_lease_file ?? estoppel?.base_lease_file ?? null,
      estoppel_id: estoppelId,
    };

    setLeaseContext(ctx);

    dispatch(clearUploadedEstoppelData());
    Toast.fire("Document processed. Form + lease context updated.");
  }, [uploadedEstoppelData]);

  const isUploading = !!estoppelLoading?.uploadExistingEstoppel;
  const isProcessing = loading || isUploading;

  const uploadExisting = async (file: File) => {
    try {
      const action: any = await dispatch(uploadExistingEstoppelAsync({ file }) as any);
      if (action?.error) throw action.error;
    } catch (err: any) {
      Toast.fire(err?.message || "Failed to upload/process estoppel.");
    }
  };

  const uploadTemplate = async (file: File) => {
    try {
      const action: any = await dispatch(uploadExistingEstoppelAsync({ file, temp: true }) as any);
      if (action?.error) throw action.error;
    } catch (err: any) {
      Toast.fire(err?.message || "Failed to upload template.");
    }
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

  return (
    <div className="w-full mx-auto p-6">
      <div className="border border-gray-200 rounded-lg bg-white shadow-sm">
        <div className="p-6 space-y-6">
          {/* Base lease */}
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
              <option value="">{leaseLoading ? "Loading..." : "Select base lease"}</option>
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

            {/* Lease file upload (no API) */}
            <FileDropZone
              id="lease_file_input"
              label="Upload lease file"
              accept=".pdf,.doc,.docx"
              disabled={!!formik.values.base_lease_id}
              file={formik.values.lease_file}
              onFile={(file) => {
                formik.setFieldValue("lease_file", file, true);
                formik.setFieldValue("base_lease_id", "", true);
              }}
              onRemove={() => formik.setFieldValue("lease_file", null, true)}
              hint="PDF, DOC, DOCX up to 10MB"
              activeClassName="border-blue-500 bg-blue-50"
              iconVariant="upload"
            />

            {(formik.touched.base_lease_id && formik.errors.base_lease_id) && (
              <div className={errorCls}>{String(formik.errors.base_lease_id)}</div>
            )}
            {(formik.touched.lease_file && formik.errors.lease_file) && (
              <div className={errorCls}>{String(formik.errors.lease_file)}</div>
            )}
          </div>

          {/* Existing Estoppel upload (API) */}
          <FileDropZone
            id="estoppel_file_input"
            label="Upload Existing Estoppel (Optional)"
            accept=".pdf,.jpg,.jpeg,.png"
            disabled={isUploading}
            file={formik.values.existing_estoppel_file}
            onFile={(file) => {
              formik.setFieldValue("existing_estoppel_file", file, true);
              void uploadExisting(file);
            }}
            onRemove={() => {
              formik.setFieldValue("existing_estoppel_file", null, true);
              setLeaseContext(null);
            }}
            hint="Uploads document and maps fields + lease context"
            activeClassName="border-green-500 bg-green-50"
            iconVariant="file"
          />

          {/* Template upload (API temp:true) */}
          <FileDropZone
            id="template_file_input"
            label="Upload Template (Optional)"
            accept=".pdf,.doc,.docx"
            disabled={isUploading}
            file={formik.values.template_file}
            onFile={(file) => {
              formik.setFieldValue("template_file", file, true);
              void uploadTemplate(file);
            }}
            onRemove={() => {
              formik.setFieldValue("template_file", null, true);
              setLeaseContext(null);
            }}
            hint="Uploads template with temp:true and maps lease context"
            activeClassName="border-purple-500 bg-purple-50"
            iconVariant="file"
          />

          {leaseContext ? (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-gray-800">Lease Summary (from Certificate)</h3>
                {leaseContext.estoppel_id ? (
                  <span className="text-xs text-gray-500">ID: {leaseContext.estoppel_id}</span>
                ) : null}
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div><span className="font-medium text-gray-700">Tenant:</span> <span className="text-gray-700">{leaseContext.tenant ?? "—"}</span></div>
                <div><span className="font-medium text-gray-700">Landlord:</span> <span className="text-gray-700">{leaseContext.landlord ?? "—"}</span></div>
                <div className="md:col-span-2"><span className="font-medium text-gray-700">Premises:</span> <span className="text-gray-700">{leaseContext.premises ?? "—"}</span></div>
                <div><span className="font-medium text-gray-700">Commencement:</span> <span className="text-gray-700">{leaseContext.commencement_date ?? "—"}</span></div>
                <div><span className="font-medium text-gray-700">Expiration:</span> <span className="text-gray-700">{leaseContext.expiration_date ?? "—"}</span></div>
                <div><span className="font-medium text-gray-700">Monthly Base Rent:</span> <span className="text-gray-700">{leaseContext.monthly_base_rent ?? "—"}</span></div>
                <div><span className="font-medium text-gray-700">Security Deposit:</span> <span className="text-gray-700">{leaseContext.security_deposit ?? "—"}</span></div>
                <div className="md:col-span-2"><span className="font-medium text-gray-700">Next Rent Payment:</span> <span className="text-gray-700">{leaseContext.next_rent_payment ?? "—"}</span></div>
              </div>
            </div>
          ) : null}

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
            {formik.touched.title && formik.errors.title && <div className={errorCls}>{formik.errors.title}</div>}
          </div>

          {/* Requested by */}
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

          {/* Requester */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: "requester_name", label: "Name" },
              { name: "requester_email", label: "Email" },
              { name: "requester_title", label: "Title" },
              { name: "requester_company", label: "Company" },
            ].map((f) => (
              <div key={f.name} className="space-y-2">
                <label className={labelCls}>{f.label}</label>
                <input
                  className={inputCls}
                  name={f.name}
                  value={(formik.values as any)[f.name]}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                {(formik.touched as any)[f.name] && (formik.errors as any)[f.name] && (
                  <div className={errorCls}>{String((formik.errors as any)[f.name])}</div>
                )}
              </div>
            ))}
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
              placeholder="name@example.com, other@example.com"
            />
            {formik.touched.send_copies_to && formik.errors.send_copies_to && (
              <div className={errorCls}>{String(formik.errors.send_copies_to)}</div>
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
              onBlur={formik.handleBlur}
            >
              <option value="">Select purpose</option>
              <option value="Refinance">Refinance</option>
              <option value="New Buyer">New Buyer</option>
              <option value="Requested">Requested</option>
            </select>
            {formik.touched.purpose && formik.errors.purpose && (
              <div className={errorCls}>{String(formik.errors.purpose)}</div>
            )}
          </div>

          {/* Attachments note */}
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

          {/* Signers */}
          <div className="space-y-3">
            <label className={labelCls}>Signers</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: "signer_name", placeholder: "Name" },
                { name: "signer_email", placeholder: "Email" },
                { name: "signer_title", placeholder: "Title" },
                { name: "signer_company", placeholder: "Company" },
              ].map((f) => (
                <div key={f.name} className="space-y-2">
                  <input
                    className={inputCls}
                    name={f.name}
                    value={(formik.values as any)[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    placeholder={f.placeholder}
                  />
                  {(formik.touched as any)[f.name] && (formik.errors as any)[f.name] && (
                    <div className={errorCls}>{String((formik.errors as any)[f.name])}</div>
                  )}
                </div>
              ))}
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
              placeholder="cc@example.com, cc2@example.com"
            />
            {formik.touched.cc_recipients && formik.errors.cc_recipients && (
              <div className={errorCls}>{String(formik.errors.cc_recipients)}</div>
            )}
          </div>

          {/* Continue */}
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
}
