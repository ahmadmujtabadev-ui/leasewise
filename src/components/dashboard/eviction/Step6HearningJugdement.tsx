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
// import { REACT_LOADABLE_MANIFEST } from "next/dist/shared/lib/constants";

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

// const openUrl = (url?: string) => {
//     if (!url) return false;
//     window.open(url, "_blank", "noopener,noreferrer");
//     return true;
// };

const Step6HearingJudgment: React.FC<Props> = ({ onNext }) => {
    const router = useRouter();
    const dispatch = useAppDispatch();

    // ✅ your reducer stores "response.data.evictions" in currentEviction
    const currentEviction = useAppSelector((s) => s.eviction.currentEviction) as any;
    // console.log("currentEviction", currentEviction)
    // loading flags (your slice should have these; if not, set them in slice)
    const loadingSubmit = useAppSelector((s) => s.eviction.loading.submitStep6);
    const loadingAppeal = useAppSelector((s) => s.eviction.loading.appeal);
    // const loadingVenueFee = useAppSelector((s) => s.eviction.loading.filingFeeByCourtVenue);
    // const loadingPay = useAppSelector((s) => s.eviction.loading.createCheckoutSession);

    const submitError = useAppSelector((s) => s.eviction.error.submitStep6);
    // const appealError = useAppSelector((s) => s.eviction.error.appeal);
    // const venueFeeError = useAppSelector((s) => s.eviction.error.filingFeeByCourtVenue);

    const evictionId = useMemo(() => getParam(router.query.eviction_id), [router.query.eviction_id]);
    const paidQuery = useMemo(() => getParam(router.query.paid), [router.query.paid]);

    // const dossierUrl = useMemo(() => {
    //     const ev = currentEviction as any;
    //     return ev?.dosier_doc ?? "";
    // }, [currentEviction]);

    const effectivePaid = useMemo(() => {
        return Boolean(currentEviction?.paid);
    }, [currentEviction]);

    const [hearingOutcome, setHearingOutcome] = useState<HearingOutcome | "">("");
    const [judgmentDate, setJudgmentDate] = useState<string>("");
    const [wantsAppeal, setWantsAppeal] = useState(false);
    const [courtVenue, setCourtVenue] = useState<string>("");
    const [feeFetched, setFeeFetched] = useState(false);
    const [courtGovtFee, setCourtGovtFee] = useState<number | string>("");
    console.log("courtVenue", courtVenue,feeFetched,courtGovtFee)

    useEffect(() => {
        if (!currentEviction) return;
        try {
            if (currentEviction?.court_venue) setCourtVenue(currentEviction.court_venue);
            if (currentEviction?.court_govt_fee !== undefined) setCourtGovtFee(currentEviction.court_govt_fee);
            if (currentEviction?.paid) setFeeFetched(true);
        } catch {
        }
    }, [currentEviction]);

    const canAppeal = useMemo(
        () => hearingOutcome === "Judgment for Landlord" || hearingOutcome === "Judgment for Tenant",
        [hearingOutcome]
    );

    useEffect(() => {
        if (!evictionId) return;
        dispatch(getEvictionByIdAsync(evictionId));
    }, [evictionId, dispatch, paidQuery]);

    // const handleDownloadDossier = () => {
    //     if (!dossierUrl) {
    //         Toast.fire("Dossier not generated yet.");
    //         return;
    //     }
    //     openUrl(dossierUrl);
    // };

    // const handleSubmitVenueForFee = async () => {
    //     if (!evictionId) return Toast.fire("Eviction id not found.");

    //     const venue = (courtVenue ?? "").trim();
    //     if (!venue) return Toast.fire("Court venue is required.");

    //     try {
    //         const res = await dispatch(
    //             filingFeeByCourtVenueAsync({
    //                 eviction_id: evictionId,
    //                 court_venue: venue,
    //             })
    //         ).unwrap();

    //         const fee: any =
    //             (res as any)?.court_govt_fee ??
    //             (res as any)?.data?.court_govt_fee ??
    //             (res as any)?.eviction?.court_govt_fee ??
    //             ""

    //         if (fee === "" || fee === null || fee === undefined) {
    //             Toast.fire("Fee not returned by server.");
    //             return;
    //         }

    //         setCourtGovtFee(fee);
    //         setFeeFetched(true);

    //         Toast.fire("Court venue submitted. Filing fee fetched.");
    //         dispatch(getEvictionByIdAsync(evictionId));
    //     } catch (err: any) {
    //         Toast.fire(err || venueFeeError || "Failed to submit court venue");
    //     }
    // };

    // const handlePayFilingFee = async () => {
    //     if (!evictionId) return Toast.fire("Eviction id not found.");

    //     const venue = (courtVenue ?? "").trim();
    //     if (!venue) return Toast.fire("Court venue is required.");

    //     // if (!feeFetched || courtGovtFee === "" || courtGovtFee === null || courtGovtFee === undefined) {
    //     //     Toast.fire("Please submit court venue to calculate filing fee first.");
    //     //     return;
    //     // }

    //     const successUrl = `${window.location.origin}/dashboard/pages/eviction/${evictionId}?step=6&paid=1`;
    //     const cancelUrl = `${window.location.origin}/dashboard/pages/eviction/${evictionId}?step=6&paid=0`;

    //     const res = await dispatch(
    //         createEvictionCheckoutSessionAsync({
    //             eviction_id: evictionId,
    //             success_url: successUrl,
    //             cancel_url: cancelUrl,
    //         }) as any
    //     );

    //     if (createEvictionCheckoutSessionAsync.fulfilled.match(res)) {
    //         window.location.href = res.payload.url;
    //     } else {
    //         Toast.fire(res.payload);
    //     }
    // };

    const handleAppeal = async () => {
        if (!evictionId) return Toast.fire("Eviction id not found.");
        if (!canAppeal) return Toast.fire("Appeal is only allowed for Judgment outcomes.");
        if (!judgmentDate) return Toast.fire("Please select judgment date.");
        const step = 1
        router.push(`/dashboard/pages/eviction/eviction/?step=${step}`);


        // try {
        //     const res = await dispatch(
        //         appealAsync({
        //             eviction_id: evictionId,
        //             judgment_date: toIsoDateTime(judgmentDate),
        //             hearing_outcome: hearingOutcome as "Judgment for Landlord" | "Judgment for Tenant",
        //             court_venue: (courtVenue ?? "").trim(),
        //         })
        //     ).unwrap();

        //     if (res?.eviction?.status === "Petition") {
        //         Toast.fire("Petition generated on appeal");
        //         router.push({
        //             pathname: `/dashboard/pages/eviction/${evictionId}`,
        //             query: { step: "1", from: "appeal", t: String(Date.now()) },
        //         });
        //     }
        // } catch (err: any) {
        //     Toast.fire(err || appealError || "Failed to generate appeal petition");
        // }
    };

    const handleSubmitStep6 = async () => {
        if (!evictionId) return Toast.fire("Eviction id not found.");
        if (!hearingOutcome) return Toast.fire("Please select hearing outcome.");
        if (!judgmentDate) return Toast.fire("Please select judgment date.");

        // if (wantsAppeal && !effectivePaid) {
        //     Toast.fire("Pay the filing fee first to continue with appeal.");
        //     return;
        // }

        try {
            await dispatch(
                submitEvictionStep6Async({
                    eviction_id: evictionId,
                    hearing_outcome: hearingOutcome as HearingOutcome,
                    judgment_date: toIsoDateTime(judgmentDate),
                })
            ).unwrap();

            Toast.fire("Hearing & judgment saved!");
            if (onNext) return onNext();
            router.push(`/dashboard/pages/eviction/${evictionId}?step=7`);
        } catch (err: any) {
            Toast.fire(err || submitError || "Failed to submit step 6");
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">Hearing &amp; Judgment</h2>
                    <p className="text-sm text-gray-600">Record the hearing outcome and judgment details</p>
                </div>

                {/* <button
                    type="button"
                    onClick={handleDownloadDossier}
                    disabled={!dossierUrl}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
                >
                    Download Dossier
                </button> */}
            </div>

            {/* Hearing outcome */}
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
                <label className="block text-sm font-medium text-gray-900 mb-2">Judgment Date</label>
                <input
                    type="date"
                    value={judgmentDate}
                    onChange={(e) => setJudgmentDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Saved as ISO datetime (YYYY-MM-DDTHH:MM:SS)</p>
            </div>

            {/* ✅ Fee Govt History (direct map in JSX) */}
            {Array.isArray(currentEviction?.fee_govt_history) && currentEviction.fee_govt_history.length > 0 ? (
                <div className="mt-4 border border-gray-200 rounded-md overflow-hidden">
                    <div className="bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700">
                        Govt Fee History
                    </div>

                    <div className="divide-y divide-gray-200">
                        {[...currentEviction.fee_govt_history].reverse().map((h: any, idx: number) => {
                            const venue = typeof h?.court_venue === "string" ? h.court_venue : "-";
                            const fee =
                                h?.court_govt_fee !== null && h?.court_govt_fee !== undefined && String(h.court_govt_fee).trim() !== ""
                                    ? String(h.court_govt_fee)
                                    : "-";
                            const paid = Boolean(h?.paid);

                            return (
                                <div key={idx} className="px-3 py-2 flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-xs font-medium text-gray-900 truncate" title={venue}>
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

            {/* 
            {wantsAppeal && canAppeal &&
                <div className="border border-gray-200 rounded-md p-4 mt-6 mb-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="text-sm font-semibold text-gray-900">Filing Fee (Court Venue)</div>
                            <p className="text-xs text-gray-600 mt-1">
                                Submit court venue to fetch filing fee, then pay.
                            </p>
                        </div>

                        {effectivePaid ? (
                            <div className="text-xs font-medium px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Paid ✅
                            </div>
                        ) : (
                            <div className="text-xs font-medium px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                Unpaid
                            </div>
                        )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 items-end">
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">Court Venue</label>

                            {effectivePaid ? (
                                <div className="h-[42px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 flex items-center text-sm text-gray-900">
                                    {courtVenue || "-"}
                                </div>
                            ) : (
                                <input
                                    value={courtVenue}
                                    onChange={(e) => {
                                        const v = e.target.value;
                                        setCourtVenue(v)
                                    }}
                                    placeholder="Enter court venue"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmitVenueForFee}
                            disabled={effectivePaid || loadingVenueFee}
                            className="h-[42px] inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loadingVenueFee ? <LoadingOverlay visible /> : "Submit Court Venue"}
                        </button>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 items-end">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-900">Court Govt Fee</label>
                            <div className="h-[42px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 flex items-center text-sm text-gray-900">
                                {courtGovtFee !== "" && courtGovtFee !== null && courtGovtFee !== undefined
                                    ? String(courtGovtFee)
                                    : "-"}
                            </div>

                            {!feeFetched && !effectivePaid ? (
                                <p className="text-[11px] text-gray-500 mt-1">Submit court venue to fetch fee</p>
                            ) : null}
                        </div>

                        <button
                            type="button"
                            onClick={handlePayFilingFee}
                            disabled={ loadingPay  }
                            className={[
                                "h-[42px] px-6 py-2 text-white rounded-md",
                                effectivePaid ? "bg-emerald-300 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700",
                                "disabled:bg-gray-400 disabled:cursor-not-allowed",
                            ].join(" ")}
                        >
                            {effectivePaid ? "Paid" : loadingPay ? <LoadingOverlay visible /> : "Pay Filing Fee"}
                        </button>
                    </div>

                    {venueFeeError ? <div className="mt-2 text-xs text-red-600">{venueFeeError}</div> : null}
                </div>
            } */}

            {/* Appeal */}
            <div className="border border-gray-200 rounded-md p-4 mt-6 mb-7">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">New Trail</div>
                        {/* <p className="text-xs text-gray-600 mt-1">
                            Generate an appeal petition (only for Judgment outcomes). Requires fee payment.
                        </p> */}
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={wantsAppeal}
                            onChange={(e) => setWantsAppeal(e.target.checked)}
                            disabled={!canAppeal}
                        />
                        <span className={!canAppeal ? "text-gray-400" : "text-gray-800"}>Trail</span>
                    </label>
                </div>

                {!canAppeal && (
                    <div className="mt-3 text-xs text-gray-500">
                        Select “Judgment for Landlord” or “Judgment for Tenant” to enable appeal.
                    </div>
                )}

                {wantsAppeal && canAppeal && (
                    <div className="mt-4 space-y-3">
                        {/* {!effectivePaid ? (
                            <div className="text-xs text-amber-800 border border-amber-200 bg-amber-50 rounded-md px-3 py-2">
                                Pay the filing fee first to generate appeal petition.
                            </div>
                        ) : null} */}

                        <button
                            type="button"
                            onClick={handleAppeal}
                            // disabled={loadingAppeal || !effectivePaid}
                            className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
                        >
                            {loadingAppeal ? <LoadingOverlay visible /> : "Generate New Trail"}
                        </button>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={handleSubmitStep6}
                    disabled={loadingSubmit || (wantsAppeal && !effectivePaid)}
                    className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
                    title={wantsAppeal && !effectivePaid ? "Pay filing fee first to continue" : undefined}
                >
                    {loadingSubmit ? <LoadingOverlay visible /> : "Next"}
                </button>
            </div>
        </div>
    );
};

export default Step6HearingJudgment;
