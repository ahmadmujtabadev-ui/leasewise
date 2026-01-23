/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useRef, useState } from "react";
import { Formik, Form, type FormikProps } from "formik";

import type { SubLeaseEntity, SubLeaseDetailsForm } from "@/types/subLease";
import { useAppSelector } from "@/hooks/hooks";
import { subLeaseDetailsSchema } from "@/validations/subLease.validation";

import { SectionTitle } from "./helpers";
import FormActions from "./FormActions";
import { DateInput, TextArea, TextInput, fieldError } from "./fields";
import { errorClass, inputClass, labelClass } from "./utils";
import { ContactRoleSection } from "./ContactRoleSection";
import PdfDropField from "./PdfDropField";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";
import LandlordConsentUpload from "./LandlordConsentUpload";

const isPdf = (f: File | null) => {
  if (!f) return true;
  const name = (f.name || "").toLowerCase();
  const type = (f.type || "").toLowerCase();
  return type === "application/pdf" || name.endsWith(".pdf");
};

const toNumberOrUndef = (v: unknown) => {
  const s = String(v ?? "").trim();
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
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

  subleaseCreated: boolean;
  canContinue: boolean;
  continueHint?: string;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const floorPlanRef = useRef<HTMLInputElement | null>(null);

  const leaseList = useAppSelector((s) => (s as any).lease?.leaseList);
  const leases: any[] = leaseList?.my_lease ?? [];

  const [uploadError, setUploadError] = useState<string>("");

  // ✅ confirmation hook (used on "Submit Lease to Fetch Data")
  const { confirm, ConfirmModal } = useConfirmDeduction();

  // ✅ star for required fields (labels)
  const req = (label: string) => `${label} *`;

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

      floorPlanFile: null as File | null,
      miscellaneousItems: [] as { item: string; value: string }[],
      contacts: {
        tenant: { name: "", email: "", phone: "" },
        landlord: { name: "", email: "", phone: "" },
        subTenant: { name: "", email: "", phone: "" },
      },
    }),
    []
  );

  const formInitialValues = useMemo(
    () => ({
      ...defaults,
      ...(initialValues || {}),
      leaseFile: null as File | null,
    }),
    [defaults, initialValues]
  );

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
      {ConfirmModal}

      <Formik
        key={doc?.id || "new"}
        enableReinitialize={!!doc?.id}
        validateOnMount
        validationSchema={subLeaseDetailsSchema}
        initialValues={formInitialValues}
        onSubmit={async (values, helpers) => {
          // ✅ normalize a few numeric fields so backend doesn't receive random strings
          const normalized = {
            ...values,
            squareFootage: toNumberOrUndef(values.squareFootage),
            monthlyRent: toNumberOrUndef(values.monthlyRent),
            escalation: toNumberOrUndef(values.escalation),
            profitShare: toNumberOrUndef(values.profitShare),
          };

          return onSubmit(normalized, helpers as any);
        }}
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

          // ----------------------------
          // ✅ Lease PDF: picker + DnD
          // ----------------------------
          const pickLeasePdf = () => fileRef.current?.click();

          const setLeaseFile = (f: File | null) => {
            setUploadError("");

            if (f && !isPdf(f)) {
              formik.setFieldValue("leaseFile", null);
              setUploadError("Only PDF files are allowed.");
              return;
            }

            formik.setFieldValue("leaseFile", f);

            // if user picked/dropped a file, clear baseLeaseId (mutual exclusive)
            if (f) {
              formik.setFieldValue("baseLeaseId", "");
            }
          };

          const onLeaseFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
            const f = e.target.files?.[0] ?? null;
            e.target.value = ""; // allow same file again
            setLeaseFile(f);
          };

          const removeLeaseFile = () => {
            setUploadError("");
            formik.setFieldValue("leaseFile", null);
            if (fileRef.current) fileRef.current.value = "";
          };

          // ----------------------------
          // ✅ Floor plan: picker + DnD
          // ----------------------------
          const pickFloorPlan = () => floorPlanRef.current?.click();

          const setFloorPlanFile = (f: File | null) => {
            formik.setFieldError("floorPlanFile", "");

            if (f && !isPdf(f)) {
              formik.setFieldValue("floorPlanFile", null);
              formik.setFieldError("floorPlanFile", "Floor plan must be a PDF");
              return;
            }

            formik.setFieldValue("floorPlanFile", f);
            formik.setFieldTouched("floorPlanFile", true, true);
          };

          const onFloorPlanChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
            const f = e.target.files?.[0] ?? null;
            e.target.value = "";
            setFloorPlanFile(f);
          };

          const removeFloorPlan = () => {
            formik.setFieldValue("floorPlanFile", null);
            formik.setFieldError("floorPlanFile", "");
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

          return (
            <Form className="space-y-4">
              <div className="text-xs text-slate-500">
                Fields marked with <span className="font-semibold text-red-600">*</span> are required.
              </div>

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
                  label={req("Sub-lease legal entity")}
                  placeholder="BluePeak Logistics Inc."
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="h-px w-full bg-slate-200" />
                <div className="text-xs font-semibold text-slate-500">OR</div>
                <div className="h-px w-full bg-slate-200" />
              </div>

              {/* ✅ Upload lease PDF (Drag & Drop) */}
              <div
                className={`rounded-lg border border-slate-200 bg-white p-3 ${
                  filePickDisabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <div className="text-xs font-semibold text-slate-600 text-center">Upload Lease (PDF)</div>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={onLeaseFileChange}
                  disabled={filePickDisabled}
                />

                <div className="mt-2">
                  <PdfDropField
                    label=""
                    value={formik.values.leaseFile || null}
                    disabled={filePickDisabled}
                    hint="Drag & drop a PDF here, or click to browse."
                    error={uploadError || null}
                    onPickFile={pickLeasePdf}
                    onRemove={removeLeaseFile}
                    onDropFile={(file) => {
                      if (fileRef.current) fileRef.current.value = "";
                      setLeaseFile(file);
                    }}
                  />
                </div>

                {!subleaseCreated ? (
                  <div className="mt-2 text-xs text-slate-500 text-center">
                    Upload creates the sublease on server and loads lease context.
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-emerald-600 font-semibold text-center">
                    Sublease created ✓
                  </div>
                )}
              </div>

              {/* ✅ Confirm here (instead of Next) */}
              <button
                type="button"
                disabled={!canUploadLease || isBusy}
                onClick={async () => {
                  if (!canUploadLease || isBusy) return;

                  const ok = await confirm({
                    title: "Confirm before uploading",
                    description: (
                      <>
                        Uploading the lease will <span className="font-semibold">process your document</span> and may{" "}
                        <span className="font-semibold">deduct credits</span>. This action{" "}
                        <span className="font-semibold">cannot be undone</span>.
                      </>
                    ),
                    bullets: [
                      "Charges happen immediately when you continue.",
                      "Make sure you selected the correct lease/base lease.",
                      "This action cannot be reversed.",
                    ],
                    variant: "danger",
                    confirmText: "I agree, upload",
                  });

                  if (!ok) return;
                  await uploadLease();
                }}
                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Lease to Fetch Data
              </button>

              {/* ✅ Consent upload moved here (after submit lease button, before tenant section) */}
              {subleaseCreated ? (
                <div className="mt-4">
                  <LandlordConsentUpload doc={doc as any} />
                </div>
              ) : null}

              {/* Contacts */}
              <div className="space-y-4">
                <ContactRoleSection formik={formik as any} role="tenant" />
                <ContactRoleSection formik={formik as any} role="landlord" />
                <ContactRoleSection formik={formik as any} role="subTenant" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                  formik={formik as any}
                  name="suiteUnit"
                  label={req("Suite / unit")}
                  placeholder="Suite 400"
                />
                <TextInput formik={formik as any} name="floor" label="Floor (optional)" placeholder="Floor 4" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                  formik={formik as any}
                  name="squareFootage"
                  label={req("Square footage")}
                  placeholder="5200"
                  type="number"
                />

                <div>
                  <input
                    ref={floorPlanRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={onFloorPlanChange}
                  />

                  <PdfDropField
                    label="Floor plan (PDF)"
                    value={formik.values.floorPlanFile || null}
                    disabled={false}
                    hint="Drag & drop a PDF here, or click to browse."
                    error={(fieldError(formik as any, "floorPlanFile") as string) || null}
                    onPickFile={pickFloorPlan}
                    onRemove={removeFloorPlan}
                    onDropFile={(file) => {
                      if (floorPlanRef.current) floorPlanRef.current.value = "";
                      setFloorPlanFile(file);
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <DateInput
                  formik={formik as any}
                  name="subLeaseStart"
                  label={req("Sub-lease start")}
                  onValueChange={(start) => {
                    const end = formik.values.subLeaseEnd;
                    if (start && end && end < start) formik.setFieldValue("subLeaseEnd", start);
                  }}
                />
                <DateInput formik={formik as any} name="subLeaseEnd" label={req("Sub-lease end")} />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextInput
                  formik={formik as any}
                  name="monthlyRent"
                  label={req("Monthly Rent (USD)")}
                  placeholder="9750"
                  type="number"
                />

                <TextInput
                  formik={formik as any}
                  name="escalation"
                  label={req("Escalation")}
                  placeholder="3"
                  type="number"
                />
              </div>

              <TextArea formik={formik as any} name="camPassThrough" label="CAM / operating pass-through *" />
              <TextArea formik={formik as any} name="utilitiesAllocation" label="Utilities allocation *" />
              <TextInput
                formik={formik as any}
                name="profitShare"
                label="Profit share / overage (optional)"
                placeholder="e.g. 10 or 10.5"
                type="number"
              />
              <TextArea formik={formik as any} name="permittedUse" label="Permitted use *" />

              <MiscItemsEditor
                value={formik.values.miscellaneousItems || [{ item: "", value: "" }]}
                onChange={(next) => formik.setFieldValue("miscellaneousItems", next)}
                error={typeof miscErr === "string" ? miscErr : undefined}
              />

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <SectionTitle>Include standard insurance clause</SectionTitle>
                </div>

                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <TextInput
                    formik={formik as any}
                    name="minimumLiability"
                    label="Minimum liability (optional)"
                    placeholder="e.g., $1,000,000"
                  />

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      name="additionalInsuredRequired"
                      checked={Boolean(formik.values.additionalInsuredRequired)}
                      onChange={(e) => formik.setFieldValue("additionalInsuredRequired", e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span className="text-sm text-slate-700">Additional insured required (optional)</span>
                  </div>
                </div>
              </div>

              <FormActions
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
                onContinue={async () => {
                  if (submitDisabled) return;
                  await formik.submitForm();
                }}
              />
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
