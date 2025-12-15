// components/eviction/Step3CureVacateTimer.tsx

import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { markEvictionCured } from '@/redux/slices/evictionSlice';
import { submitEvictionStep3Async } from '@/services/evicton/asyncthunk';
import React, { useEffect, useState } from 'react';

interface Step3CureVacateTimerProps {
  onNext: () => void;
  onBack: () => void;
}

export const Step3CureVacateTimer: React.FC<Step3CureVacateTimerProps> = ({
  onNext,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction, step3Data } = useAppSelector(
    (state) => state.eviction
  );

  const [countdownDays, setCountdownDays] = useState<number>(0);
  const [isCured, setIsCured] = useState(false);
  const [noticeServedDate, setNoticeServedDate] = useState<string>('');
  const [curePeriodEnd, setCurePeriodEnd] = useState<string>('');

  useEffect(() => {
    if (currentEviction?.step_2_data) {
      const { date, days } = currentEviction.step_2_data;
      
      if (date) {
        setNoticeServedDate(date);
        
        if (days) {
          const servedDate = new Date(date);
          const endDate = new Date(servedDate);
          endDate.setDate(endDate.getDate() + days);
          
          setCurePeriodEnd(endDate.toLocaleDateString('en-US'));
          
          const today = new Date();
          const diffTime = endDate.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          setCountdownDays(Math.max(0, diffDays));
        }
      }
    }

    if (step3Data?.countdown_days !== undefined) {
      setCountdownDays(step3Data.countdown_days);
    }

    if (currentEviction?.step_3_data?.is_cured) {
      setIsCured(true);
    }
  }, [currentEviction, step3Data]);

  const handleRecordCure = () => {
    setIsCured(true);
    dispatch(markEvictionCured());
  };

  const handleProceedToFiling = async () => {
    if (!currentEviction?.id) {
      return;
    }

    const result = await dispatch(
      submitEvictionStep3Async({
        eviction_id: currentEviction.id,
      })
    );

    if (submitEvictionStep3Async.fulfilled.match(result)) {
      onNext();
    }
  };

  const isProceedDisabled = countdownDays > 0 && !isCured;

  return (
    <DashboardLayout>
    <div className="max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Cure / Vacate Timer</h2>
        <p className="text-sm text-gray-600 mb-6">
          Monitor the tenant compliance period
        </p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-sm font-medium text-blue-900">Countdown Active</h3>
              <p className="text-3xl font-bold text-blue-900 mt-2">
                {countdownDays} {countdownDays === 1 ? 'day' : 'days'}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                remaining for tenant to cure violation or vacate the property
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 mb-8">
          <button
            onClick={handleRecordCure}
            disabled={isCured}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            {isCured ? 'Cure Recorded' : 'Record Cure'}
          </button>
          <button
            onClick={handleProceedToFiling}
            disabled={isProceedDisabled || loading.submitStep3}
            className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading.submitStep3 ? 'Processing...' : 'Proceed to Filing'}
          </button>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3"></span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Notice served: {noticeServedDate || '06/10/2025'}
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3"></span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Cure period ends: {curePeriodEnd || '13/10/2025'}
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-1.5 mr-3"></span>
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  Next action: File petition if no cure by deadline
                </p>
              </div>
            </li>
          </ul>
        </div>

        {isCured && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-800">
                  Cure has been recorded. The eviction process has been resolved.
                </p>
              </div>
            </div>
          </div>
        )}

        {error.submitStep3 && (
          <div className="mt-6 text-sm text-red-600">{error.submitStep3}</div>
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
          onClick={handleProceedToFiling}
          disabled={isProceedDisabled || loading.submitStep3}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading.submitStep3 ? 'Processing...' : 'Next'}
        </button>
      </div>
    </div>
    </DashboardLayout>
  );
};