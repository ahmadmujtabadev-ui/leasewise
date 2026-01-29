/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { downloadEstoppelAsync, getEstoppelByIdAsync } from '@/services/estoppel/asyncthunk';
import { DashboardLayout } from '@/components/layouts';
import { LoadingOverlay } from '@/components/loaders/overlayloader';
import EstoppelStepper from '@/components/dashboard/estoppels/wizard/EstoppelStepper';
import { useEstoppelStepFromRoute } from '@/hooks/useEstoppalRoute';
import { useRouter } from 'next/router';
import { useFeatureGate } from '@/hooks/useFeatureGate.ts';
import { FEATURE_IDS } from '@/constants/featureIds';

function Execute() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams();
  const estoppelId = params?.id as string;
  const currentStep = useEstoppelStepFromRoute();
  const gate = useFeatureGate(FEATURE_IDS.ESTOPPEL, {
    title: "Execute is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });
  const [isDownloadingEstoppel, setIsDownloadingEstoppel] = useState(false);
  const [isDownloadingCertificate, setIsDownloadingCertificate] = useState(false);
  const estoppelData = useSelector((state: any) => state.estoppel?.data?.estoppel);
  const gateReady = (gate as any).ready ?? true;

  useEffect(() => {
    if (!gateReady) return;

    if (!gate.allowed) {
      gate.requireAccess();
      router.replace("/dashboard/pages/estoppel");
    }
  }, [gateReady, gate.allowed, gate.requireAccess, router]);

  useEffect(() => {
    if (estoppelId) {
      dispatch(getEstoppelByIdAsync(estoppelId));
    }
  }, [estoppelId, dispatch]);

  const handleDownloadEstoppel = async () => {
    if (!estoppelId || isDownloadingEstoppel) return;

    setIsDownloadingEstoppel(true);
    try {
      const result = await dispatch(downloadEstoppelAsync({
        estoppel_id: estoppelId,
        certificate: false
      })).unwrap();

      if (result.download_url) {
        if (result.download_url.startsWith('http')) {
          window.open(result.download_url, '_blank');
        } else {
          const link = document.createElement('a');
          link.href = result.download_url;
          link.setAttribute('download', 'executed-estoppel.pdf');
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(result.download_url);
        }
      }
    } catch (error) {
      console.error('Error downloading estoppel:', error);
    } finally {
      setIsDownloadingEstoppel(false);
    }
  };

  const handleDownloadCertificate = async () => {
    if (!estoppelId || isDownloadingCertificate) return;

    setIsDownloadingCertificate(true);
    try {
      const result = await dispatch(downloadEstoppelAsync({
        estoppel_id: estoppelId,
        certificate: true
      })).unwrap();

      if (result.download_url) {
        if (result.download_url.startsWith('http')) {
          window.open(result.download_url, '_blank');
        } else {
          const link = document.createElement('a');
          link.href = result.download_url;
          link.setAttribute('download', 'certificate-of-completion.pdf');
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(result.download_url);
        }
      }
    } catch (error) {
      console.error('Error downloading certificate:', error);
      alert('Failed to download certificate. Please try again.');
    } finally {
      setIsDownloadingCertificate(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                d="M19 12H5M12 19l-7-7 7-7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </button>
        </div>
        <EstoppelStepper current={currentStep} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">


          <div className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Executed Estoppel (PDF)</h3>
            <button
              onClick={handleDownloadEstoppel}
              disabled={isDownloadingEstoppel}
              className="text-blue-600 hover:text-blue-800 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isDownloadingEstoppel ? <LoadingOverlay visible /> : 'Download'}
            </button>
          </div>

          {/* Certificate of Completion Card */}
          <div className="border border-gray-200  rounded-lg p-6 bg-white shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Certificate of Completion</h3>
            <button
              onClick={handleDownloadCertificate}
              disabled={isDownloadingCertificate}
              className="text-blue-600 hover:text-blue-800 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isDownloadingCertificate ? <LoadingOverlay visible /> : 'Download'}
            </button>
          </div>

          {/* Summary Card */}
          <div className="border border-gray-200  rounded-lg p-6 bg-white shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Requested by</span>
                <span className="font-medium capitalize">
                  {estoppelData?.Requested_by || 'Landlord'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Purpose</span>
                <span className="font-medium">{estoppelData?.Purpose || 'refinance'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Due date met</span>
                <span className="font-medium">Yes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Execute;