/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Formik, Form, type FormikProps } from "formik";
import { useRouter } from "next/router";
import { Building2, Shield, Upload } from "lucide-react";
import { nanoid } from "@reduxjs/toolkit";

import Stepper from "@/components/subLease/Stepper";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import { subLeaseDetailsSchema } from "@/validations/subLease.validation";
import type { SubLeaseEntity, SubLeaseDetailsForm } from "@/types/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

const NEW_DRAFT_ID_KEY = "aiFair:subLease:newDraftId";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const labelClass = "text-xs font-medium text-slate-600";
const errorClass = "mt-1 text-xs font-medium text-red-600";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="text-sm font-semibold text-slate-900">{children}</div>;
}

function SegmentedYesNo({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center rounded-lg bg-slate-100 p-1">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
          !value ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
        }`}
      >
        No
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
          value ? "bg-blue-600 text-white shadow-sm" : "text-slate-600"
        }`}
      >
        Yes
      </button>
    </div>
  );
}

const makeEmptyEntity = (id: string): SubLeaseEntity => {
  const now = new Date().toISOString();

  const details: SubLeaseDetailsForm = {
    baseLeaseId: "",
    baseLeaseLabel: "",
    propertyAddress: "123 Main Street Suite 400 Downtown",
    baseTermStart: "2022-03-01",
    baseTermEnd: "2027-02-27",
    baseRent: 8500,
    baseDeposit: 15000,
    subLeaseClause:
      "Tenant may sublet with landlord consent; consent shall not be unreasonably withheld for financially qualified sub-lease.",
    useRestrictions:
      "Use limited to retail showroom, office, and storage. Hazardous materials, restaurants, and medical uses prohibited.",

    landlordConsentRequired: true,
    subLeaseLegalEntity: "",

    uploadedLeaseName: "",

    contactName: "",
    contactEmail: "",
    contactPhone: "",

    suiteUnit: "",
    floor: "",
    squareFootage: "",
    floorPlanRef: "",

    subLeaseStart: "",
    subLeaseEnd: "",

    monthlyRent: "",
    escalation: "",

    camPassThrough: "",
    utilitiesAllocation: "",
    profitShare: "",
    permittedUse: "",

    includeStandardInsuranceClause: true,
    minimumLiability: "$2,000,000 combined single limit",
    additionalInsuredRequired: true,

    landlordConsentAttachment: null,
    additionalAttachmentName: "",
  };

  return {
    id,
    title: "Sub-lease • Suite 400 → BluePeak Logistics Inc.",
    status: "Draft",
    step: "details",
    createdAt: now,
    updatedAt: now,
    details,
    draft: { templateVersion: 1, draftText: "", variables: {} },
    signature: {
      signers: [],
      remindersEnabled: true,
      reminderEveryDays: 3,
      envelopeStatus: "Not sent",
    },
    executed: { auditTrail: [] },
    requester: { name: "BluePeak Logistics Inc.", email: "jamie@bluepeaklogistics.com" },
  };
};

// ---------- small helpers ----------
function fieldError<T extends Record<string, any>>(formik: FormikProps<T>, name: keyof T) {
  const touched = formik.touched[name];
  const err = formik.errors[name];
  return touched && err ? String(err) : "";
}

function TextInput<T extends Record<string, any>>({
  formik,
  name,
  label,
  placeholder,
  type = "text",
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  placeholder?: string;
  type?: string;
}) {
  const err = fieldError(formik, name);
  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={String(name)}
        type={type}
        value={(formik.values[name] ?? "") }
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}

function TextArea<T extends Record<string, any>>({
  formik,
  name,
  label,
  placeholder,
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  placeholder?: string;
}) {
  const err = fieldError(formik, name);
  return (
    <div>
      <div className={labelClass}>{label}</div>
      <textarea
        name={String(name)}
        value={(formik.values[name] ?? "") }
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        placeholder={placeholder}
        className={`${inputClass} min-h-[80px]`}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );

}

function DateInput<T extends Record<string, any>>({
  formik,
  name,
  label,
  min,
  max,
  onValueChange,
}: {
  formik: FormikProps<T>;
  name: keyof T;
  label: string;
  min?: string; // YYYY-MM-DD
  max?: string; // YYYY-MM-DD
  onValueChange?: (v: string) => void;
}) {
  const err = fieldError(formik, name);

  return (
    <div>
      <div className={labelClass}>{label}</div>
      <input
        name={String(name)}
        type="date"
        value={(formik.values[name] ?? "") as string}
        min={min}
        max={max}
        onChange={(e) => {
          const v = e.target.value; // "" or "YYYY-MM-DD"
          formik.setFieldValue(String(name), v);
          onValueChange?.(v);
        }}
        onBlur={formik.handleBlur}
        className={inputClass}
      />
      {err ? <div className={errorClass}>{err}</div> : null}
    </div>
  );
}


