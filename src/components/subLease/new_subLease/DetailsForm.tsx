/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useRef, useState } from "react";
import { Formik, Form, type FormikProps } from "formik";
import { Upload, X } from "lucide-react";

import type { SubLeaseEntity, SubLeaseDetailsForm } from "@/types/subLease";
import { useAppSelector } from "@/hooks/hooks";
import { subLeaseDetailsSchema } from "@/validations/subLease.validation";

import { SectionTitle } from "./helpers";
import FormActions from "./FormActions";
import { DateInput, TextArea, TextInput, fieldError } from "./fields";
import { errorClass, inputClass, labelClass } from "./utils";
import { ContactRoleSection } from "./ContactRoleSection";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

function MiscItemsEditor({
  value,
  onChange,
  error,
}: {
  value: { item: string; value: string }[];
  onChange: (next: { item: string; value: string }[]) => void;
  error?: string;
}) {
  const rows = Array.isArray(value) ? value : [];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">Miscellaneous items</div>
          <div className="mt-1 text-xs text-slate-500">Add multiple item/value pairs.</div>
        </div>

        <button
          type="button"
          onClick={() => onChange([...rows, { item: "", value: "" }])}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          + Add
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {rows.map((r, idx) => (
          <div key={idx} className="grid gap-2 md:grid-cols-12">
            <input
              value={r.item}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...next[idx], item: e.target.value };
                onChange(next);
              }}
              placeholder="Item (e.g., Delivery Terms)"
              className="md:col-span-5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            />
            <input
              value={r.value}
              onChange={(e) => {
                const next = [...rows];
                next[idx] = { ...next[idx], value: e.target.value };
                onChange(next);
              }}
              placeholder="Value (e.g., FOB Destination)"
              className="md:col-span-6 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
            />
            <button
              type="button"
              onClick={() => onChange(rows.filter((_, i) => i !== idx))}
              className="md:col-span-1 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-red-600 hover:bg-slate-50"
              title="Remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {error ? <div className="mt-2 text-xs font-semibold text-red-600">{error}</div> : null}
    </div>
  );
}

