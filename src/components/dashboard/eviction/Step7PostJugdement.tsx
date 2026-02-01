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

const Step7PostJudgment: React.FC<Props> = ({  onNext }) => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const { currentEviction, loading } = useAppSelector((s) => s.eviction);
    const loadingSchedule = useAppSelector((s: any) => s.eviction?.loading?.rescheduleConstable) || false;
    const errorSchedule = useAppSelector((s: any) => s.eviction?.error?.rescheduleConstable) || "";
    const loadingWrit = useAppSelector((s: any) => s.eviction?.loading?.downloadWrit) || false;
    const errorWrit = useAppSelector((s: any) => s.eviction?.error?.downloadWrit) || "";
    const loadingUploadWrit = useAppSelector((s: any) => s.eviction?.loading?.uploadWritOfPossession) || false;
    const errorUploadWrit = useAppSelector((s: any) => s.eviction?.error?.uploadWritOfPossession) || "";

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

    const evictionData = useMemo(() => {
        const v =
            currentEviction?.evictions ||
            currentEviction?.eviction ||
            currentEviction;
        return (v || null) as AnyObj | null;
    }, [currentEviction]);

    const writUrl = useMemo(() => evictionData?.writ_of_possession || "", [evictionData]);

    const scheduleRecords = useMemo(() => {
        const list = evictionData?.schedule_record_list;
        return Array.isArray(list) ? list : [];
    }, [evictionData]);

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

    useEffect(() => {
        const last = scheduleRecords?.[scheduleRecords.length - 1];
        if (!last) return;

        const d = onlyISODate(last?.lock_out_date);
        const t = onlyISOTimeHHMM(last?.lock_out_time);

        setLockOutDate((prev) => prev || d);
        setLockOutTime((prev) => prev || t);
    }, [scheduleRecords]);


    const handleSubmitStep7 = async () => {
        if (!evictionId) return Toast.fire("Eviction id not found.");
        try {
            await dispatch(
                submitEvictionStep7Async({
                    eviction_id: evictionId
                }
                )
            ).unwrap();

            Toast.fire("Post Judgement Saved!");
            if (onNext) return onNext();
            router.push(`/dashboard/pages/eviction/${evictionId}?step=8`);
        } catch (err: any) {
            Toast.fire(err || "Failed to submit step 6");
        }
    };

    // const handleBack = () => {
    //     if (onBack) return onBack();
    //     router.back();
    // };

    const handleRequestOrDownloadWrit = async () => {
        if (!evictionId) return safeToast("Eviction id not found.");

        if (writUrl) {
            openUrl(writUrl);
            return;
        }
    };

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

    const isCompleteDisabled = (!hasUploadedWrit) || loadingUploadWrit;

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
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">Constable Scheduling</div>
                        <p className="text-xs text-gray-600 mt-1">Reschedule lock-out (single date/time entry).</p>
                    </div>

                    <div className="flex items-center gap-2">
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
                    <div className="text-sm font-semibold text-gray-900 mb-3">Schedule Records</div>

                    {scheduleRecords.length === 0 ? (
                        <div className="text-sm text-gray-600 border border-gray-200 rounded-md p-4 bg-gray-50">
                            No scheduling records yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto border border-gray-200 rounded-md">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Lock-out Date</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Lock-out Time</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Confirm Date</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Confirm Time</th>
                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Created</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {scheduleRecords.map((r: AnyObj, idx: number) => (
                                        <tr key={idx} className="border-t">
                                            <td className="px-4 py-2">{onlyISODate(r?.lock_out_date) || "-"}</td>
                                            <td className="px-4 py-2">{onlyISOTimeHHMM(r?.lock_out_time) || "-"}</td>
                                            <td className="px-4 py-2">{r?.confirm_date ? "Yes" : "No"}</td>
                                            <td className="px-4 py-2">{r?.confirm_time ? "Yes" : "No"}</td>
                                            <td className="px-4 py-2">{formatDateTime(r?.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {errorSchedule && <div className="mt-4 text-sm text-red-600">{errorSchedule}</div>}
                </div>

                {showLockoutFields && (
                    <div className="mt-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="text-sm font-semibold text-gray-900 mb-3">Lock-out Schedule</div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Lock-out Date</label>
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
                                <label className="block text-xs font-medium text-gray-700 mb-1">Lock-out Time</label>
                                <input
                                    type="time"
                                    value={lockOutTime}
                                    onChange={(e) => {
                                        setLockOutTime(e.target.value);
                                        setConfirmSchedule(false);
                                    }}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <p className="text-[11px] text-gray-500 mt-1">Sent as HH:MM:SS</p>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                            <input
                                type="checkbox"
                                className="h-4 w-4"
                                checked={confirmSchedule}
                                onChange={(e) => setConfirmSchedule(e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">Confirm lock-out schedule details</span>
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
            </div>

            {/* Writ section */}
            <div className="mb-6 border border-gray-200 rounded-lg p-5">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">Writ of Possession</div>
                    </div>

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
                    </button>
                </div>

                {errorWrit && <div className="mt-4 text-sm text-red-600">{errorWrit}</div>}

                <div className="mt-5">
                    <div className="text-sm font-semibold text-gray-900 mb-2">Upload Writ of Possession</div>

                    <div className="flex items-center justify-between gap-3 border border-gray-200 rounded-md p-3 bg-gray-50">
                        <div className="min-w-0">
                            <div className="text-sm text-gray-700 truncate">
                                {writFile ? writFile.name : "Choose file"}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                Upload is required to enable Complete Eviction.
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
                                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                {loading.uploadReceipt ? (
                                    <LoadingOverlay visible />
                                ) : (
                                    "Upload"
                                )}
                            </button>
                        </div>
                    </div>

                    {errorUploadWrit && <div className="mt-3 text-sm text-red-600">{errorUploadWrit}</div>}
                    {!!writUrl && (
                        <div className="mt-3 text-sm text-green-700">
                            To complete please upload the writ.
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-between">
                {/* <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
                >
                    Back
                </button> */}

                <button
                    type="button"
                    onClick={handleSubmitStep7}
                    disabled={isCompleteDisabled}
                    className={`px-5 py-2 rounded-md bg-blue-600 text-white transition
    ${isCompleteDisabled ? "bg-gray-200 text-black pointer-events-none cursor-not-allowed" : "hover:bg-blue-700"}
  `}
                >
                    {loadingUploadWrit ? (
                        <span className="inline-flex items-center gap-2">
                            <Spinner className="border-white/50 border-t-transparent" /> Uploading
                        </span>
                    ) : (
                        "Complete Eviction"
                    )}
                </button>


            </div>

            {isScheduleModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/40" onClick={closeScheduleModal} />

                    <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-lg border border-gray-200">
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
                            <div>
                                <div className="text-sm font-semibold text-gray-900">Court Venue Details</div>
                                <div className="text-xs text-gray-600">Verify venue before scheduling</div>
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
                                <div className="text-sm text-gray-900 mt-1">{courtVenue || "-"}</div>

                                <div className="mt-3 text-xs text-gray-500">Court Phone</div>
                                <div className="text-sm text-gray-900 mt-1">{courtTel || "-"}</div>

                                <div className="mt-3 text-xs text-gray-500">Property Address</div>
                                <div className="text-sm text-gray-900 mt-1">{propertyAddress || "-"}</div>
                            </div>

                            <div className="border border-gray-200 rounded-md p-4">
                                <div className="mb-3">
                                    <div className="text-sm font-semibold text-gray-900">Lock-out Schedule</div>
                                    <div className="text-xs text-gray-600">Single date/time entry.</div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Lock-out Date</label>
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
                                        <label className="block text-xs font-medium text-gray-700 mb-1">Lock-out Time</label>
                                        <input
                                            type="time"
                                            value={lockOutTime}
                                            onChange={(e) => {
                                                setLockOutTime(e.target.value);
                                                setConfirmSchedule(false);
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <p className="text-[11px] text-gray-500 mt-1">Sent as HH:MM:SS</p>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4"
                                        checked={confirmSchedule}
                                        onChange={(e) => setConfirmSchedule(e.target.checked)}
                                    />
                                    <span className="text-sm text-gray-700">Confirm lock-out schedule details</span>
                                </div>

                                {errorSchedule && <div className="mt-3 text-sm text-red-600">{errorSchedule}</div>}

                                <div className="mt-5">
                                    <div className="text-sm font-semibold text-gray-900 mb-2">Schedule Records</div>
                                    {scheduleRecords.length === 0 ? (
                                        <div className="text-sm text-gray-600 border border-gray-200 rounded-md p-3 bg-gray-50">
                                            No scheduling records yet.
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto border border-gray-200 rounded-md">
                                            <table className="min-w-full text-sm">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Date</th>
                                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Time</th>
                                                        <th className="text-left px-4 py-2 font-medium text-gray-700">Created</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {scheduleRecords.map((r: AnyObj, idx: number) => (
                                                        <tr key={idx} className="border-t">
                                                            <td className="px-4 py-2">{onlyISODate(r?.lock_out_date) || "-"}</td>
                                                            <td className="px-4 py-2">{onlyISOTimeHHMM(r?.lock_out_time) || "-"}</td>
                                                            <td className="px-4 py-2">{formatDateTime(r?.created_at)}</td>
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
                                        <Spinner className="border-white/50 border-t-transparent" /> Saving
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