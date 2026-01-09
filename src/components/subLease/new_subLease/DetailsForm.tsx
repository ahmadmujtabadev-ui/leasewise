"use client";

import React from "react";
import { Formik, Form, type FormikProps } from "formik";
import { Upload } from "lucide-react";

import type { SubLeaseEntity, SubLeaseDetailsForm } from "@/types/subLease";
import { subLeaseDetailsSchema } from "@/validations/subLease.validation";

import { SectionTitle, SegmentedYesNo } from "./helpers";
import FormActions from "./FormActions";
import { DateInput, TextArea, TextInput, fieldError } from "./fields";
import { errorClass, inputClass, labelClass } from "./utils";

export default function DetailsForm({
  doc,
  initialValues,
  isBusy,
  onSubmit,
  onCancel,
}: {
  doc: SubLeaseEntity;
  initialValues: SubLeaseDetailsForm;
  isBusy: boolean;
  onSubmit: (values: SubLeaseDetailsForm, formik: FormikProps<SubLeaseDetailsForm>) => Promise<void>;
  onCancel: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <Formik
        key={doc.id}
        initialValues={initialValues}
        validationSchema={subLeaseDetailsSchema}
        onSubmit={async (values, helpers) => {
          await onSubmit(values, helpers as unknown as FormikProps<SubLeaseDetailsForm>);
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

                {fieldError(formik, "baseLeaseId") ? (
                  <div className={errorClass}>{fieldError(formik, "baseLeaseId")}</div>
                ) : null}
              </div>

              <TextInput
                formik={formik}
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
              <TextInput formik={formik} name={"contactName"} label="Contact name" placeholder="Jamie Collins" />
              <TextInput
                formik={formik}
                name={"contactEmail"}
                label="Contact email"
                placeholder="jamie@bluepeaklogistics.com"
              />
            </div>

            <TextInput
              formik={formik}
              name={"contactPhone"}
              label="Contact phone (optional)"
              placeholder="+1 (415) 555-0138"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextInput formik={formik} name={"suiteUnit"} label="Suite / unit" placeholder="Suite 400" />
              <TextInput formik={formik} name={"floor"} label="Floor (optional)" placeholder="Floor 4" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <TextInput formik={formik} name={"squareFootage"} label="Square footage" placeholder="5200" />
              <TextInput
                formik={formik}
                name={"floorPlanRef"}
                label="Floor plan URL or upload reference"
                placeholder="/sublease-suite-400-floor-plan.jpg"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <DateInput
                formik={formik}
                name={"subLeaseStart"}
                label="Sub-lease start"
                min={formik.values.baseTermStart || undefined}
                max={formik.values.baseTermEnd || undefined}
                onValueChange={(start) => {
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
              <TextInput formik={formik} name={"monthlyRent"} label="Monthly Rent (USD)" placeholder="9750" />
              <TextInput formik={formik} name={"escalation"} label="Escalation" placeholder="3% annually" />
            </div>

            <TextArea
              formik={formik}
              name={"camPassThrough"}
              label="CAM / operating pass-through"
              placeholder="Pro-rata share based on subleased square footage"
            />
            <TextArea
              formik={formik}
              name={"utilitiesAllocation"}
              label="Utilities allocation"
              placeholder="Pro-rata allocation; sub-meter once installed"
            />
            <TextArea
              formik={formik}
              name={"profitShare"}
              label="Profit share / overage (optional)"
              placeholder="50% of sub-rent above base rent payable monthly"
            />
            <TextArea
              formik={formik}
              name={"permittedUse"}
              label="Permitted use"
              placeholder="Logistics staging, order fulfillment, and office support functions."
            />

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <SectionTitle>Include standard insurance clause</SectionTitle>

                <button
                  type="button"
                  onClick={() =>
                    formik.setFieldValue(
                      "includeStandardInsuranceClause",
                      !formik.values.includeStandardInsuranceClause,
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
                  formik={formik}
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

            <FormActions onCancel={onCancel} submitting={formik.isSubmitting || isBusy} />
          </Form>
        )}
      </Formik>
    </div>
  );
}
