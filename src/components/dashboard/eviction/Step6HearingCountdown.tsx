/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  submitEvictionStep6NewAsync,
} from "@/services/evicton/asyncthunk";

import { LoadingOverlay } from "@/components/loaders/overlayloader";
import Toast from "@/components/Toast";

interface Step6HearingCountdownProps {
  onNext: () => void;
  onBack: () => void;
}

type EvictionApi = {
  _id?: string;
  eviction_id?: string;
  id?: string;
  status?: string;

  remaining_days_for_hearing?: number | string | null;
  is_remaining_days_for_hearing?: boolean | null;
  is_remaining_days_of_hearing?: boolean | null;
};

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const toNumberSafe = (v: unknown, fallback = 0) => {
  if (v === null || v === undefined || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const pickEviction = (raw: unknown): EvictionApi | null => {
  if (!raw) return null;
  const r = raw as any;
  return (r?.data?.evictions ??
    r?.data?.eviction ??
    r?.evictions ??
    r?.eviction ??
    r) as EvictionApi;
};

const getCountdownState = (eviction: EvictionApi | null) => {
  const remainingDays = Math.max(
    0,
    toNumberSafe(eviction?.remaining_days_for_hearing, 0)
  );

  const isHearingCountdownCompleted = Boolean(
    eviction?.is_remaining_days_for_hearing ??
    eviction?.is_remaining_days_of_hearing ??
    remainingDays === 0
  );

  return {
    remainingDays,
    isHearingCountdownCompleted,
  };
};

export const Step6HearingCountdown: React.FC<Step6HearingCountdownProps> = ({
  onNext,
  // onBack,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { currentEviction, loading, error } = useAppSelector(
    (s) => s.eviction
  ) as any;

  const eviction = useMemo(() => pickEviction(currentEviction), [currentEviction]);

  const evictionId = useMemo(() => {
    return (
      eviction?.eviction_id ||
      eviction?._id ||
      eviction?.id ||
      getParam(router.query.eviction_id) ||
      getParam(router.query.id)
    );
  }, [eviction, router.query.eviction_id, router.query.id]);

  const [remainingDays, setRemainingDays] = useState<number>(0);
  const [isHearingCountdownCompleted, setIsHearingCountdownCompleted] =
    useState<boolean>(false);

  useEffect(() => {
    if (!evictionId) return;
    dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  useEffect(() => {
    const state = getCountdownState(eviction);
    setRemainingDays(state.remainingDays);
    setIsHearingCountdownCompleted(state.isHearingCountdownCompleted);
  }, [eviction]);

  const handleNext = useCallback(async () => {
    if (!evictionId) return;

    if (isHearingCountdownCompleted) {
      Toast.fire("Hearing timer is not completed");
      return;
    }

    const result = await dispatch(
      submitEvictionStep6NewAsync({
        eviction_id: evictionId,
      }) as any
    );

    if (submitEvictionStep6NewAsync.fulfilled.match(result)) {
      onNext();
    }
  }, [dispatch, evictionId, isHearingCountdownCompleted, onNext]);

  const isProceedDisabled =
    isHearingCountdownCompleted === true

  if (loading?.getEvictionById) {
    return (
      <div className="w-full mx-auto p-8">
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Hearing Countdown
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Monitor the remaining days for hearing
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
              <h3 className="text-sm font-medium text-blue-900">
                Hearing Timer Active
              </h3>
              <p className="text-3xl font-bold text-blue-900 mt-2">
                {remainingDays} {remainingDays === 1 ? "day" : "days"}
              </p>
              <p className="text-sm text-blue-700 mt-1">
                remaining for hearing
              </p>
            </div>
          </div>
        </div>

        {isHearingCountdownCompleted ? (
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
                  Hearing waiting period is complete. You can proceed to the next
                  step.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.981-1.742 2.981H4.42c-1.53 0-2.492-1.647-1.743-2.98l5.58-9.92zM11 13a1 1 0 10-2 0 1 1 0 002 0zm-1-6a1 1 0 00-1 1v3a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  You cannot proceed until{" "}
                  <strong>remaining_days_for_hearing</strong> becomes{" "}
                  <strong>0</strong> and hearing countdown is completed.
                </p>
              </div>
            </div>
          </div>
        )}

        {error?.getEvictionById && (
          <div className="mt-6 text-sm text-red-600">
            {error.getEvictionById}
          </div>
        )}

        {error?.submitStep6New && (
          <div className="mt-3 text-sm text-red-600">
            {error.submitStep6New}
          </div>
        )}
      </div>

      <div className="flex justify-between mt-6">
        {/* <button
          onClick={onBack}
          disabled={loading?.submitStep6New}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-60"
        >
          Back
        </button> */}

        <button
          onClick={handleNext}
          disabled={isProceedDisabled}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading?.submitStep6New ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>
    </div>
  );
};

export default Step6HearingCountdown;