export default function SubLeaseNewPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { entities, isLoading } = useAppSelector((s) => s.subLease);

  const [draftId, setDraftId] = useState<string>("");
  const [doc, setDoc] = useState<SubLeaseEntity | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const existing = window.localStorage.getItem(NEW_DRAFT_ID_KEY);
    const id = existing || nanoid();
    window.localStorage.setItem(NEW_DRAFT_ID_KEY, id);
    setDraftId(id);
  }, []);

  useEffect(() => {
    if (!draftId) return;

    (async () => {
      setBooting(true);
      try {
        const loaded = await dispatch(getSubLeaseThunk({ id: draftId }) ).unwrap();
        setDoc(loaded);
      } catch {
        const created = makeEmptyEntity(draftId);
        const saved = await dispatch(upsertSubLeaseThunk({ entity: created }) ).unwrap();
        setDoc(saved);
      } finally {
        setBooting(false);
      }
    })();
  }, [draftId, dispatch]);

  const storeEntity = draftId ? entities[draftId] : undefined;
  useEffect(() => {
    if (storeEntity) setDoc(storeEntity);
  }, [storeEntity]);

  const initialValues = useMemo(() => doc?.details, [doc]);

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading || booting} />

      {!doc || !initialValues ? (
        <div className="p-6">Preparing draft...</div>
      ) : (
        <div className="p-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h1 className="text-[18px] font-semibold text-slate-900">New Sub-lease</h1>
            <p className="mt-1 text-sm text-slate-500">
              Collect scope, economics, and consent requirements. AI can draft your first version from the master lease.
            </p>

            <Stepper active="details" />

            <div className="grid gap-4 lg:grid-cols-12">
              {/* LEFT */}
              <div className="lg:col-span-3">
                <div className="rounded-xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-200 p-4">
                    <div className="flex items-center gap-2">
                      <Building2 size={16} className="text-slate-500" />
                      <div>
                        <div className="text-sm font-semibold text-slate-900">Lease Context</div>
                        <div className="text-xs text-slate-500">Pulled from the executed lease</div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2 text-sm">
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Property</span>
                        <span className="font-medium text-slate-900 text-right">
                          {initialValues.propertyAddress}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Term</span>
                        <span className="font-medium text-slate-900">
                          {initialValues.baseTermStart} → {initialValues.baseTermEnd}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Rent</span>
                        <span className="font-medium text-slate-900">${initialValues.baseRent}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>Deposit</span>
                        <span className="font-medium text-slate-900">${initialValues.baseDeposit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <div className="text-sm font-semibold text-slate-900">Sub-lease clause</div>
                      <div className="mt-1 text-sm text-slate-600">{initialValues.subLeaseClause}</div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <div className="text-sm font-semibold text-slate-900">Use restrictions</div>
                      <div className="mt-1 text-sm text-slate-600">{initialValues.useRestrictions}</div>
                    </div>

                    {initialValues.landlordConsentRequired && (
                      <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Landlord consent required
                      </span>
                    )}

                    <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <Shield size={16} className="text-slate-500" />
                        <div className="text-sm font-semibold text-slate-900">Insurance Summary</div>
                      </div>

                      <div className="mt-2 text-sm text-slate-600">
                        <div>
                          Minimum liability:{" "}
                          <span className="font-medium text-slate-900">{initialValues.minimumLiability}</span>
                        </div>
                        <div>
                          Additional insured required:{" "}
                          <span className="font-medium text-slate-900">
                            {initialValues.additionalInsuredRequired ? "Yes" : "No"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-white p-3">
                      <div className="text-sm font-semibold text-slate-900">Attachments</div>
                      <button
                        type="button"
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        onClick={() => alert("Later: upload to API; for now metadata only")}
                      >
                        <Upload size={16} />
                        Upload
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="lg:col-span-9">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <Formik
                    key={doc.id}
                    initialValues={initialValues}
                    validationSchema={subLeaseDetailsSchema}
                    onSubmit={async (values) => {
                      const updated: SubLeaseEntity = {
                        ...doc,
                        title: values.suiteUnit
                          ? `Sub-lease • ${values.suiteUnit} → ${values.subLeaseLegalEntity || "Sub-tenant"}`
                          : doc.title,
                        details: values,
                        status: "Draft",
                        step: "draft",
                        updatedAt: new Date().toISOString(),
                      };

                      dispatch(patchSubLease({ id: updated.id, patch: updated }));
                      dispatch(setStep({ id: updated.id, step: "draft" }));
                      dispatch(setStatus({ id: updated.id, status: "Draft" }));

                      await dispatch(upsertSubLeaseThunk({ entity: updated }) ).unwrap();

                      if (typeof window !== "undefined") window.localStorage.removeItem(NEW_DRAFT_ID_KEY);
                      router.push(subLeaseRoutes.draft(updated.id));
                    }}
                  >
                    {(formik) => (
                      <Form className="space-y-4">
                        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="text-sm font-semibold text-slate-900">Landlord consent required?</div>
                            <div className="mt-1 text-xs text-slate-500">
                              Detected from clause but you can override if ambiguous.
                            </div>
                          </div>

                          <SegmentedYesNo
                            value={formik.values.landlordConsentRequired}
                            onChange={(v) => formik.setFieldValue("landlordConsentRequired", v)}
                          />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <div className={labelClass}>Base lease</div>
                            <select
                              name="baseLeaseId"
                              value={formik.values.baseLeaseId}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              className={inputClass}
                            >
                              <option value="">Acme Retail LLC at 123 Main Street Suite 400</option>
                              <option value="L-2024-001">Acme Retail LLC at 123 Main Street Suite 400</option>
                              <option value="L-2024-002">Acme Retail LLC at 456 Market Street</option>
                            </select>
                            <div className="mt-1 text-xs text-slate-500">Only executed leases are shown.</div>
                            {fieldError(formik , "baseLeaseId") ? (
                              <div className={errorClass}>{fieldError(formik , "baseLeaseId")}</div>
                            ) : null}
                          </div>

                          <TextInput
                            formik={formik }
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

                        <div className="rounded-lg border border-slate-200 bg-white p-3 text-center">
                          <div className="text-xs font-semibold text-slate-600">Upload Lease</div>
                          <button
                            type="button"
                            className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            onClick={() => alert("Later: upload to API; for now metadata only")}
                          >
                            <Upload size={16} />
                            Upload Lease
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <TextInput formik={formik } name={"contactName"} label="Contact name" placeholder="Jamie Collins" />
                          <TextInput formik={formik } name={"contactEmail"} label="Contact email" placeholder="jamie@bluepeaklogistics.com" />
                        </div>

                        <TextInput
                          formik={formik }
                          name={"contactPhone"}
                          label="Contact phone (optional)"
                          placeholder="+1 (415) 555-0138"
                        />

                        <div className="grid gap-4 md:grid-cols-2">
                          <TextInput formik={formik } name={"suiteUnit"} label="Suite / unit" placeholder="Suite 400" />
                          <TextInput formik={formik } name={"floor"} label="Floor (optional)" placeholder="Floor 4" />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <TextInput formik={formik } name={"squareFootage"} label="Square footage" placeholder="5200" />
                          <TextInput formik={formik } name={"floorPlanRef"} label="Floor plan URL or upload reference" placeholder="/sublease-suite-400-floor-plan.jpg" />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
  <DateInput
    formik={formik}
    name={"subLeaseStart"}
    label="Sub-lease start"
    min={formik.values.baseTermStart || undefined}
    max={formik.values.baseTermEnd || undefined}
    onValueChange={(start) => {
      // If end is set and start moves after it, bump end to match start
      const end = formik.values.subLeaseEnd;
      if (start && end && end < start) {
        formik.setFieldValue("subLeaseEnd", start);
      }
    }}
  />

  <DateInput
    formik={formik}
    name={"subLeaseEnd"}
    label="Sub-lease end"
    min={formik.values.subLeaseStart || formik.values.baseTermStart || undefined}
    max={formik.values.baseTermEnd || undefined}
  />
</div>


                        <div className="grid gap-4 md:grid-cols-2">
                          <TextInput formik={formik } name={"monthlyRent"} label="Monthly Rent (USD)" placeholder="9750" />
                          <TextInput formik={formik } name={"escalation"} label="Escalation" placeholder="3% annually" />
                        </div>

                        <TextArea formik={formik } name={"camPassThrough"} label="CAM / operating pass-through" placeholder="Pro-rata share based on subleased square footage" />
                        <TextArea formik={formik } name={"utilitiesAllocation"} label="Utilities allocation" placeholder="Pro-rata allocation; sub-meter once installed" />
                        <TextArea formik={formik } name={"profitShare"} label="Profit share / overage (optional)" placeholder="50% of sub-rent above base rent payable monthly" />
                        <TextArea formik={formik } name={"permittedUse"} label="Permitted use" placeholder="Logistics staging, order fulfillment, and office support functions." />

                        <div className="rounded-lg border border-slate-200 bg-white p-4">
                          <div className="flex items-center justify-between">
                            <SectionTitle>Include standard insurance clause</SectionTitle>
                            <button
                              type="button"
                              onClick={() =>
                                formik.setFieldValue(
                                  "includeStandardInsuranceClause",
                                  !formik.values.includeStandardInsuranceClause
                                )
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
                            <TextInput
                              formik={formik }
                              name={"minimumLiability"}
                              label="Minimum liability"
                              placeholder="$2,000,000 combined single limit"
                            />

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

                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            onClick={() => router.push(subLeaseRoutes.list())}
                          >
                            Cancel
                          </button>

                          <button
                            type="submit"
                            disabled={formik.isSubmitting || isLoading || booting}
                            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                          >
                            Continue to Draft
                          </button>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
