/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  rescheduleConstableAsync,
  submitEvictionStep7Async,
  uploadPossessionAsync,
} from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";
import { useOverlayLoader } from "@/hooks/userOverlayloader";

type Props = {
  onBack?: () => void;
  onNext?: () => void;
};

type AnyObj = Record<string, any>;

const safeToast = (msg: string) => Toast.fire(msg);

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const normalizeTime = (t: string) => {
  if (!t) return "";
  if (/^\d{2}:\d{2}:\d{2}$/.test(t)) return t;
  if (/^\d{2}:\d{2}$/.test(t)) return `${t}:00`;
  return t;
};

// const openUrl = (url?: string | null) => {
//   if (!url) return false;
//   window.open(url, "_blank", "noopener,noreferrer");
//   return true;
// };

const onlyISODate = (v?: string | null) => {
  if (!v || typeof v !== "string") return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
  return "";
};

const onlyISOTimeHHMM = (v?: string | null) => {
  if (!v || typeof v !== "string") return "";
  if (v.includes("T")) {
    const t = v.split("T")[1] || "";
    return t.slice(0, 5);
  }
  if (/^\d{2}:\d{2}:\d{2}$/.test(v)) return v.slice(0, 5);
  if (/^\d{2}:\d{2}$/.test(v)) return v;
  return "";
};

const formatDateTime = (v?: string) => {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return d.toLocaleString();
};

