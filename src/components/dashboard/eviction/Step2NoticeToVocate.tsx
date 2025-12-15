// components/eviction/Step2NoticeToVacate.tsx

import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { submitEvictionStep2Async } from '@/services/evicton/asyncthunk';
import { DeliveryMethod } from '@/services/evicton/endpoints';
import React, { useState, ChangeEvent } from 'react';


interface Step2NoticeToVacateProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step2NoticeToVacate: React.FC<Step2NoticeToVacateProps> = ({
  onNext,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction } = useAppSelector((state) => state.eviction);

  console.log("currentaCurrect", currentEviction)
  const [formData, setFormData] = useState({
    landlord_name: 'John Doe',
    tenant_name: 'Jane Smith',
    landlord_email: '',
    tenant_email: '',
    property_address: '123 Main St, City, State 12345',
    service_address: '456 Oak Ave, City, State 12345',
    delivery_method: '',
    rent_a_mailbox: false,
    days: 7,
    court_venue: '',
    verify_tel_court_number: false,
    verify_court_vanue: false,
    date: '',
  });

  const [proofOfService, setProofOfService] = useState<File | null>(null);
  const [validationError, setValidationError] = useState('');

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDeliveryMethodChange = (method: DeliveryMethod) => {
    setFormData((prev) => ({ ...prev, delivery_method: method }));
  };

  const handleProofFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofOfService(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    setValidationError('');

    // if (!formData.verify_tel_court_number) {
    //   setValidationError('Please verify the court phone number before proceeding.');
    //   return;
    // }

    if (!formData.verify_court_vanue) {
      setValidationError('Please verify the court venue before proceeding.');
      return;
    }

    if (!formData.delivery_method) {
      setValidationError('Please select a delivery method.');
      return;
    }

    if (!proofOfService) {
      setValidationError('Please upload proof of service.');
      return;
    }

    if (!currentEviction.eviction_id) {
      setValidationError('No eviction record found.');
      return;
    }

    const result = await dispatch(
      submitEvictionStep2Async({
        eviction_id: currentEviction.eviction_id,
        ...formData,
        proof_of_service: proofOfService,
      })
    );

    if (submitEvictionStep2Async.fulfilled.match(result)) {
      onNext();
    }
  };

  return (
    <DashboardLayout>
    <div className="mw-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Notice to Vacate</h2>
        <p className="text-sm text-gray-600 mb-6">
          Prepare and serve the notice to vacate to the tenant
        </p>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landlord Name
              </label>
              <input
                type="text"
                name="landlord_name"
                value={formData.landlord_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenant Name
              </label>
              <input
                type="text"
                name="tenant_name"
                value={formData.tenant_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Jane Smith"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landlord Email
              </label>
              <input
                type="email"
                name="landlord_email"
                value={formData.landlord_email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="landlord@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenant Email
              </label>
              <input
                type="email"
                name="tenant_email"
                value={formData.tenant_email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="tenant@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property Address
            </label>
            <input
              type="text"
              name="property_address"
              value={formData.property_address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123 Main St, City, State 12345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Address (if different)
            </label>
            <input
              type="text"
              name="service_address"
              value={formData.service_address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="456 Oak Ave, City, State 12345"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notice Period (Days)
              </label>
              <input
                type="number"
                name="days"
                value={formData.days}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notice Served Date
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Delivery Methods <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {Object.values(DeliveryMethod).map((method) => (
                <label key={method} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.delivery_method === method}
                    onChange={() => handleDeliveryMethodChange(method)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Proof of Service <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center justify-between px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
              <span className="text-sm text-gray-500">
                {proofOfService ? proofOfService.name : 'No file chosen'}
              </span>
              <label className="cursor-pointer">
                <input
                  type="file"
                  onChange={handleProofFileChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.png"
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Court Venue
            </label>
            <input
              type="text"
              name="court_venue"
              value={formData.court_venue}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter court venue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rent a Mailbox?
            </label>
            <select
              name="rent_a_mailbox"
              value={formData.rent_a_mailbox ? 'true' : 'false'}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  rent_a_mailbox: e.target.value === 'true',
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-200">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="verify_tel_court_number"
                checked={formData.verify_tel_court_number}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                I have verified the court phone number
              </span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                name="verify_court_vanue"
                checked={formData.verify_court_vanue}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                I have verified the court venue
              </span>
            </label>
          </div>
        </div>

        {validationError && (
          <div className="mt-6 text-sm text-red-600">{validationError}</div>
        )}

        {error.submitStep2 && (
          <div className="mt-6 text-sm text-red-600">{error.submitStep2}</div>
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
          disabled={loading.submitStep2}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading.submitStep2 ? 'Submitting...' : 'Next'}
        </button>
      </div>
    </div>
    </DashboardLayout>
  );
};