export default function DetailsForm({
  doc,
  initialValues,
  isBusy,
  onUploadLease,
  onSubmit,
  onCancel,
  subleaseCreated,
  canContinue,
  continueHint,
}: {
  doc?: SubLeaseEntity;
  initialValues?: SubLeaseDetailsForm & {
    leaseFile?: File | null;
    floorPlanFile?: File | null;
    miscellaneousItems?: { item: string; value: string }[];
  };
  isBusy: boolean;

  onUploadLease: (args: { baseLeaseId: string; leaseFile: File | null }) => Promise<void>;
  onSubmit: (values: any, formik: FormikProps<any>) => Promise<void>;
  onCancel: () => void;

  subleaseCreated: boolean;
  canContinue: boolean;
  continueHint?: string;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const floorPlanRef = useRef<HTMLInputElement | null>(null);

  const leaseList = useAppSelector((s) => (s as any).lease?.leaseList);
  const leases: any[] = leaseList?.my_lease ?? [];

  const [uploadError, setUploadError] = useState<string>("");

  const defaults = useMemo(
    () => ({
      baseLeaseId: "",
      landlordConsentRequired: false,
      subLeaseLegalEntity: "",
      suiteUnit: "",
      floor: "",
      squareFootage: "",
      subLeaseStart: "",
      subLeaseEnd: "",
      monthlyRent: "",
      escalation: "",
      camPassThrough: "",
      utilitiesAllocation: "",
      profitShare: "",
      permittedUse: "",
      includeStandardInsuranceClause: true,
      minimumLiability: "",
      additionalInsuredRequired: false,
      floorPlanFile: null,
      miscellaneousItems: [{ item: "Delivery Terms", value: "FOB Destination" }],
contacts: {
  tenant: { name: "", email: "", phone: "" },
  landlord: { name: "", email: "", phone: "" },
  subTenant: { name: "", email: "", phone: "" },
},

    }),
    []
  );

  // ✅ IMPORTANT: memoize initial values, otherwise reinitialize can fight typing
  const formInitialValues = useMemo(
    () => ({
      ...defaults,
      ...(initialValues || {}),
      leaseFile: null, // local-only
    }),
    [defaults, initialValues]
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <Formik
        key={doc?.id || "new"}
        // ✅ Only allow reinitialize after we have a doc id (prevents reset while typing)
        enableReinitialize={!!doc?.id}
        validateOnMount
        validationSchema={subLeaseDetailsSchema}
        initialValues={formInitialValues}
        onSubmit={async (values, helpers) => onSubmit(values, helpers as any)}
      >
        {(formik) => {
          const hasBaseLease = Boolean(formik.values.baseLeaseId);
          const hasFile = Boolean(formik.values.leaseFile);

          const selectDisabled = hasFile || subleaseCreated;
          const filePickDisabled = hasBaseLease || subleaseCreated;

          // Upload activates if dropdown selected OR file picked
          const canUploadLease = !subleaseCreated && (hasBaseLease || hasFile);

          const handleSelectChange: React.ChangeEventHandler<HTMLSelectElement> = (e) => {
            const val = e.target.value;
            setUploadError("");
            formik.setFieldValue("baseLeaseId", val);

            if (val) {
              formik.setFieldValue("leaseFile", null);
              if (fileRef.current) fileRef.current.value = "";
            }
          };

          const handleFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
            const f = e.target.files?.[0] ?? null;
            e.target.value = "";

            setUploadError("");

            if (f && !isPdf(f)) {
              formik.setFieldValue("leaseFile", null);
              setUploadError("Only PDF files are allowed.");
              return;
            }

            formik.setFieldValue("leaseFile", f);
            if (f) formik.setFieldValue("baseLeaseId", "");
          };

          const removeLeaseFile = () => {
            setUploadError("");
            formik.setFieldValue("leaseFile", null);
            if (fileRef.current) fileRef.current.value = "";
          };

          const pickFloorPlan = () => floorPlanRef.current?.click();

          const onFloorPlanChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
            const f = e.target.files?.[0] ?? null;
            e.target.value = "";

            if (f && !isPdf(f)) {
              formik.setFieldValue("floorPlanFile", null);
              formik.setFieldError("floorPlanFile", "Floor plan must be a PDF");
              return;
            }

            formik.setFieldValue("floorPlanFile", f);
          };

          const removeFloorPlan = () => {
            formik.setFieldValue("floorPlanFile", null);
            if (floorPlanRef.current) floorPlanRef.current.value = "";
          };

          const uploadLease = async () => {
            setUploadError("");

            if (!canUploadLease) {
              setUploadError("Please select a base lease or choose a PDF file.");
              return;
            }

            if (formik.values.leaseFile && !isPdf(formik.values.leaseFile)) {
              setUploadError("Only PDF files are allowed.");
              return;
            }

            await onUploadLease({
              baseLeaseId: formik.values.baseLeaseId,
              leaseFile: formik.values.leaseFile || null,
            });
          };

          const miscErr = fieldError(formik as any, "miscellaneousItems") as any;

          const submitDisabled = !subleaseCreated || !canContinue || !formik.isValid || isBusy;
          // const submitDisabled = false;

          return (
            <Form className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <div className={labelClass}>Base lease</div>
                  <select
                    name="baseLeaseId"
                    value={formik.values.baseLeaseId}
                    onChange={handleSelectChange}
                    onBlur={formik.handleBlur}
                    className={`${inputClass} ${selectDisabled ? "opacity-50 cursor-not-allowed" : ""}`}
                    disabled={selectDisabled}
                  >
                    <option value="">Select a base lease</option>
                    {leases.map((l) => (
                      <option key={l?._id} value={l?.lease_id}>
                        {l?.lease_title || "Lease"} — {l?.property_address || l?.propertyAddress || ""}
                      </option>
                    ))}
                  </select>

                  {fieldError(formik as any, "baseLeaseId") ? (
                    <div className={errorClass}>{fieldError(formik as any, "baseLeaseId")}</div>
                  ) : null}

                  <div className="mt-1 text-xs text-slate-500">
                    Select from executed leases (context loads after Upload).
                  </div>
                </div>

                <TextInput
                  formik={formik as any}
                  name={"subLeaseLegalEntity"}
                  label="Sub-lease legal entity"
                  placeholder="BluePeak Logistics Inc."
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px w-full bg-slate-200" />
                <div className="text-xs font-semibold text-slate-500">OR</div>
                <div className="h-px w-full bg-slate-200" />
              </div>

              {/* Upload lease PDF */}
              <div className={`rounded-lg border border-slate-200 bg-white p-3 text-center ${filePickDisabled ? "opacity-50 cursor-not-allowed" : ""}`}>
                <div className="text-xs font-semibold text-slate-600">Upload Lease (PDF)</div>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={filePickDisabled}
                />

                {!hasFile ? (
                  <button
                    type="button"
                    disabled={filePickDisabled}
                    onClick={() => !filePickDisabled && fileRef.current?.click()}
                    className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload size={16} />
                    Choose PDF
                  </button>
                ) : (
                  <div className="mt-2 flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-medium text-slate-700 break-all">{formik.values.leaseFile?.name}</p>
                    <button
                      type="button"
                      onClick={removeLeaseFile}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      <X size={14} /> Remove File
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={!canUploadLease || isBusy}
                  onClick={uploadLease}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Upload
                </button>

                {uploadError ? <div className="mt-2 text-xs font-semibold text-red-600">{uploadError}</div> : null}

                {!subleaseCreated ? (
                  <div className="mt-2 text-xs text-slate-500">Upload creates the sublease on server and loads lease context.</div>
                ) : (
                  <div className="mt-2 text-xs text-emerald-600 font-semibold">Sublease created ✓</div>
                )}
              </div>

              {/* Contacts */}
              <div className="space-y-4">
<ContactRoleSection formik={formik as any} role="tenant" />
<ContactRoleSection formik={formik as any} role="landlord" />
<ContactRoleSection formik={formik as any} role="subTenant" />

              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextInput formik={formik as any} name="suiteUnit" label="Suite / unit" placeholder="Suite 400" />
                <TextInput formik={formik as any} name="floor" label="Floor (optional)" placeholder="Floor 4" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextInput formik={formik as any} name="squareFootage" label="Square footage" placeholder="5200" type="number"/>

                {/* Floor plan PDF */}
                <div>
                  <div className={labelClass}>Floor plan (PDF)</div>
                  <input
                    ref={floorPlanRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={onFloorPlanChange}
                  />

                  {!formik.values.floorPlanFile ? (
                    <button
                      type="button"
                      onClick={pickFloorPlan}
                      className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Upload size={16} />
                      Upload PDF floor plan
                    </button>
                  ) : (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <span className="min-w-0 break-all text-xs text-slate-700">{formik.values.floorPlanFile.name}</span>
                      <button
                        type="button"
                        onClick={removeFloorPlan}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                      >
                        <X size={14} /> Remove
                      </button>
                    </div>
                  )}

                  {fieldError(formik as any, "floorPlanFile") ? (
                    <div className={errorClass}>{fieldError(formik as any, "floorPlanFile")}</div>
                  ) : null}
                </div>
              </div>

              {/* Dates */}
              <div className="grid gap-4 md:grid-cols-2">
                <DateInput
                  formik={formik as any}
                  name="subLeaseStart"
                  label="Sub-lease start"
                  onValueChange={(start) => {
                    const end = formik.values.subLeaseEnd;
                    if (start && end && end < start) formik.setFieldValue("subLeaseEnd", start);
                  }}
                />
                <DateInput formik={formik as any} name="subLeaseEnd" label="Sub-lease end" />
              </div>

              {/* Economics */}
              <div className="grid gap-4 md:grid-cols-2">
                <TextInput formik={formik as any} name="monthlyRent" label="Monthly Rent (USD)" placeholder="9750" />
                <TextInput formik={formik as any} name="escalation" label="Escalation" placeholder="3% annually" type="number" />
              </div>

              <TextArea formik={formik as any} name="camPassThrough" label="CAM / operating pass-through" />
              <TextArea formik={formik as any} name="utilitiesAllocation" label="Utilities allocation" />
              <TextArea formik={formik as any} name="profitShare" label="Profit share / overage (optional)" />
              <TextArea formik={formik as any} name="permittedUse" label="Permitted use" />

              {/* Misc */}
              <MiscItemsEditor
                value={formik.values.miscellaneousItems || [{ item: "", value: "" }]}
                onChange={(next) => formik.setFieldValue("miscellaneousItems", next)}
                error={typeof miscErr === "string" ? miscErr : undefined}
              />

              {/* Insurance */}
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <SectionTitle>Include standard insurance clause</SectionTitle>
                  <button
                    type="button"
                    onClick={() =>
                      formik.setFieldValue("includeStandardInsuranceClause", !formik.values.includeStandardInsuranceClause)
                    }
                    className={`h-5 w-10 rounded-full p-0.5 transition ${
                      formik.values.includeStandardInsuranceClause ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white transition ${
                        formik.values.includeStandardInsuranceClause ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <TextInput formik={formik as any} name="minimumLiability" label="Minimum liability" />

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      name="additionalInsuredRequired"
                      checked={!!formik.values.additionalInsuredRequired}
                      onChange={(e) => formik.setFieldValue("additionalInsuredRequired", e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span className="text-sm text-slate-700">Additional insured required</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <FormActions
                onCancel={onCancel}
                submitting={formik.isSubmitting || isBusy}
                disabled={submitDisabled}
                helperText={
                  !subleaseCreated
                    ? "Upload a base lease/file first."
                    : !canContinue
                      ? continueHint
                      : !formik.isValid
                        ? "Please fix validation errors to continue."
                        : continueHint
                }
              />
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
