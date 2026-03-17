/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  cureAsync,
  getEvictionByIdAsync,
  submitEvictionStep3Async,
} from "@/services/evicton/asyncthunk";

import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useOverlayLoader } from "@/hooks/userOverlayloader";
import { LeaseProcessingOverlay } from "../lease/loaders/LeaseProcesssingOverlay";


interface Step3CureVacateTimerProps {
  onNext: () => void;
  onBack: () => void;
}

type LeaseData = {
  Notice_days?: number | string | null;
};

type EvictionApi = {
  _id?: string;
  eviction_id?: string;
  id?: string;

  status?: string;

  remaining_days?: number | null;
  days_counter?: string | null; // served date anchor
  date?: string | null; // served date (fallback)
  even_date?: string | null; // fallback

  days?: number | null; // fallback notice days
  leaseData?: LeaseData | null; // ✅ Notice_days moved here
};

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

// const toUSDate = (value?: string | null) => {
//   if (!value) return "";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return "";
//   return d.toLocaleDateString("en-US");
// };

const addDays = (iso: string, days: number) => {
  const base = new Date(iso);
  if (Number.isNaN(base.getTime())) return null;
  const end = new Date(base);
  end.setDate(end.getDate() + days);
  return end;
};

const diffDaysCeil = (from: Date, to: Date) => {
  const ms = to.getTime() - from.getTime();
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  return Number.isFinite(days) ? days : 0;
};

const toNumberSafe = (v: unknown, fallback = 0) => {
  const n = typeof v === "string" ? Number(v) : (v as number);
  return Number.isFinite(n) ? n : fallback;
};

const pickEviction = (raw: unknown): EvictionApi | null => {
  if (!raw) return null;
  const r = raw as any;
  return (r?.data?.evictions ?? r?.evictions ?? r?.eviction ?? r) as EvictionApi;
};

export const Step3CureVacateTimer: React.FC<Step3CureVacateTimerProps> = ({
  onNext,
  // onBack,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const overlay = useOverlayLoader();

  const { loading, error, currentEviction, step3Data } = useAppSelector(
    (state) => state.eviction
  );
console.log("currentEviction",currentEviction)
  const evictionId = useMemo(
    () => getParam(router.query.eviction_id),
    [router.query.eviction_id]
  );

  const eviction = useMemo(() => pickEviction(currentEviction), [currentEviction]);

  const [countdownDays, setCountdownDays] = useState<number>(0);
  const [isCured, setIsCured] = useState(false);

  // const [noticeServedDate, setNoticeServedDate] = useState<string>("");
  // const [curePeriodEnd, setCurePeriodEnd] = useState<string>("");

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  useEffect(() => {
    if (!eviction) return;

      const servedIso = eviction.days_counter || eviction.date || eviction.even_date || "";
      // setNoticeServedDate(toUSDate(servedIso));

    const noticeDays =
      toNumberSafe(eviction.leaseData?.Notice_days, NaN) || toNumberSafe(eviction.days, 0);

    const end = servedIso ? addDays(servedIso, noticeDays) : null;

    if (end) {
      // setCurePeriodEnd(end.toLocaleDateString("en-US"));

      const remainingFromApi =
        typeof eviction.remaining_days === "number" && Number.isFinite(eviction.remaining_days)
          ? eviction.remaining_days
          : null;

      if (remainingFromApi !== null) {
        setCountdownDays(Math.max(0, remainingFromApi));
      } else {
        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endStart = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        const computed = diffDaysCeil(todayStart, endStart);
        setCountdownDays(Math.max(0, computed));
      }
    } else {
      // setCurePeriodEnd("");
      setCountdownDays(0);
    }

    const status = (eviction.status || "").toLowerCase();
    setIsCured(status === "cured" || status === "resolved");
  }, [eviction]);

  useEffect(() => {
    const apiDays = (step3Data as { countdown_days?: number } | null)?.countdown_days;
    if (typeof apiDays === "number" && Number.isFinite(apiDays)) {
      setCountdownDays(Math.max(0, apiDays));
    }
  }, [step3Data]);

  const handleRecordCure = useCallback(async () => {
    if (!evictionId) return;

    overlay.openOverlay("Recording cure...", "Saving cure status");

    const result = await dispatch(cureAsync({ eviction_id: evictionId }));

    if (cureAsync.fulfilled.match(result)) {
      overlay.succeedOverlay();
      router.push(`/dashboard/pages/eviction/cure/${evictionId}`);
      return;
    }

    const msg =
      (result as any)?.payload?.message ||
      (result as any)?.error?.message ||
      "Failed to record cure";
    overlay.failOverlay(msg);
  }, [dispatch, evictionId, router, overlay]);

  const handleProceedToFiling = useCallback(async () => {
    if (!evictionId) return;

    overlay.openOverlay("Please wait while AI is generating petition", "Submitting Step 3");

    const result = await dispatch(
      submitEvictionStep3Async({
        eviction_id: evictionId,
      })
    );

    if (submitEvictionStep3Async.fulfilled.match(result)) {
      overlay.succeedOverlay();
      onNext();
      return;
    }

    const msg =
      (result as any)?.payload?.message ||
      (result as any)?.error?.message ||
      "Failed to proceed to filing";
    overlay.failOverlay(msg);
  }, [dispatch, evictionId, onNext, overlay]);

  const isProceedDisabled = countdownDays > 0 && !isCured;

  if (loading.getEvictionById) {
    return (
      <div className="w-full mx-auto p-8">
        <LoadingOverlay visible />
      </div>
    );
  }

  return (
    <div className="w-full mx-auto p-8">
      {/* ✅ Overlay loader */}
      <LeaseProcessingOverlay
        open={overlay.open}
        status={overlay.status}
        title={overlay.title}
        overrideMessage={overlay.msg}
        onAutoClose={overlay.closeOverlay}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Cure / Vacate Timer</h2>
        <p className="text-sm text-gray-600 mb-6">Monitor the tenant compliance period</p>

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
                {countdownDays} {countdownDays === 1 ? "day" : "days"}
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
            disabled={loading.cureload || overlay.open}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {loading.cureload ? "Recording..." : "Cure record"}
          </button>

          <button
            onClick={handleProceedToFiling}
            disabled={isProceedDisabled || loading.submitStep3 || overlay.open}
            className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading.submitStep3 ? "Submitting..." : "Proceed to Filing"}
          </button>
        </div>

        {/* <div className="border-t border-gray-200 pt-6"> */}
          {/* <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3> */}
          <ul className="space-y-3">
            {/* <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Notice served: {noticeServedDate || "N/A"}
                </p>
              </div>
            </li> */}

            {/* <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Cure period ends: {curePeriodEnd || "N/A"}
                </p>
              </div>
            </li> */}

            {/* <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-1.5 mr-3" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">
                  Next action: File petition if no cure by deadline
                </p>
              </div>
            </li> */}
          </ul>
        {/* </div> */}

        {isCured && (
          <div className="mt-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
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

        {error?.submitStep3 && <div className="mt-6 text-sm text-red-600">{error.submitStep3}</div>}
        {error?.getEvictionById && (
          <div className="mt-6 text-sm text-red-600">{error.getEvictionById}</div>
        )}
      </div>

      <div className="flex justify-between mt-6">
        {/* Keep only one action button to avoid double submit from two places */}
        <button
          onClick={handleProceedToFiling}
          disabled={isProceedDisabled || loading.submitStep3 || overlay.open}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep3 ? "Submitting..." : "Next"}
        </button>
      </div>
    </div>
  );
};
