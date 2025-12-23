import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
    downloadWritAsync,
    getEvictionByIdAsync,
    rescheduleConstableAsync,
} from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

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

const openUrl = (url?: string | null) => {
    if (!url) return false;
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
};

const Step7PostJudgment: React.FC<Props> = ({ onBack, onNext }) => {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const currentEviction = useAppSelector((s) => s.eviction.currentEviction) as AnyObj | null;
    console.log("current 45", currentEviction)
    const loadingSchedule = useAppSelector((s) => s.eviction.loading.rescheduleConstable);
    const errorSchedule = useAppSelector((s) => s.eviction.error.rescheduleConstable);

    const loadingWrit = useAppSelector((s) => s.eviction.loading.downloadWrit);
    const errorWrit = useAppSelector((s) => s.eviction.error.downloadWrit);

    const evictionId = useMemo(() => {
        return getParam(router.query.eviction_id) || getParam(router.query.id) || getParam(router.query.evictionId);
    }, [router.query.eviction_id, router.query.id, router.query.evictionId]);

    useEffect(() => {
        if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
    }, [evictionId, dispatch]);

    const writUrl = useMemo(() => currentEviction?.writ_of_possession || "", [currentEviction]);
    const scheduleRecords = useMemo(() => (Array.isArray(currentEviction?.evictions?.schedule_record_list) ? currentEviction?.evictions?.schedule_record_list : []), [currentEviction]);

    const [lockOutDate, setLockOutDate] = useState<string>("");
    const [lockOutTime, setLockOutTime] = useState<string>("");
    const [confirmDate, setConfirmDate] = useState<boolean>(true);
    const [confirmTime, setConfirmTime] = useState<boolean>(true);

    useEffect(() => {
        const date = currentEviction?.evictions?.lock_out_date || "";
        const timeRaw = currentEviction?.evictions?.lock_out_time || "";
        const time = typeof timeRaw === "string" && timeRaw.includes("T") ? "" : (timeRaw || "");
        setLockOutDate(date);
        setLockOutTime(time);
    }, [currentEviction]);

    const handleBack = () => {
        if (onBack) return onBack();
        router.back();
    };

    const handleDownloadWrit = async () => {
        if (!evictionId) return safeToast("Eviction id not found.");

        if (writUrl) {
            openUrl(writUrl);
            return;
        }
    };

    const handleSchedule = async () => {
        if (!evictionId) return safeToast("Eviction id not found.");
        if (!lockOutDate) return safeToast("Please select lock-out date.");
        if (!lockOutTime) return safeToast("Please select lock-out time.");
        if (!confirmDate || !confirmTime) return safeToast("Please confirm date and time.");

        try {
            await dispatch(
                rescheduleConstableAsync({
                    eviction_id: evictionId,
                    lock_out_date: lockOutDate,
                    lock_out_time: normalizeTime(lockOutTime),
                    confirm_date: true,
                    confirm_time: true,
                })
            ).unwrap();

            await dispatch(getEvictionByIdAsync(evictionId));
            Toast.fire("Constable lock-out scheduled!");
            if (onNext) {
                return onNext();

            }
            router.push(`/dashboard/pages/eviction/${evictionId}?step=7`);
        } catch (err: any) {
            Toast.fire(err || errorSchedule || "Failed toaa schedule constable");
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="mb-4">
                <h2 className="text-base font-semibold text-gray-900">Post-Judgment</h2>
                <p className="text-sm text-gray-600">Execute the writ of possession and complete the eviction</p>
            </div>

            <div className="mb-6 border border-gray-200 rounded-lg p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">Writ of Possession</div>
                        <p className="text-xs text-gray-600 mt-1">
                            {writUrl ? "Writ is available to download." : "Generate / download writ from the server."}
                        </p>
                    </div>

                    <button
                        type="button"
                        disabled={loadingWrit}
                        onClick={handleDownloadWrit}
                        className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
                    >
                        {loadingWrit ? <LoadingOverlay visible /> : writUrl ? "Download Writ" : "Download Draft Writ"}
                    </button>
                </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-5">
                <div className="text-sm font-semibold text-gray-900 mb-4">Constable Scheduling</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">Lock-out Date</label>
                        <input
                            type="date"
                            value={lockOutDate}
                            onChange={(e) => setLockOutDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">Lock-out Time</label>
                        <input
                            type="time"
                            value={lockOutTime}
                            onChange={(e) => setLockOutTime(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Sent as HH:MM:SS</p>
                    </div>
                </div>

                <div className="flex items-center gap-6 mb-5">
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={confirmDate}
                            onChange={(e) => setConfirmDate(e.target.checked)}
                        />
                        Confirm date
                    </label>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={confirmTime}
                            onChange={(e) => setConfirmTime(e.target.checked)}
                        />
                        Confirm time
                    </label>
                </div>

                <button
                    type="button"
                    onClick={handleSchedule}
                    disabled={loadingSchedule}
                    className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
                >
                    {loadingSchedule ? "Scheduling..." : "Schedule with Constable"}
                </button>

                {scheduleRecords.length > 0 && (
                    <div className="mt-6">
                        <div className="text-sm font-semibold text-gray-900 mb-3">Scheduling Records</div>
                        <div className="overflow-x-auto border border-gray-200 rounded-md">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Date</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Time</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Status</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scheduleRecords.map((r: AnyObj, idx: number) => (
                                        <tr key={idx} className="border-t">
                                            <td className="px-4 py-2">{r?.lock_out_date || r?.date || "-"}</td>
                                            <td className="px-4 py-2">{r?.lock_out_time || r?.time || "-"}</td>
                                            <td className="px-4 py-2">{r?.status || "-"}</td>
                                            <td className="px-4 py-2">{r?.notes || r?.constable_notes || "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6 flex items-center justify-between">
                <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
                >
                    Back
                </button>

                <button
                    type="button"
                    onClick={onNext}
                    disabled={loadingSchedule}
                    className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
                >
                    {loadingSchedule ? <LoadingOverlay visible /> : "Review"}
                </button>
            </div>
        </div>
    );
};

export default Step7PostJudgment;
