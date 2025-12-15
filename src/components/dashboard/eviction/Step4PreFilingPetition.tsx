// components/eviction/Step4PreFilingPetition.tsx

import { DashboardLayout } from '@/components/layouts';
import { useAppSelector } from '@/hooks/hooks';
import React, { useState } from 'react';

interface Step4PreFilingPetitionProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step4PreFilingPetition: React.FC<Step4PreFilingPetitionProps> = ({
  onNext,
  onBack,
}) => {
  const { currentEviction } = useAppSelector((state) => state.eviction);
  
  const [courtVenue, setCourtVenue] = useState('');
  const [confirmSubmission, setConfirmSubmission] = useState(false);

  const handleNext = () => {
    if (confirmSubmission && courtVenue) {
      onNext();
    }
  };

  const landlordName = currentEviction?.step_2_data?.landlord_name || '[Name]';
  const tenantName = currentEviction?.step_2_data?.tenant_name || '[Name]';
  const propertyAddress = currentEviction?.step_2_data?.property_address || '[Address]';
  const evictionReason = currentEviction?.eviction_reason || '[Reason]';

  return (
    <DashboardLayout>
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Eviction Petition</h2>
        <p className="text-sm text-gray-600 mb-6">
          Review the auto-drafted petition and select court venue
        </p>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
          <div className="flex items-start mb-4">
            <svg
              className="w-5 h-5 text-gray-600 mr-2 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-base font-semibold text-gray-900">
              Eviction Petition Preview
            </h3>
          </div>

          <div className="bg-white border border-gray-300 rounded p-6 space-y-4">
            <h4 className="text-lg font-bold text-gray-900">PETITION FOR EVICTION</h4>
            
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Landlord:</span> {landlordName}
              </p>
              <p>
                <span className="font-medium">Tenant:</span> {tenantName}
              </p>
              <p>
                <span className="font-medium">Property:</span> {propertyAddress}
              </p>
              <p>
                <span className="font-medium">Reason:</span> {evictionReason}
              </p>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600 italic">
                [Full petition document would be displayed here with all legal language and details]
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Court Venue <span className="text-red-500">*</span>
            </label>
            <select
              value={courtVenue}
              onChange={(e) => setCourtVenue(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select court venue</option>
              <option value="county_court_1">County Court - District 1</option>
              <option value="county_court_2">County Court - District 2</option>
              <option value="circuit_court">Circuit Court</option>
              <option value="municipal_court">Municipal Court</option>
            </select>
          </div>

          <div className="flex items-start pt-4">
            <input
              type="checkbox"
              id="confirm_submission"
              checked={confirmSubmission}
              onChange={(e) => setConfirmSubmission(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
            />
            <label
              htmlFor="confirm_submission"
              className="ml-2 text-sm text-gray-700"
            >
              Did you confirm with the court prior to this submission?
            </label>
          </div>
        </div>

        {!confirmSubmission && courtVenue && (
          <div className="mt-4 text-sm text-amber-600">
            Please confirm with the court before proceeding.
          </div>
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
          onClick={handleNext}
          disabled={!confirmSubmission || !courtVenue}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          Next
        </button>
      </div>
    </div>
    </DashboardLayout>
  );
};

// Pa$$w0rd!