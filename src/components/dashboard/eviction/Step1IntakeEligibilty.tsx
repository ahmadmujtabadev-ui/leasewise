// components/eviction/Step1IntakeEligibility.tsx

import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { submitEvictionStep1Async } from '@/services/evicton/asyncthunk';
import { EvictionReason } from '@/services/evicton/endpoints';
import React, { useState, ChangeEvent } from 'react';


interface Step1IntakeEligibilityProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step1IntakeEligibility: React.FC<Step1IntakeEligibilityProps> = ({
  onNext,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction } = useAppSelector((state) => state.eviction);

  const [formData, setFormData] = useState({
    title: '',
    juridiction: '',
    county: '',
    eviction_reason: '',
    event_date: '',
    addition_notes: '',
    base_lease_id: '',
  });

  const [leaseFile, setLeaseFile] = useState<File | null>(null);
  const [supportingDocs, setSupportingDocs] = useState<File[]>([]);
  const [showNotEligible, setShowNotEligible] = useState(false);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLeaseFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLeaseFile(e.target.files[0]);
    }
  };

  const handleSupportingDocsChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSupportingDocs(Array.from(e.target.files));
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.juridiction || !formData.county || 
        !formData.eviction_reason || !formData.event_date) {
      return;
    }

    const result = await dispatch(
      submitEvictionStep1Async({
        ...formData,
        lease_file: leaseFile || undefined,
        supporting_documents: supportingDocs.length > 0 ? supportingDocs : undefined,
      })
    );

    if (submitEvictionStep1Async.fulfilled.match(result)) {
      const eligibilityStatus = result.payload?.step_1_data?.eligibility_status;
      if (eligibilityStatus === false) {
        setShowNotEligible(true);
      } else {
        onNext();
      }
    }
  };

  return (
    <DashboardLayout>
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Intake & Eligibility</h2>
        <p className="text-sm text-gray-600 mb-6">
          Upload lease documents and verify eligibility for eviction
        </p>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jurisdiction <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="juridiction"
                value={formData.juridiction}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter jurisdiction"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              County <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="county"
              value={formData.county}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter county"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Lease Agreement
            </label>
            <div className="flex items-center justify-between px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
              <span className="text-sm text-gray-500">
                {leaseFile ? leaseFile.name : 'No file chosen'}
              </span>
              <label className="cursor-pointer">
                <input
                  type="file"
                  onChange={handleLeaseFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                />
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Eviction <span className="text-red-500">*</span>
              </label>
              <select
                name="eviction_reason"
                value={formData.eviction_reason}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select reason</option>
                <option value={EvictionReason.NON_PAYMENT}>Non-payment of Rent</option>
                <option value={EvictionReason.ILLEGAL_ACTIVITY}>Illegal Activity</option>
                <option value={EvictionReason.HOLDOVER_TENANT}>Holdover Tenant</option>
                <option value={EvictionReason.OTHER}>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="dd-mm-yyyy"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supporting Documents
            </label>
            <input
              type="file"
              multiple
              onChange={handleSupportingDocsChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              accept=".pdf,.doc,.docx,.jpg,.png"
            />
            {supportingDocs.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {supportingDocs.length} file(s) selected
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              name="addition_notes"
              value={formData.addition_notes}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Provide any additional context or details..."
            />
          </div>
        </div>

        {showNotEligible && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Not Eligible</h3>
                <p className="text-sm text-red-700 mt-1">
                  This case does not meet the eligibility requirements. Please review the lease
                  terms and consult with legal counsel before proceeding.
                </p>
              </div>
            </div>
          </div>
        )}

        {error.submitStep1 && (
          <div className="mt-6 text-sm text-red-600">{error.submitStep1}</div>
        )}
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading.submitStep1}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading.submitStep1 ? 'Submitting...' : 'Next'}
        </button>
      </div>
    </div>
    </DashboardLayout>
  );
};