const Spinner: React.FC<{ className?: string }> = ({ className }) => (
  <span
    className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent ${className || ""
      }`}
  />
);

const parseDateSafe = (value?: string | null) => {
  if (!value || typeof value !== "string") return null;

  const direct = new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct;

  const normalized = value.includes("T")
    ? value
    : `${value}T23:59:59`;

  const parsed = new Date(normalized);
  if (!Number.isNaN(parsed.getTime())) return parsed;

  return null;
};

const formatCountdown = (ms: number) => {
  if (ms <= 0) return "00d 00h 00m 00s";

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(days)}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
};

const Step7PostJudgment: React.FC<Props> = ({ onNext }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { currentEviction, } = useAppSelector((s) => s.eviction);
  const {
    // open,
    // status,
    // title,
    // msg,
    openOverlay,
    succeedOverlay,
    failOverlay,
    closeOverlay,
  } = useOverlayLoader();

  const loadingSchedule =
    useAppSelector((s: any) => s.eviction?.loading?.rescheduleConstable) || false;
  const errorSchedule =
    useAppSelector((s: any) => s.eviction?.error?.rescheduleConstable) || "";
  // const loadingWrit =
  //   useAppSelector((s: any) => s.eviction?.loading?.downloadWrit) || false;
  const errorWrit =
    useAppSelector((s: any) => s.eviction?.error?.downloadWrit) || "";
  const loadingUploadWrit =
    useAppSelector((s: any) => s.eviction?.loading?.uploadWritOfPossession) || false;
  const errorUploadWrit =
    useAppSelector((s: any) => s.eviction?.error?.uploadWritOfPossession) || "";

  const evictionId = useMemo(() => {
    return (
      getParam(router.query.eviction_id) ||
      getParam(router.query.id) ||
      getParam(router.query.evictionId)
    );
  }, [router.query.eviction_id, router.query.id, router.query.evictionId]);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  // const closeOverlayWithDelay = (delay = 1200) => {
  //   window.setTimeout(() => {
  //     closeOverlay();
  //   }, delay);
  // };

  const evictionData = useMemo(() => {
    const v =
      currentEviction?.evictions ||
      currentEviction?.eviction ||
      currentEviction;
    return (v || null) as AnyObj | null;
  }, [currentEviction]);

  const writUrl = useMemo(
    () => evictionData?.writ_of_possession || "",
    [evictionData]
  );

  const scheduleRecords = useMemo(() => {
    const list = evictionData?.schedule_record_list;
    return Array.isArray(list) ? list : [];
  }, [evictionData]);

  const latestScheduleRecord = useMemo(() => {
    if (!scheduleRecords.length) return null;
    return scheduleRecords[scheduleRecords.length - 1] as AnyObj;
  }, [scheduleRecords]);

  const courtVenue = evictionData?.court_venue || "";
  const courtTel = evictionData?.court_tel_no || "";
  const propertyAddress =
    evictionData?.property_address || evictionData?.leaseData?.property_address || "";

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [showLockoutFields, setShowLockoutFields] = useState(false);
  const [lockOutDate, setLockOutDate] = useState<string>("");
  const [lockOutTime, setLockOutTime] = useState<string>("");
  const [confirmSchedule, setConfirmSchedule] = useState(false);
  const [writFile, setWritFile] = useState<File | null>(null);
  const [hasUploadedWrit, setHasUploadedWrit] = useState(false);
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    const last = latestScheduleRecord;
    if (!last) return;

    const d = onlyISODate(last?.lock_out_date);
    const t = onlyISOTimeHHMM(last?.lock_out_time);

    setLockOutDate((prev) => prev || d);
    setLockOutTime((prev) => prev || t);
  }, [latestScheduleRecord]);

  useEffect(() => {
    if (writUrl) setHasUploadedWrit(true);
  }, [writUrl]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const scheduleEndDateRaw = evictionData?.schedule_end_date || null;
  const scheduleRemainingDayRaw = evictionData?.schedule_remaining_day;
  const isRemainingDaysForSchedule = Boolean(
    evictionData?.is_remaining_days_for_schedule
  );

  const scheduleTimer = useMemo(() => {
    const endDate = parseDateSafe(scheduleEndDateRaw);
    const remainingDays = Number(scheduleRemainingDayRaw || 0);

    if (endDate) {
      const diffMs = endDate.getTime() - now;
      const active = diffMs > 0;

      return {
        hasScheduleTimer: true,
        isLocked: active,
        countdown: formatCountdown(diffMs),
        endDate,
        remainingDays: active
          ? Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
          : 0,
        reason: active
          ? "You must wait until the constable schedule timer ends before continuing."
          : "Schedule timer completed. You can continue now.",
      };
    }

    if (isRemainingDaysForSchedule && remainingDays > 0) {
      return {
        hasScheduleTimer: true,
        isLocked: true,
        countdown: `${remainingDays} day${remainingDays > 1 ? "s" : ""} remaining`,
        endDate: null,
        remainingDays,
        reason:
          "You must wait until the constable schedule waiting period finishes before continuing.",
      };
    }

    return {
      hasScheduleTimer: false,
      isLocked: false,
      countdown: "",
      endDate: null,
      remainingDays: 0,
      reason: "",
    };
  }, [scheduleEndDateRaw, scheduleRemainingDayRaw, isRemainingDaysForSchedule, now]);

  const isConstableScheduled = useMemo(() => {
    return Boolean(latestScheduleRecord?.lock_out_date || latestScheduleRecord?.lock_out_time);
  }, [latestScheduleRecord]);

  const handleSubmitStep7 = async () => {
    if (!evictionId) {
      return Toast.fire("Eviction id not found.");
    }

    if (!hasUploadedWrit && !writUrl) {
      return Toast.fire("You cannot go to the next step until the writ is uploaded.");
    }

    if (loadingUploadWrit) {
      return Toast.fire("Please wait until the writ upload is complete.");
    }

    if (scheduleTimer.isLocked) {
      return Toast.fire("You cannot continue until the scheduling timer ends.");
    }

    openOverlay(
      "Completing Eviction",
      "Please wait while we save post-judgment details."
    );

    try {
      await dispatch(
        submitEvictionStep7Async({
          eviction_id: evictionId,
        })
      ).unwrap();

      succeedOverlay();
      Toast.fire("Post Judgement Saved!");

      window.setTimeout(() => {
        closeOverlay();

        if (onNext) {
          onNext();
          return;
        }

        router.push(`/dashboard/pages/eviction/${evictionId}?step=8`);
      }, 1200);
    } catch (err: any) {
      const errorMessage = err || "Failed to submit step 7";
      failOverlay(errorMessage);
      Toast.fire(errorMessage);

      window.setTimeout(() => {
        closeOverlay();
      }, 1800);
    }
  };

  // const handleRequestOrDownloadWrit = async () => {
  //   if (!evictionId) return safeToast("Eviction id not found.");
  //   console.log("writUrl", writUrl)
  //   if (writUrl) {
  //     openUrl(writUrl);
  //     return;
  //   }
  // };

  const openScheduleModal = () => setIsScheduleModalOpen(true);
  const closeScheduleModal = () => setIsScheduleModalOpen(false);

  const handleConfirmSchedule = async () => {
    if (!evictionId) return safeToast("Eviction id not found.");
    if (!lockOutDate) return safeToast("Please select lock-out date.");
    if (!lockOutTime) return safeToast("Please select lock-out time.");
    if (!confirmSchedule) return safeToast("Please confirm scheduling details.");

    try {
      await dispatch(
        rescheduleConstableAsync({
          eviction_id: evictionId,
          lock_out_date: lockOutDate,
          lock_out_time: normalizeTime(lockOutTime),
          confirm_date: true,
          confirm_time: true,
        } as any)
      ).unwrap();

      await dispatch(getEvictionByIdAsync(evictionId));
      Toast.fire("Constable scheduling saved!");

      closeScheduleModal();
      setShowLockoutFields(false);
      setConfirmSchedule(false);
    } catch (err: any) {
      Toast.fire(err || errorSchedule || "Failed to schedule constable");
    }
  };

  const handleUploadWrit = async () => {
    if (!evictionId) return safeToast("Eviction id not found.");
    if (!writFile) return safeToast("Please choose a writ file to upload.");

    try {
      await dispatch(
        uploadPossessionAsync({
          eviction_id: evictionId,
          writ_of_possession: writFile,
        } as any)
      ).unwrap();

      await dispatch(getEvictionByIdAsync(evictionId));
      setWritFile(null);
      setHasUploadedWrit(true);
      Toast.fire("Writ of possession uploaded successfully!");
    } catch (err: any) {
      Toast.fire(err || errorUploadWrit || "Failed to upload writ");
    }
  };

  const isCompleteDisabled =
    (!hasUploadedWrit && !writUrl) ||
    loadingUploadWrit ||
    scheduleTimer.isLocked;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-gray-900">Post-Judgment</h2>
        <p className="text-sm text-gray-600">
          Execute the writ of possession and complete the eviction
        </p>
      </div>

      {/* Constable Scheduling */}
      <div className="mb-6 border border-gray-200 rounded-lg p-5">
        <div className="flex items-start justify-between gap-3 flex-col sm:flex-row">
          <div>
            <div className="text-sm font-semibold text-gray-900">
              Constable Scheduling
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Reschedule lock-out (single date/time entry).
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowLockoutFields((v) => !v)}
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            >
              Rescheduled due to bad weather
            </button>

            <button
              type="button"
              onClick={openScheduleModal}
              className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            >
              Schedule
            </button>
          </div>
        </div>

        <div className="mt-6">
          <div className="text-sm font-semibold text-gray-900 mb-3">
            Schedule Records
          </div>

          {scheduleRecords.length === 0 ? (
            <div className="text-sm text-gray-600 border border-gray-200 rounded-md p-4 bg-gray-50">
              No scheduling records yet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-200 rounded-md">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium text-gray-700">
                      Lock-out Date
                    </th>
                    <th className="text-left px-4 py-2 font-medium text-gray-700">
                      Lock-out Time
                    </th>
                    <th className="text-left px-4 py-2 font-medium text-gray-700">
                      Confirm Date
                    </th>
                    <th className="text-left px-4 py-2 font-medium text-gray-700">
                      Confirm Time
                    </th>
                    <th className="text-left px-4 py-2 font-medium text-gray-700">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scheduleRecords.map((r: AnyObj, idx: number) => (
                    <tr key={idx} className="border-t">
                      <td className="px-4 py-2">
                        {onlyISODate(r?.lock_out_date) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        {onlyISOTimeHHMM(r?.lock_out_time) || "-"}
                      </td>
                      <td className="px-4 py-2">
                        {r?.confirm_date ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-2">
                        {r?.confirm_time ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-2">
                        {formatDateTime(r?.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {errorSchedule && (
            <div className="mt-4 text-sm text-red-600">{errorSchedule}</div>
          )}
        </div>

        {showLockoutFields && (
          <div className="mt-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="text-sm font-semibold text-gray-900 mb-3">
              Lock-out Schedule
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Lock-out Date
                </label>
                <input
                  type="date"
                  value={lockOutDate}
                  onChange={(e) => {
                    setLockOutDate(e.target.value);
                    setConfirmSchedule(false);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Lock-out Time
                </label>
                <input
                  type="time"
                  value={lockOutTime}
                  onChange={(e) => {
                    setLockOutTime(e.target.value);
                    setConfirmSchedule(false);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  Sent as HH:MM:SS
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={confirmSchedule}
                onChange={(e) => setConfirmSchedule(e.target.checked)}
              />
              <span className="text-sm text-gray-700">
                Confirm lock-out schedule details
              </span>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={openScheduleModal}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
              >
                Schedule with Constable
              </button>
            </div>
          </div>
        )}

        {/* Timer Box */}
        {isConstableScheduled && (
          <div
            className={`mt-4 rounded-lg border p-4 ${scheduleTimer.isLocked
              ? "border-amber-300 bg-amber-50"
              : "border-green-300 bg-green-50"
              }`}
          >
            <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
              <div>
                <div
                  className={`text-sm font-semibold ${scheduleTimer.isLocked ? "text-amber-900" : "text-green-900"
                    }`}
                >
                  Schedule Waiting Timer
                </div>

                <p
                  className={`mt-1 text-sm ${scheduleTimer.isLocked ? "text-amber-800" : "text-green-800"
                    }`}
                >
                  {scheduleTimer.hasScheduleTimer
                    ? scheduleTimer.reason
                    : "Constable has been scheduled."}
                </p>

                {!!scheduleEndDateRaw && (
                  <p className="mt-2 text-xs text-gray-600">
                    Schedule end date: {formatDateTime(scheduleEndDateRaw)}
                  </p>
                )}
              </div>

              <div
                className={`min-w-[220px] rounded-md px-4 py-3 text-center border ${scheduleTimer.isLocked
                  ? "border-amber-300 bg-white text-amber-900"
                  : "border-green-300 bg-white text-green-900"
                  }`}
              >
                <div className="text-xs font-medium uppercase tracking-wide opacity-80">
                  {scheduleTimer.isLocked ? "Time Remaining" : "Status"}
                </div>
                <div className="mt-1 text-lg font-bold">
                  {scheduleTimer.hasScheduleTimer
                    ? scheduleTimer.countdown || "Completed"
                    : "Scheduled"}
                </div>
              </div>
            </div>

            {scheduleTimer.isLocked && (
              <div className="mt-3 text-xs text-amber-900">
                Next step stays locked until this timer finishes.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Writ section */}
      <div className="mb-6 border border-gray-200 rounded-lg p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-gray-900">
              Writ of Possession
            </div>
          </div>
{/* 
          <button
            type="button"
            disabled={loadingWrit}
            onClick={handleRequestOrDownloadWrit}
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
          >
            {loadingWrit ? (
              <span className="inline-flex items-center gap-2">
                <Spinner /> Loading
              </span>
            ) : writUrl ? (
              "Download Writ"
            ) : (
              "Request Draft Writ"
            )}
          </button> */}
        </div>

        {errorWrit && <div className="mt-4 text-sm text-red-600">{errorWrit}</div>}

        <div className="mt-5">
          <div className="text-sm font-semibold text-gray-900 mb-2">
            Upload Writ of Possession
          </div>

          <div className="flex items-center justify-between gap-3 border border-gray-200 rounded-md p-3 bg-gray-50 flex-col sm:flex-row">
            <div className="min-w-0">
              <div className="text-sm text-gray-700 truncate">
                {writFile ? writFile.name : "Choose file"}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Once the court issues your Writ of Possession, upload it here to complete the eviction
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label className="cursor-pointer px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-sm">
                Choose file
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={(e) => setWritFile(e.target.files?.[0] ?? null)}
                />
              </label>

              <button
                type="button"
                onClick={handleUploadWrit}
                disabled={loadingUploadWrit}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loadingUploadWrit ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="border-white/50 border-t-transparent" />
                    Uploading
                  </span>
                ) : (
                  "Upload"
                )}
              </button>
            </div>
          </div>

          {errorUploadWrit && (
            <div className="mt-3 text-sm text-red-600">{errorUploadWrit}</div>
          )}

          {!!writUrl && (
            <div className="mt-3 text-sm text-green-700">
              Writ available. Upload is required to complete eviction.
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-end">
        <button
          type="button"
          onClick={handleSubmitStep7}
          disabled={isCompleteDisabled}
          className={`px-5 py-2 rounded-md transition ${isCompleteDisabled
            ? "bg-gray-200 text-black pointer-events-none cursor-not-allowed"
            : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
        >
          {loadingUploadWrit ? (
            <span className="inline-flex items-center gap-2">
              <Spinner className="border-white/50 border-t-transparent" />
              Uploading
            </span>
          ) : scheduleTimer.isLocked ? (
            "Wait for Schedule Timer"
          ) : (
            "Complete Eviction"
          )}
        </button>
      </div>

      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeScheduleModal}
          />

          <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-lg border border-gray-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  Court Venue Details
                </div>
                <div className="text-xs text-gray-600">
                  Verify venue before scheduling
                </div>
              </div>
              <button
                type="button"
                onClick={closeScheduleModal}
                className="px-3 py-1.5 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
              >
                Close
              </button>
            </div>

            <div className="px-5 py-4 space-y-4">
              <div className="border border-gray-200 rounded-md p-4 bg-gray-50">
                <div className="text-xs text-gray-500">Court Venue</div>
                <div className="text-sm text-gray-900 mt-1">
                  {courtVenue || "-"}
                </div>

                <div className="mt-3 text-xs text-gray-500">Court Phone</div>
                <div className="text-sm text-gray-900 mt-1">{courtTel || "-"}</div>

                <div className="mt-3 text-xs text-gray-500">
                  Property Address
                </div>
                <div className="text-sm text-gray-900 mt-1">
                  {propertyAddress || "-"}
                </div>
              </div>

              <div className="border border-gray-200 rounded-md p-4">
                <div className="mb-3">
                  <div className="text-sm font-semibold text-gray-900">
                    Lock-out Schedule
                  </div>
                  <div className="text-xs text-gray-600">
                    Single date/time entry.
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Lock-out Date
                    </label>
                    <input
                      type="date"
                      value={lockOutDate}
                      onChange={(e) => {
                        setLockOutDate(e.target.value);
                        setConfirmSchedule(false);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Lock-out Time
                    </label>
                    <input
                      type="time"
                      value={lockOutTime}
                      onChange={(e) => {
                        setLockOutTime(e.target.value);
                        setConfirmSchedule(false);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-[11px] text-gray-500 mt-1">
                      Sent as HH:MM:SS
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={confirmSchedule}
                    onChange={(e) => setConfirmSchedule(e.target.checked)}
                  />
                  <span className="text-sm text-gray-700">
                    Confirm lock-out schedule details
                  </span>
                </div>

                {errorSchedule && (
                  <div className="mt-3 text-sm text-red-600">{errorSchedule}</div>
                )}

                <div className="mt-5">
                  <div className="text-sm font-semibold text-gray-900 mb-2">
                    Schedule Records
                  </div>
                  {scheduleRecords.length === 0 ? (
                    <div className="text-sm text-gray-600 border border-gray-200 rounded-md p-3 bg-gray-50">
                      No scheduling records yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-gray-200 rounded-md">
                      <table className="min-w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left px-4 py-2 font-medium text-gray-700">
                              Date
                            </th>
                            <th className="text-left px-4 py-2 font-medium text-gray-700">
                              Time
                            </th>
                            <th className="text-left px-4 py-2 font-medium text-gray-700">
                              Created
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {scheduleRecords.map((r: AnyObj, idx: number) => (
                            <tr key={idx} className="border-t">
                              <td className="px-4 py-2">
                                {onlyISODate(r?.lock_out_date) || "-"}
                              </td>
                              <td className="px-4 py-2">
                                {onlyISOTimeHHMM(r?.lock_out_time) || "-"}
                              </td>
                              <td className="px-4 py-2">
                                {formatDateTime(r?.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200">
              <button
                type="button"
                onClick={closeScheduleModal}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmSchedule}
                disabled={loadingSchedule}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-60"
              >
                {loadingSchedule ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="border-white/50 border-t-transparent" />
                    Saving
                  </span>
                ) : (
                  "Confirm & Schedule"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step7PostJudgment;