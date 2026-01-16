/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import {
  getEvictionByIdAsync,
  submitEvictionStep4Async,
  updatePetitionTextAsync,
  downloadPetitionAsync
} from '@/services/evicton/asyncthunk';
import { FilingMethod } from '@/services/evicton/endpoints';
import { LoadingOverlay } from '@/components/loaders/overlayloader';
import { clearReceipt } from '@/redux/slices/evictionSlice';

interface Step4PreFilingPetitionProps {
  onNext: () => void;
  onBack: () => void;
}

interface EvictionStep2Data {
  landlord_name?: string;
  tenant_name?: string;
  property_address?: string;
}

interface EvictionData {
  eviction_petition_html?: string;
}

interface CurrentEviction {
  step_2_data?: EvictionStep2Data;
  eviction_reason?: string;
  petition_url?: string;
  evictions?: EvictionData;
  eviction?: any
  eviction_petition_html: string
}

interface Petition {
  petition_text?: string;
}

interface EvictionState {
  currentEviction: CurrentEviction | null;
  loading: {
    getEvictionById: boolean;
    submitStep4: boolean;
    updatePetitionText: boolean;
    downloadPetition: boolean;
  };
  error: {
    getEvictionById: string | null;
    submitStep4: string | null;
    updatePetitionText: string | null;
    downloadPetition: string | null;
  };
  petition: Petition | null;

}

const PLACEHOLDER_NAME = '[Name]';
const PLACEHOLDER_ADDRESS = '[Address]';
const PLACEHOLDER_REASON = '[Reason]';

const plainTextToHtml = (text: string): string => {
  return text
    .split('\n')
    .map(line => `<p>${line || '<br>'}</p>`)
    .join('');
};

