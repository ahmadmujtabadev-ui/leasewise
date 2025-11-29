import React, { useEffect, useState } from 'react';
import { Field, useFormikContext } from 'formik';
import { AssignmentFormValues, DepositHandlingOption } from '@/types/assignments';
import { DEPOSIT_HANDLING_OPTIONS } from '@/constants/assignmentFormData';
import { LoggedInUser } from '@/services/dashboard/asyncThunk';
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';

const inputBase =
  'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
const selectBase = inputBase;
const textAreaBase =
  'w-full rounded-md border border-gray-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

interface StartStepProps {
  loggedInUser: LoggedInUser | null;
}

export const StartStep: React.FC<StartStepProps> = ({ loggedInUser }) => {

  const dispatch = useAppDispatch();

  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const [userRole, setUserRole] = useState<'assignor' | 'assignee' | ''>('');
  // const [leaseOptions, setLeaseOptions] = useState<BaseLeaseOption[]>(BASE_LEASE_OPTIONS);
  // const [leasesLoading, setLeasesLoading] = useState(false);
    const { leaseList: leases } = useAppSelector((s) => s.lease);
    console.log("leaseList", leases)

  useEffect(() => {
    dispatch(getUserLeasesAsync());
  }, [dispatch]);

  const handleBaseLeaseSelect = (leaseId: string) => {
    setFieldValue('baseLease.leaseId', leaseId);

    // const lease = leaseOptions.find((l) => l?.id === leaseId);
    // if (lease) {
    //   const m = lease.meta;
    //   setFieldValue('context.property', m.property || lease.title);
    //   setFieldValue('context.term', m.term);
    //   setFieldValue('context.rent', m.rent);
    //   setFieldValue('context.deposit', m.deposit);
    //   setFieldValue('context.assignmentClause', m.assignmentClause);
    //   setFieldValue('context.reminders', m.reminders || []);
    //   setFieldValue('context.riskFlags', m.riskFlags || []);
    //   setFieldValue('landlordConsentRequired', m.requiresLandlordConsent ?? true);
    //   setFieldValue('requiresLandlordConsent', m.requiresLandlordConsent ?? true);
    // }
  };

  const handleDepositHandling = (opt: DepositHandlingOption) => {
    setFieldValue('assignmentStructure.depositHandling', opt);
  };

  const handleRoleSelection = (role: 'assignor' | 'assignee') => {
    setUserRole(role);
    setFieldValue('meta.userRole', role); // used later to compute payload.assignor = true/false

    if (loggedInUser?.role === 'tenant') {
      const userName = loggedInUser.name || '';
      const userEmail = loggedInUser.email || '';

      if (role === 'assignor') {
        // Existing tenant is Assignor
        setFieldValue('assignor.name', userName);
        setFieldValue('assignor.email', userEmail);
      } else {
        // New tenant is Assignee
        setFieldValue('assignee.legalName', userName);
        setFieldValue('assignee.email', userEmail);
      }
    }

    if (loggedInUser?.role === 'landlord') {
      const userName = loggedInUser.name || '';
      const userEmail = loggedInUser.email || '';
      // Logged-in landlord is the landlord on the lease
      setFieldValue('landlord.name', userName);
      setFieldValue('landlord.email', userEmail);
    }
  };

  return (
    <div className="space-y-8">
      {loggedInUser && (
        <section className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="space-y-3">
            {loggedInUser.role === 'tenant' && (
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
                      checked={userRole === 'assignor'}
                      onChange={() => handleRoleSelection('assignor')}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">Existing Tenant (Assignor)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignee"
                      checked={userRole === 'assignee'}
                      onChange={() => handleRoleSelection('assignee')}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">New Tenant (Assignee)</span>
                  </label>
                </div>
              </div>
            )}

            {loggedInUser.role === 'landlord' && (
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
                      checked={userRole === 'assignor'}
                      onChange={() => handleRoleSelection('assignor')}
                      className="h-4 w-4"
                    />
                    <span className="text-[14px]">Existing Landlord (Assignor)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="userRole"
                      value="assignee"
                      checked={userRole === 'assignee'}
                      onChange={() => handleRoleSelection('assignee')}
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
              value={values.baseLease.leaseId || ''}
              onChange={(e) => handleBaseLeaseSelect(e.target.value)}
              className={selectBase}
            >
              {/* <option value="" disabled>
                {leasesLoading ? 'Loading leases…' : 'Select a lease...'}
              </option> */}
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

      {/* Assignor / Assignee details (no contact/phone fields) */}
      {userRole === 'assignor' && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignor Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignor legal name
              </label>
              <Field
                name="assignor.name"
                className={inputBase}
                placeholder="Enter assignor name"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignor email
              </label>
              <Field
                name="assignor.email"
                type="email"
                className={inputBase}
                placeholder="assignor@example.com"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="assignor.addressLine"
                className={inputBase}
                placeholder="123 Main Street"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignor.city" className={inputBase} placeholder="New York" />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="assignor.state"
                className={selectBase}
              >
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

      {userRole === 'assignor' && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">
            Assignee Details
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignee legal name
              </label>
              <Field
                name="assignee.legalName"
                className={inputBase}
                placeholder="Enter assignee name"
              />
            </div>

            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignee email
              </label>
              <Field
                name="assignee.email"
                type="email"
                className={`${inputBase} pr-10`}
                placeholder="assignee@example.com"
              />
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
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="assignee.addressLine"
                className={inputBase}
                placeholder="456 Oak Avenue"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field
                name="assignee.city"
                className={inputBase}
                placeholder="Los Angeles"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="assignee.state"
                className={selectBase}
              >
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

      {userRole === 'assignee' && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignee Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignee legal name
              </label>
              <Field
                name="assignee.legalName"
                className={inputBase}
                placeholder="Enter assignee name"
              />
            </div>

            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignee email
              </label>
              <Field
                name="assignee.email"
                type="email"
                className={`${inputBase} pr-10`}
                placeholder="assignee@example.com"
              />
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
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="assignee.addressLine"
                className={inputBase}
                placeholder="456 Oak Avenue"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field
                name="assignee.city"
                className={inputBase}
                placeholder="Los Angeles"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="assignee.state"
                className={selectBase}
              >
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

      {userRole === 'assignee' && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">
            Assignor Details
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignor legal name
              </label>
              <Field
                name="assignor.name"
                className={inputBase}
                placeholder="Enter assignor name"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Assignor email
              </label>
              <Field
                name="assignor.email"
                type="email"
                className={inputBase}
                placeholder="assignor@example.com"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="assignor.addressLine"
                className={inputBase}
                placeholder="123 Main Street"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field name="assignor.city" className={inputBase} placeholder="New York" />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="assignor.state"
                className={selectBase}
              >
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
      {loggedInUser && loggedInUser.role === 'tenant' && userRole && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Landlord Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Landlord name
              </label>
              <Field
                name="landlord.name"
                className={inputBase}
                placeholder="Landlord name"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Landlord email
              </label>
              <Field
                name="landlord.email"
                type="email"
                className={inputBase}
                placeholder="landlord@example.com"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="landlord.addressLine"
                className={inputBase}
                placeholder="2336 Madison Avenue"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field
                name="landlord.city"
                className={inputBase}
                placeholder="Reynoldsburg"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="landlord.state"
                className={selectBase}
              >
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Zip code
              </label>
              <Field name="landlord.zipCode" className={inputBase} placeholder="43004" />
            </div>
          </div>
        </section>
      )}

      {/* Tenant details – shown for landlord users only */}
      {loggedInUser && loggedInUser.role === 'landlord' && userRole && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Tenant Details</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Tenant name
              </label>
              <Field
                name="tenant.name"
                className={inputBase}
                placeholder="Tenant name"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Tenant email
              </label>
              <Field
                name="tenant.email"
                type="email"
                className={inputBase}
                placeholder="tenant@example.com"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Address line
              </label>
              <Field
                name="tenant.addressLine"
                className={inputBase}
                placeholder="123 Main Street"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">City</label>
              <Field
                name="tenant.city"
                className={inputBase}
                placeholder="New York"
              />
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">State</label>
              <Field
                as="select"
                name="tenant.state"
                className={selectBase}
              >
                <option value="">Select State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Field>
            </div>
            <div>
              <label className="block text-[13px] text-gray-700 mb-1">
                Zip code
              </label>
              <Field name="tenant.zipCode" className={inputBase} placeholder="10001" />
            </div>
          </div>
        </section>
      )}

      {userRole && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Assignment Structure</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-[13px] text-gray-700 mb-1">
                Effective date
              </label>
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
              <label className="block text-[13px] text-gray-700 mb-1">
                Security Deposit handling
              </label>
              <select
                value={values.assignmentStructure.depositHandling}
                onChange={(e) =>
                  handleDepositHandling(e.target.value as DepositHandlingOption)
                }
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
      )}

      {userRole && (
        <section>
          <h3 className="text-[15px] font-semibold mb-3">Consent &amp; Attachments</h3>

          <div className="space-y-3">
            <label className="flex items-start gap-2 text-[14px]">
              <Field
                type="checkbox"
                name="requiresLandlordConsent"
                className="mt-1 h-4 w-4"
              />
              <span>
                Lease requires landlord consent. You can override if clause is ambiguous.
              </span>
            </label>

            <label className="flex items-start gap-2 text-[14px]">
              <Field
                type="checkbox"
                name="landlordConsentRequired"
                className="mt-1 h-4 w-4"
              />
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
              <div className="mb-2">
                Drag &amp; drop financials, guarantor letters, KYC here (demo only)
              </div>
              <input
                type="file"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files || []).map(
                    (f) => f.name
                  );
                  const existing = values.attachments.list?.trim();
                  const merged = [existing, files.join(', ')]
                    .filter(Boolean)
                    .join(', ');
                  setFieldValue('attachments.list', merged);
                }}
                className="block"
              />
            </div>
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
// import React, { useEffect, useState } from 'react';
// import { Field, useFormikContext } from 'formik';
// import { AssignmentFormValues, DepositHandlingOption } from '@/types/assignments';
// import { DEPOSIT_HANDLING_OPTIONS } from '@/constants/assignmentFormData';
// import { LoggedInUser } from '@/services/dashboard/asyncThunk';
// import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
// import { useAppDispatch, useAppSelector } from '@/hooks/hooks';

// const inputBase =
//   'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
// const selectBase = inputBase;
// const textAreaBase =
//   'w-full rounded-md border border-gray-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';

// interface StartStepProps {
//   loggedInUser: LoggedInUser | null;
// }

// export const StartStep: React.FC<StartStepProps> = ({ loggedInUser }) => {
//   console.log("logginuser", loggedInUser)

//   const dispatch = useAppDispatch();

//   const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
//   const [userRole, setUserRole] = useState<'assignor' | 'assignee' | ''>('');
//   // const [leaseOptions, setLeaseOptions] = useState<BaseLeaseOption[]>(BASE_LEASE_OPTIONS);
//   // const [leasesLoading, setLeasesLoading] = useState(false);
//     const { leaseList: leases } = useAppSelector((s) => s.lease);
//     console.log("leaseList", leases)

//   useEffect(() => {
//     dispatch(getUserLeasesAsync());
//   }, [dispatch]);

//   const handleBaseLeaseSelect = (leaseId: string) => {
//     setFieldValue('baseLease.leaseId', leaseId);

//     // const lease = leaseOptions.find((l) => l?.id === leaseId);
//     // if (lease) {
//     //   const m = lease.meta;
//     //   setFieldValue('context.property', m.property || lease.title);
//     //   setFieldValue('context.term', m.term);
//     //   setFieldValue('context.rent', m.rent);
//     //   setFieldValue('context.deposit', m.deposit);
//     //   setFieldValue('context.assignmentClause', m.assignmentClause);
//     //   setFieldValue('context.reminders', m.reminders || []);
//     //   setFieldValue('context.riskFlags', m.riskFlags || []);
//     //   setFieldValue('landlordConsentRequired', m.requiresLandlordConsent ?? true);
//     //   setFieldValue('requiresLandlordConsent', m.requiresLandlordConsent ?? true);
//     // }
//   };

//   const handleDepositHandling = (opt: DepositHandlingOption) => {
//     setFieldValue('assignmentStructure.depositHandling', opt);
//   };

//   const handleRoleSelection = (role: 'assignor' | 'assignee') => {
//     setUserRole(role);
//     setFieldValue('meta.userRole', role); // used later to compute payload.assignor = true/false

//     if (loggedInUser?.role === 'tenant') {
//       const userName = loggedInUser.name || '';
//       const userEmail = loggedInUser.email || '';

//       if (role === 'assignor') {
//         // Existing tenant is Assignor
//         setFieldValue('assignor.name', userName);
//         setFieldValue('assignor.email', userEmail);
//       } else {
//         // New tenant is Assignee
//         setFieldValue('assignee.legalName', userName);
//         setFieldValue('assignee.email', userEmail);
//       }
//     }

//     if (loggedInUser?.role === 'Landlord') {
//       const userName = loggedInUser.name || '';
//       const userEmail = loggedInUser.email || '';
//       // Logged-in landlord is the landlord on the lease
//       setFieldValue('landlord.name', userName);
//       setFieldValue('landlord.email', userEmail);
//     }
//   };

//   return (
//     <div className="space-y-8">
//       {loggedInUser && (
//         <section className="bg-blue-50 border border-blue-200 rounded-lg p-4">
//           <div className="space-y-3">
//             {loggedInUser.role === 'tenant' && (
//               <div className="space-y-2">
//                 <label className="block text-[13px] font-medium text-gray-700">
//                   Select Role:
//                 </label>
//                 <div className="flex gap-3">
//                   <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                       type="radio"
//                       name="userRole"
//                       value="assignor"
//                       checked={userRole === 'assignor'}
//                       onChange={() => handleRoleSelection('assignor')}
//                       className="h-4 w-4"
//                     />
//                     <span className="text-[14px]">Existing Tenant (Assignor)</span>
//                   </label>
//                   <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                       type="radio"
//                       name="userRole"
//                       value="assignee"
//                       checked={userRole === 'assignee'}
//                       onChange={() => handleRoleSelection('assignee')}
//                       className="h-4 w-4"
//                     />
//                     <span className="text-[14px]">New Tenant (Assignee)</span>
//                   </label>
//                 </div>
//               </div>
//             )}

//             {loggedInUser.role === 'landlord' && (
//               console.log("role",loggedInUser.role),
//               <div className="space-y-2">
//                 <label className="block text-[13px] font-medium text-gray-700">
//                   Select your role:
//                 </label>
//                 <div className="flex gap-3">
//                   <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                       type="radio"
//                       name="userRole"
//                       value="assignor"
//                       checked={userRole === 'assignor'}
//                       onChange={() => handleRoleSelection('assignor')}
//                       className="h-4 w-4"
//                     />
//                     <span className="text-[14px]">Existing Landlord (Assignor)</span>
//                   </label>
//                   <label className="flex items-center gap-2 cursor-pointer">
//                     <input
//                       type="radio"
//                       name="userRole"
//                       value="assignee"
//                       checked={userRole === 'assignee'}
//                       onChange={() => handleRoleSelection('assignee')}
//                       className="h-4 w-4"
//                     />
//                     <span className="text-[14px]">New Landlord (Assignee)</span>
//                   </label>
//                 </div>
//               </div>
//             )}
//           </div>
//         </section>
//       )}

//       {/* Base lease */}
//       <section>
//         <h3 className="text-[15px] font-semibold mb-3">Base lease</h3>

//         <div className="grid gap-4">
//           <div>
//             <label className="block text-[13px] text-gray-700 mb-1">
//               Select base lease
//             </label>
//             <select
//               value={values.baseLease.leaseId || ''}
//               onChange={(e) => handleBaseLeaseSelect(e.target.value)}
//               className={selectBase}
//             >
//               {/* <option value="" disabled>
//                 {leasesLoading ? 'Loading leases…' : 'Select a lease...'}
//               </option> */}
//               {leases?.my_lease.map((l) => (
//                 <option key={l.lease_id} value={l.lease_id}>
//                   {l.lease_title}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="flex items-center gap-3 my-1">
//             <span className="h-px flex-1 bg-gray-200" />
//             <span className="text-[12px] text-gray-500">OR</span>
//             <span className="h-px flex-1 bg-gray-200" />
//           </div>

//           <div>
//             <label className="block text-[13px] text-gray-700 mb-1">Upload lease</label>
//             <input
//               type="file"
//               onChange={(e) => {
//                 const file = e.currentTarget.files?.[0] || null;
//                 setFieldValue('baseLease.uploadFile', file);
//               }}
//               className={inputBase}
//             />
//           </div>
//         </div>
//       </section>

//       {/* Assignor / Assignee details (no contact/phone fields) */}
//       {userRole === 'assignor' && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">Assignor Details</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignor legal name
//               </label>
//               <Field
//                 name="assignor.name"
//                 className={inputBase}
//                 placeholder="Enter assignor name"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignor email
//               </label>
//               <Field
//                 name="assignor.email"
//                 type="email"
//                 className={inputBase}
//                 placeholder="assignor@example.com"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Address line
//               </label>
//               <Field
//                 name="assignor.addressLine"
//                 className={inputBase}
//                 placeholder="123 Main Street"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">City</label>
//               <Field name="assignor.city" className={inputBase} placeholder="New York" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">State</label>
//               <Field name="assignor.state" className={inputBase} placeholder="NY" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
//               <Field name="assignor.zipCode" className={inputBase} placeholder="10001" />
//             </div>
//           </div>
//         </section>
//       )}

//       {userRole === 'assignor' && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">
//             Assignee Details
//           </h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignee legal name
//               </label>
//               <Field
//                 name="assignee.legalName"
//                 className={inputBase}
//                 placeholder="Enter assignee name"
//               />
//             </div>

//             <div className="relative">
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignee email
//               </label>
//               <Field
//                 name="assignee.email"
//                 type="email"
//                 className={`${inputBase} pr-10`}
//                 placeholder="assignee@example.com"
//               />
//               <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
//                   <path
//                     d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 0l8 6 8-6"
//                     stroke="currentColor"
//                     strokeWidth="1.5"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                 </svg>
//               </span>
//             </div>

//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Address line
//               </label>
//               <Field
//                 name="assignee.addressLine"
//                 className={inputBase}
//                 placeholder="456 Oak Avenue"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">City</label>
//               <Field
//                 name="assignee.city"
//                 className={inputBase}
//                 placeholder="Los Angeles"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">State</label>
//               <Field name="assignee.state" className={inputBase} placeholder="CA" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
//               <Field name="assignee.zipCode" className={inputBase} placeholder="90001" />
//             </div>
//           </div>
//         </section>
//       )}

//       {userRole === 'assignee' && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">Assignee Details</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignee legal name
//               </label>
//               <Field
//                 name="assignee.legalName"
//                 className={inputBase}
//                 placeholder="Enter assignee name"
//               />
//             </div>

//             <div className="relative">
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignee email
//               </label>
//               <Field
//                 name="assignee.email"
//                 type="email"
//                 className={`${inputBase} pr-10`}
//                 placeholder="assignee@example.com"
//               />
//               <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
//                   <path
//                     d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 0l8 6 8-6"
//                     stroke="currentColor"
//                     strokeWidth="1.5"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                 </svg>
//               </span>
//             </div>

//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Address line
//               </label>
//               <Field
//                 name="assignee.addressLine"
//                 className={inputBase}
//                 placeholder="456 Oak Avenue"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">City</label>
//               <Field
//                 name="assignee.city"
//                 className={inputBase}
//                 placeholder="Los Angeles"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">State</label>
//               <Field name="assignee.state" className={inputBase} placeholder="CA" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
//               <Field name="assignee.zipCode" className={inputBase} placeholder="90001" />
//             </div>
//           </div>
//         </section>
//       )}

//       {userRole === 'assignee' && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">
//             Assignor Details
//           </h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignor legal name
//               </label>
//               <Field
//                 name="assignor.name"
//                 className={inputBase}
//                 placeholder="Enter assignor name"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Assignor email
//               </label>
//               <Field
//                 name="assignor.email"
//                 type="email"
//                 className={inputBase}
//                 placeholder="assignor@example.com"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Address line
//               </label>
//               <Field
//                 name="assignor.addressLine"
//                 className={inputBase}
//                 placeholder="123 Main Street"
//               />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">City</label>
//               <Field name="assignor.city" className={inputBase} placeholder="New York" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">State</label>
//               <Field name="assignor.state" className={inputBase} placeholder="NY" />
//             </div>
//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">Zip code</label>
//               <Field name="assignor.zipCode" className={inputBase} placeholder="10001" />
//             </div>
//           </div>
//         </section>
//       )}

//       {/* Landlord details – shown for tenant users and landlord users */}
//       {loggedInUser &&
//         (loggedInUser.role === 'tenant' || loggedInUser.role === 'landlord') &&
//         userRole && (
//           <section>
//             <h3 className="text-[15px] font-semibold mb-3">Landlord Details</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">
//                   Landlord name
//                 </label>
//                 <Field
//                   name="landlord.name"
//                   className={inputBase}
//                   placeholder="Landlord name"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">
//                   Landlord email
//                 </label>
//                 <Field
//                   name="landlord.email"
//                   type="email"
//                   className={inputBase}
//                   placeholder="landlord@example.com"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">
//                   Address line
//                 </label>
//                 <Field
//                   name="landlord.addressLine"
//                   className={inputBase}
//                   placeholder="2336 Madison Avenue"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">City</label>
//                 <Field
//                   name="landlord.city"
//                   className={inputBase}
//                   placeholder="Reynoldsburg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">State</label>
//                 <Field name="landlord.state" className={inputBase} placeholder="OH" />
//               </div>
//               <div>
//                 <label className="block text-[13px] text-gray-700 mb-1">
//                   Zip code
//                 </label>
//                 <Field name="landlord.zipCode" className={inputBase} placeholder="43004" />
//               </div>
//             </div>
//           </section>
//         )}

//       {userRole && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">Assignment Structure</h3>
//           <div className="grid md:grid-cols-2 gap-4">
//             <div className="relative">
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Effective date
//               </label>
//               <Field
//                 name="assignmentStructure.effectiveDate"
//                 type="date"
//                 placeholder="dd-mm-yyyy"
//                 className={`${inputBase} pr-10`}
//               />
//               <span className="pointer-events-none absolute right-3 top-9 -translate-y-1/2 text-gray-400">
//                 <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
//                   <path
//                     d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
//                     stroke="currentColor"
//                     strokeWidth="1.6"
//                     strokeLinecap="round"
//                   />
//                 </svg>
//               </span>
//             </div>

//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Security Deposit handling
//               </label>
//               <select
//                 value={values.assignmentStructure.depositHandling}
//                 onChange={(e) =>
//                   handleDepositHandling(e.target.value as DepositHandlingOption)
//                 }
//                 className={selectBase}
//               >
//                 {DEPOSIT_HANDLING_OPTIONS.map((o) => (
//                   <option key={o.value} value={o.value}>
//                     {o.label}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//         </section>
//       )}

//       {userRole && (
//         <section>
//           <h3 className="text-[15px] font-semibold mb-3">Consent &amp; Attachments</h3>

//           <div className="space-y-3">
//             <label className="flex items-start gap-2 text-[14px]">
//               <Field
//                 type="checkbox"
//                 name="requiresLandlordConsent"
//                 className="mt-1 h-4 w-4"
//               />
//               <span>
//                 Lease requires landlord consent. You can override if clause is ambiguous.
//               </span>
//             </label>

//             <label className="flex items-start gap-2 text-[14px]">
//               <Field
//                 type="checkbox"
//                 name="landlordConsentRequired"
//                 className="mt-1 h-4 w-4"
//               />
//               <span>Landlord consent required</span>
//             </label>

//             <div>
//               <label className="block text-[13px] text-gray-700 mb-1">
//                 Attachments (comma-separated file names)
//               </label>
//               <Field
//                 name="attachments.list"
//                 as="textarea"
//                 rows={2}
//                 className={textAreaBase}
//                 placeholder="BluePeak Financials FY 2024.pdf, KYC Package.zip"
//               />
//             </div>

//             <div className="rounded-md border border-gray-300 p-4 text-[14px] text-gray-600">
//               <div className="mb-2">
//                 Drag &amp; drop financials, guarantor letters, KYC here (demo only)
//               </div>
//               <input
//                 type="file"
//                 multiple
//                 onChange={(e) => {
//                   const files = Array.from(e.currentTarget.files || []).map(
//                     (f) => f.name
//                   );
//                   const existing = values.attachments.list?.trim();
//                   const merged = [existing, files.join(', ')]
//                     .filter(Boolean)
//                     .join(', ');
//                   setFieldValue('attachments.list', merged);
//                 }}
//                 className="block"
//               />
//             </div>
//           </div>
//         </section>
//       )}

//       <div className="flex justify-between pt-2">
//         <button
//           type="button"
//           onClick={() => window.history.back()}
//           className="px-4 h-10 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// };
