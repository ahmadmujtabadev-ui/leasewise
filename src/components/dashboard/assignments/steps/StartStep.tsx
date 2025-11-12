// components/dashboard/assignments/steps/StartStep.tsx
import React from 'react';
import { Field, useFormikContext } from 'formik';
import { AssignmentFormValues, DepositHandlingOption } from '@/types/assignments';
import { BASE_LEASE_OPTIONS, DEPOSIT_HANDLING_OPTIONS } from '@/constants/assignmentFormData';

const inputBase =
  'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
const selectBase = inputBase;
const textAreaBase =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';

export const StartStep: React.FC<{ values: AssignmentFormValues }> = ({ values }) => {
  const { setFieldValue } = useFormikContext<AssignmentFormValues>();

// components/dashboard/assignments/steps/StartStep.tsx (only the handler changed)
const handleBaseLeaseSelect = (leaseId: string) => {
  setFieldValue('baseLease.leaseId', leaseId);

  const lease = BASE_LEASE_OPTIONS.find((l) => l?.id === leaseId);
  if (lease) {
    const m = lease.meta;
    setFieldValue('context.property', m.property || lease.title);  // ← was title onlyf
    setFieldValue('context.term', m.term);
    setFieldValue('context.rent', m.rent);
    setFieldValue('context.deposit', m.deposit);
    setFieldValue('context.assignmentClause', m.assignmentClause);
    setFieldValue('context.reminders', m.reminders || []);
    setFieldValue('context.riskFlags', m.riskFlags || []);         // ← store for right panel
    // Use the same boolean the UI pill expects
    setFieldValue('landlordConsentRequired', m.requiresLandlordConsent ?? true);
    setFieldValue('requiresLandlordConsent', m.requiresLandlordConsent ?? true);
  }
};


  const handleDepositHandling = (opt: DepositHandlingOption) => {
    setFieldValue('assignmentStructure.depositHandling', opt);
  };

  return (
    <div className="space-y-8">
      {/* Base lease */}
      <section>
        <h3 className="text-[15px] font-semibold mb-3">Base lease</h3>

        <div className="grid gap-4">
          <div>
            <label className="block text-[13px] text-gray-700 mb-1">Select base lease</label>
            <select
              value={values.baseLease.leaseId || ''}
              onChange={(e) => handleBaseLeaseSelect(e.target.value)}
              className={selectBase}
            >
              <option value="" disabled>
                Select a lease...
              </option>
              {BASE_LEASE_OPTIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          {/* OR with thin dividers */}
          <div className="flex items-center gap-3 my-1">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-[12px] text-gray-500">OR</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <div>
            <label className="block text-[13px] text-gray-700 mb-1">Upload lease</label>
            <input
              type="file"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0] || null;
                setFieldValue('baseLease.uploadFile', file);
              }}
              className={inputBase}
            />
          </div>
        </div>
      </section>

      {/* Assignee details */}
      <section>
        <h3 className="text-[15px] font-semibold mb-3">Assignee Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[13px] text-gray-700 mb-1">Assignee legal name</label>
            <Field name="assignee.legalName" className={inputBase} />
          </div>
          <div>
            <label className="block text-[13px] text-gray-700 mb-1">Primary contact</label>
            <Field name="assignee.primaryContact" className={inputBase} />
          </div>

          <div className="relative">
            <label className="block text-[13px] text-gray-700 mb-1">Contact email</label>
            <Field name="assignee.email" type="email" className={`${inputBase} pr-10`} />
            <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
              {/* mail icon */}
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
            <label className="block text-[13px] text-gray-700 mb-1">Contact phone</label>
            <Field name="assignee.phone" className={inputBase} />
          </div>
        </div>
      </section>

      {/* Assignment Structure */}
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
              {/* calendar icon */}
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
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Consent & Attachments */}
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

          <div>
            <label className="block text-[13px] text-gray-700 mb-1">
              Attachments (comma-separated file names)
            </label>
            <Field
              name="attachments.list"
              as="textarea"
              rows={2}
              className={textAreaBase}
              placeholder="BluePeak Financials FY 2024.pdf, KYC Package.zip"
            />
          </div>

          <div className="rounded-md border border-gray-300 p-4 text-[14px] text-gray-600">
            <div className="mb-2">Drag &amp; drop financials, guarantor letters, KYC here (demo only)</div>
            <input
              type="file"
              multiple
              onChange={(e) => {
                const files = Array.from(e.currentTarget.files || []).map((f) => f.name);
                const existing = values.attachments.list?.trim();
                const merged = [existing, files.join(', ')].filter(Boolean).join(', ');
                setFieldValue('attachments.list', merged);
              }}
              className="block"
            />
          </div>
        </div>
      </section>

      {/* The bottom actions are provided by your FormNavigation; keep Cancel here for parity */}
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