export const Step4PreFilingPetition: React.FC<Step4PreFilingPetitionProps> = ({
  onNext,
  onBack,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const currentEviction = useAppSelector((state) => (state.eviction as EvictionState).currentEviction);
  const loading = useAppSelector((state) => (state.eviction as EvictionState).loading);
  const error = useAppSelector((state) => (state.eviction as EvictionState).error);
  const petition = useAppSelector((state) => (state.eviction as EvictionState).petition);

  const [selectedFilingMethod, setSelectedFilingMethod] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedPetitionText, setEditedPetitionText] = useState('');
  console.log(editedPetitionText)
  const [plainTextForEdit, setPlainTextForEdit] = useState('');
  const [hasPetition, setHasPetition] = useState(false);

  const evictionId = router.query.eviction_id as string;

  useEffect(() => {
    if (evictionId) {
      dispatch(getEvictionByIdAsync(evictionId));
    }
  }, [evictionId, dispatch]);

  useEffect(() => {
    const petitionHtml = currentEviction?.evictions?.eviction_petition_html || currentEviction?.eviction?.eviction_petition_html || currentEviction?.eviction_petition_html;

    if (petitionHtml) {
      setHasPetition(true);
      setEditedPetitionText(petitionHtml);
    } else if (petition?.petition_text) {
      setHasPetition(true);
      setEditedPetitionText(petitionHtml || '');
    }
  }, [currentEviction, petition]);

  const evictionDetails = useMemo(() => ({
    landlordName: currentEviction?.step_2_data?.landlord_name || PLACEHOLDER_NAME,
    tenantName: currentEviction?.step_2_data?.tenant_name || PLACEHOLDER_NAME,
    propertyAddress: currentEviction?.step_2_data?.property_address || PLACEHOLDER_ADDRESS,
    evictionReason: currentEviction?.eviction_reason || PLACEHOLDER_REASON,
  }), [currentEviction]);

  const handleNextGeneratePetition = useCallback(async () => {
    if (!selectedFilingMethod || !evictionId) return;

    const result = await dispatch(
      submitEvictionStep4Async({
        eviction_id: evictionId,
        filling_method: selectedFilingMethod,
      })
    );
    clearReceipt()

    if (submitEvictionStep4Async.fulfilled.match(result)) {
      await dispatch(getEvictionByIdAsync(evictionId));
      setHasPetition(true);
      onNext();
    }
  }, [selectedFilingMethod, evictionId, dispatch, onNext]);

  const handleSavePetition = useCallback(async () => {
    if (!evictionId || !plainTextForEdit) return;

    const htmlContent = plainTextToHtml(plainTextForEdit);

    const result = await dispatch(
      updatePetitionTextAsync({
        eviction_id: evictionId,
        updated_petition_text: htmlContent,
      })
    );

    if (updatePetitionTextAsync.fulfilled.match(result)) {
      await dispatch(getEvictionByIdAsync(evictionId));
      setEditedPetitionText(htmlContent);
      setIsEditing(false);
    }
  }, [evictionId, plainTextForEdit, dispatch]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setPlainTextForEdit('');
  }, []);

  const handleDownloadPetition = useCallback(async () => {
    if (!evictionId) return;

    const result = await dispatch(
      downloadPetitionAsync({
        eviction_id: evictionId,
      })
    );

    if (downloadPetitionAsync.fulfilled.match(result)) {
      const petitionUrl = result.payload.petition_url || currentEviction?.petition_url;
      if (petitionUrl) {
        window.open(petitionUrl, '_blank');
      }
    }
  }, [evictionId, dispatch, currentEviction]);

  if (loading.getEvictionById) {
    return <LoadingOverlay visible />;
  }

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Eviction Petition</h2>
        <p className="text-sm text-gray-600 mb-6">
          {hasPetition ? 'Review and manage your petition' : 'Generate petition by selecting filing method'}
        </p>

        <div className="space-y-8">
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filing Methods</h3>
            <div className="space-y-3">
              {Object.values(FilingMethod).map((method) => (
                <label key={method} className="flex items-center">
                  <input
                    type="radio"
                    name="filing_method"
                    value={method}
                    checked={selectedFilingMethod === method}
                    onChange={(e) => setSelectedFilingMethod(e.target.value)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>
            {/* 
            <button
              onClick={handleGeneratePetition}
              disabled={!selectedFilingMethod || loading.submitStep4}
              className="mt-4 px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading.submitStep4 ? <LoadingOverlay visible /> : 'Generate Petition'}
            </button> */}

            {error.submitStep4 && (
              <div className="mt-4 text-sm text-red-600">{error.submitStep4}</div>
            )}
          </div>

          <div className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Eviction Petition Preview</h3>
              <div className="flex space-x-3">
                {!isEditing ? (
                  <button
                    onClick={handleDownloadPetition}
                    disabled={loading.downloadPetition || !hasPetition}
                    className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loading.downloadPetition ? <LoadingOverlay visible /> : 'Download'}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePetition}
                      disabled={loading.updatePetitionText}
                      className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {loading.updatePetitionText ? <LoadingOverlay visible /> : 'Save'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <div>
                <textarea
                  value={plainTextForEdit}
                  onChange={(e) => setPlainTextForEdit(e.target.value)}
                  rows={20}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder="Edit your petition text here..."
                />
                {error.updatePetitionText && (
                  <div className="mt-2 text-sm text-red-600">{error.updatePetitionText}</div>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                {editedPetitionText ? (
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: editedPetitionText,
                    }}
                  />
                ) : (
                  <div className="bg-white border border-gray-300 rounded p-6 space-y-4">
                    <h4 className="text-lg font-bold text-gray-900">PETITION FOR EVICTION</h4>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Landlord:</span> {evictionDetails.landlordName}
                      </p>
                      <p>
                        <span className="font-medium">Tenant:</span> {evictionDetails.tenantName}
                      </p>
                      <p>
                        <span className="font-medium">Property:</span> {evictionDetails.propertyAddress}
                      </p>
                      <p>
                        <span className="font-medium">Reason:</span> {evictionDetails.evictionReason}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-200 text-sm text-gray-600">
                      <p>Generate petition to see preview</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {error.downloadPetition && (
              <div className="mt-4 text-sm text-red-600">{error.downloadPetition}</div>
            )}
          </div>
        </div>

        {error.getEvictionById && (
          <div className="mt-6 text-sm text-red-600">{error.getEvictionById}</div>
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
          onClick={handleNextGeneratePetition}
          disabled={!selectedFilingMethod || loading.submitStep4}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep4 ? <LoadingOverlay visible/> :"Next"}
        </button>
      </div>
    </div>
  );
};