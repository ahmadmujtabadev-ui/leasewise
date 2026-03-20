/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
    getEvictionByIdAsync,
    submitEvictionStep6Async,
} from "@/services/evicton/asyncthunk";
import type { HearingOutcome } from "@/services/evicton/endpoints";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

type Props = {
    onBack?: () => void;
    onNext?: () => void;
};

const OUTCOMES: { label: string; value: HearingOutcome }[] = [
    { label: "Judgment for Landlord", value: "Judgment for Landlord" },
    { label: "Judgment for Tenant", value: "Judgment for Tenant" },
    { label: "Case Dismissed", value: "Case Dismissed" },
    { label: "Stipulation / Settlement", value: "Stipulation" },
];

const toIsoDateTime = (dateOnly: string) => {
    if (!dateOnly) return "";
    if (dateOnly.includes("T")) return dateOnly;
    return `${dateOnly}T00:00:00`;
};

const getParam = (v: unknown) => {
    const raw = Array.isArray(v) ? v[0] : v;
    return typeof raw === "string" ? raw : "";
};

const Step6HearingJudgment: React.FC<Props> = ({ onNext }) => {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const currentEviction = useAppSelector((s) => s.eviction.currentEviction) as any;
    const loadingSubmit = useAppSelector((s) => s.eviction.loading.submitStep6);
    const loadingAppeal = useAppSelector((s) => s.eviction.loading.appeal);
    const submitError = useAppSelector((s) => s.eviction.error.submitStep6);

    const evictionId = useMemo(
        () => getParam(router.query.eviction_id),
        [router.query.eviction_id]
    );
    const paidQuery = useMemo(() => getParam(router.query.paid), [router.query.paid]);

    const [hearingOutcome, setHearingOutcome] = useState<HearingOutcome | "">("");
    const [judgmentDate, setJudgmentDate] = useState<string>("");
    const [courtVenue, setCourtVenue] = useState<string>("");
    const [feeFetched, setFeeFetched] = useState(false);
    const [courtGovtFee, setCourtGovtFee] = useState<number | string>("");
    console.log(courtVenue, feeFetched, courtGovtFee)

    useEffect(() => {
        if (!currentEviction) return;

        try {
            if (currentEviction?.hearing_outcome) {
                setHearingOutcome(currentEviction.hearing_outcome);
            }
            if (currentEviction?.judgment_date) {
                const rawDate = String(currentEviction.judgment_date);
                setJudgmentDate(rawDate.includes("T") ? rawDate.split("T")[0] : rawDate);
            }
            if (currentEviction?.court_venue) {
                setCourtVenue(currentEviction.court_venue);
            }
            if (currentEviction?.court_govt_fee !== undefined) {
                setCourtGovtFee(currentEviction.court_govt_fee);
            }
            if (currentEviction?.paid) {
                setFeeFetched(true);
            }
        } catch {
            // no-op
        }
    }, [currentEviction]);

    useEffect(() => {
        if (!evictionId) return;
        dispatch(getEvictionByIdAsync(evictionId));
    }, [evictionId, dispatch, paidQuery]);

    const canGenerateNewTrial = useMemo(() => {
        return (
            hearingOutcome === "Judgment for Tenant" ||
            hearingOutcome === "Case Dismissed"
        );
    }, [hearingOutcome]);

    const shouldCompleteEviction = useMemo(() => {
        return (
            hearingOutcome === "Judgment for Tenant" ||
            hearingOutcome === "Case Dismissed"
        );
    }, [hearingOutcome]);

    // const showNext = useMemo(() => {
    //     return (
    //         hearingOutcome === "Judgment for Landlord" ||
    //         hearingOutcome === "Stipulation"
    //     );
    // }, [hearingOutcome]);

    const primaryButtonLabel = shouldCompleteEviction ? "Complete Eviction" : "Next";

    const validateBeforeSubmit = () => {
        if (!evictionId) {
            Toast.fire("Eviction id not found.");
            return false;
        }
        if (!hearingOutcome) {
            Toast.fire("Please select hearing outcome.");
            return false;
        }
        if (!judgmentDate) {
            Toast.fire("Please select judgment date.");
            return false;
        }
        return true;
    };

    const saveStep6 = async () => {
        await dispatch(
            submitEvictionStep6Async({
                eviction_id: evictionId,
                hearing_outcome: hearingOutcome as HearingOutcome,
                judgment_date: toIsoDateTime(judgmentDate),
            })
        ).unwrap();
    };

    const handleGenerateNewTrial = async () => {
        if (!validateBeforeSubmit()) return;

        if (!canGenerateNewTrial) {
            Toast.fire("New trial is only available for Judgment for Tenant or Case Dismissed.");
            return;
        }

        try {
            await saveStep6();
            Toast.fire("Hearing & judgment saved!");

            const step = 1;
            router.push(`/dashboard/pages/eviction/eviction/?step=${step}`);
        } catch (err: any) {
            Toast.fire(err || submitError || "Failed to save step 6");
        }
    };

    const handlePrimaryAction = async () => {
        if (!validateBeforeSubmit()) return;

        try {
            await saveStep6();
            Toast.fire("Hearing & judgment saved!");

            if (shouldCompleteEviction) {
                router.push(`/dashboard/pages/eviction/${evictionId}?step=9`);
                return;
            }

            if (onNext) {
                onNext();
                return;
            }

            router.push(`/dashboard/pages/eviction/${evictionId}?step=7`);
        } catch (err: any) {
            Toast.fire(err || submitError || "Failed to submit step 6");
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">
                        Hearing &amp; Judgment
                    </h2>
                    <p className="text-sm text-gray-600">
                        Record the hearing outcome and judgment details
                    </p>
                </div>
            </div>

            <div className="mb-4">
                <div className="text-sm font-medium text-gray-900 mb-2">Hearing Outcome</div>
                <div className="space-y-2">
                    {OUTCOMES.map((o) => (
                        <label key={o.value} className="flex items-center gap-2 text-sm">
                            <input
                                type="radio"
                                name="hearingOutcome"
                                className="h-4 w-4"
                                checked={hearingOutcome === o.value}
                                onChange={() => setHearingOutcome(o.value)}
                            />
                            <span className="text-gray-800">{o.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-900 mb-2">
                    Judgment Date
                </label>
                <input
                    type="date"
                    value={judgmentDate}
                    onChange={(e) => setJudgmentDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                    Saved as ISO datetime (YYYY-MM-DDTHH:MM:SS)
                </p>
            </div>

            {Array.isArray(currentEviction?.fee_govt_history) &&
                currentEviction.fee_govt_history.length > 0 ? (
                <div className="mt-4 border border-gray-200 rounded-md overflow-hidden">
                    <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700">
                        Govt Fee History
                    </div>

                    <div className="divide-y divide-gray-200">
                        {[...currentEviction.fee_govt_history].reverse().map((h: any, idx: number) => {
                            const venue = typeof h?.court_venue === "string" ? h.court_venue : "-";
                            const fee =
                                h?.court_govt_fee !== null &&
                                    h?.court_govt_fee !== undefined &&
                                    String(h.court_govt_fee).trim() !== ""
                                    ? String(h.court_govt_fee)
                                    : "-";
                            const paid = Boolean(h?.paid);

                            return (
                                <div
                                    key={idx}
                                    className="px-3 py-2 flex items-start justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <div
                                            className="text-xs font-medium text-gray-900 truncate"
                                            title={venue}
                                        >
                                            {venue}
                                        </div>
                                        <div className="text-[11px] text-gray-600">
                                            Fee: <span className="font-semibold text-gray-800">{fee}</span>
                                        </div>
                                    </div>

                                    <span
                                        className={[
                                            "shrink-0 text-[11px] px-2 py-1 rounded-full border",
                                            paid
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-amber-50 text-amber-700 border-amber-200",
                                        ].join(" ")}
                                    >
                                        {paid ? "Paid ✅" : "Unpaid"}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : null}

            <div className="border border-gray-200 rounded-md p-4 mt-6 mb-7">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">New trial</div>
                        <p className="text-xs text-gray-600 mt-1">
                            Available only for Judgment for Tenant or Case Dismissed.
                        </p>
                    </div>

                    <span
                        className={[
                            "text-xs font-medium px-3 py-1 rounded-full border",
                            canGenerateNewTrial
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-gray-50 text-gray-500 border-gray-200",
                        ].join(" ")}
                    >
                        {canGenerateNewTrial ? "Available" : "Not available"}
                    </span>
                </div>

                {!canGenerateNewTrial && hearingOutcome && (
                    <div className="mt-3 text-xs text-gray-500">
                        Generate New Trial is disabled for this selected outcome.
                    </div>
                )}
            </div>

            <div className="flex items-center w-full">
                <button
                    type="button"
                    onClick={handlePrimaryAction}
                    disabled={loadingSubmit}
                    className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {loadingSubmit ? <LoadingOverlay visible /> : primaryButtonLabel}
                </button>

                <button

                    type="button"
                    onClick={handleGenerateNewTrial}
                    disabled={loadingAppeal || !canGenerateNewTrial}
                    className="ml-auto px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
                >
                    {loadingAppeal ? <LoadingOverlay visible /> : "Generate New Trial"}
                </button>
            </div>
        </div>
    );
};

export default Step6HearingJudgment;

//   type="button"
//                     onClick={handleGenerateNewTrial}
//                     disabled={loadingAppeal || !canGenerateNewTrial}
//                     {loadingAppeal ? <LoadingOverlay visible /> : "Generate New Trial"}


//    type="button"
// onClick={handlePrimaryAction}
// disabled={loadingSubmit}
// {loadingSubmit ? <LoadingOverlay visible /> : primaryButtonLabel}
