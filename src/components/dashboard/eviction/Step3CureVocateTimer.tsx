import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getEvictionByIdAsync, submitEvictionStep3Async } from "@/services/evicton/asyncthunk";
import { markEvictionCured } from "@/redux/slices/evictionSlice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { DashboardLayout } from "@/components/layouts";

interface Step3CureVacateTimerProps {
  onNext: () => void;
  onBack: () => void;
}

type EvictionApi = {
  _id?: string;
  eviction_id?: string;
  id?: string;
  status?: string;
  remaining_days?: number;
  days_counter?: string;
  date?: string;
};

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const toDateString = (value?: string) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US");
};

const addDays = (iso: string, days: number) => {
  const base = new Date(iso);
  if (Number.isNaN(base.getTime())) return null;
  const end = new Date(base);
  end.setDate(end.getDate() + days);
  return end;
};

const computeRemainingDays = (end: Date) => {
  const today = new Date();
  const diffTime = end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

const pickEviction = (raw: unknown): EvictionApi | null => {
  if (!raw) return null;

  const r = raw as any;

  // Most common shapes:
  // 1) { status, success, data: { evictions: {...} } }
  // 2) { evictions: {...} }
  // 3) {...eviction}
  return (r?.data?.evictions ?? r?.evictions ?? r) as EvictionApi;
};

export const Step3CureVacateTimer: React.FC<Step3CureVacateTimerProps> = ({
  onNext,
  onBack,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { loading, error, currentEviction, step3Data } = useAppSelector((state) => state.eviction);
  const evictionId = useMemo(() => getParam(router.query.eviction_id), [router.query.eviction_id]);
  const eviction = useMemo(() => pickEviction(currentEviction), [currentEviction]);
  const [countdownDays, setCountdownDays] = useState<number>(0);
  const [isCured, setIsCured] = useState(false);
  const [noticeServedDate, setNoticeServedDate] = useState<string>("");
  const [curePeriodEnd, setCurePeriodEnd] = useState<string>("");

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  useEffect(() => {
    const daysFromApi =
      typeof eviction?.remaining_days === "number" && Number.isFinite(eviction.remaining_days) ? eviction.remaining_days : 0;

    const servedIso = eviction?.days_counter || eviction?.date || "";
    setNoticeServedDate(toDateString(servedIso));

    const end = addDays(servedIso, 0);
    if (end) {
      setCurePeriodEnd(end.toLocaleDateString("en-US"));
      setCountdownDays(daysFromApi);
    } else {
      setCurePeriodEnd("");
      setCountdownDays(0);
    }


    const status = (eviction?.status || "").toLowerCase();
    if (status === "cured" || status === "resolved") setIsCured(true);
  }, [eviction]);

  useEffect(() => {
    const apiDays = (step3Data as { countdown_days?: number } | null)?.countdown_days;
    if (typeof apiDays === "number" && Number.isFinite(apiDays)) {
      setCountdownDays(Math.max(0, apiDays));
    }
  }, [step3Data]);

  const handleRecordCure = () => {
    setIsCured(true);
    dispatch(markEvictionCured());
  };

  const handleProceedToFiling = async () => {
    if (!evictionId) return;

    const result = await dispatch(
      submitEvictionStep3Async({
        eviction_id: evictionId,
      })
    );

    if (submitEvictionStep3Async.fulfilled.match(result)) {
      onNext();
    }
  };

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
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Cure / Vacate Timer</h2>
        <p className="text-sm text-gray-600 mb-6">Monitor the tenant compliance period</p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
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
            disabled={isCured}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
          >
            {isCured ? "Cure Recorded" : "Record Cure"}
          </button>
          <button
            onClick={handleProceedToFiling}
            disabled={isProceedDisabled || loading.submitStep3}
            className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading.submitStep3 ? "Processing..." : "Proceed to Filing"}
          </button>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3"></span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Notice served: {noticeServedDate || "N/A"}
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-1.5 mr-3"></span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Cure period ends: {curePeriodEnd || "N/A"}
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

        {error.submitStep3 && <div className="mt-6 text-sm text-red-600">{error.submitStep3}</div>}
        {error.getEvictionById && <div className="mt-6 text-sm text-red-600">{error.getEvictionById}</div>}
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
          {loading.submitStep3 ? <LoadingOverlay visible/> : "Next"}
        </button>
      </div>
    </div>
  );
};
