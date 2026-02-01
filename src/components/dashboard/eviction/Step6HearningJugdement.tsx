/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
    appealAsync,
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

const openUrl = (url?: string) => {
    if (!url) return false;
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
};

const Step6HearingJudgment: React.FC<Props> = ({  onNext }) => {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const currentEviction = useAppSelector((s) => s.eviction.currentEviction);
    const loadingSubmit = useAppSelector((s) => s.eviction.loading.submitStep6);
    const loadingAppeal = useAppSelector((s) => s.eviction.loading.appeal);
    const submitError = useAppSelector((s) => s.eviction.error.submitStep6);
    const appealError = useAppSelector((s) => s.eviction.error.appeal);

    const evictionId = useMemo(() => {
        return getParam(router.query.eviction_id);
    }, [router.query.eviction_id]);

    const dossierUrl = useMemo(() => {
        const ev = currentEviction as any;
        return (ev?.evictions?.dosier_doc ?? ev?.dosier_doc ?? "");
    }, [currentEviction]);

    const [hearingOutcome, setHearingOutcome] = useState<HearingOutcome | "">("");
    const [judgmentDate, setJudgmentDate] = useState<string>("");
    const [wantsAppeal, setWantsAppeal] = useState(false);
    const [courtVenue, setCourtVenue] = useState<string>("");

    const canAppeal = useMemo(
        () =>
            hearingOutcome === "Judgment for Landlord" ||
            hearingOutcome === "Judgment for Tenant",
        [hearingOutcome]
    );

    useEffect(() => {
        if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
    }, [evictionId, dispatch]);

    // const handleBack = () => {
    //     if (onBack) return onBack();
    //     router.back();
    // };

    const handleDownloadDossier = () => {
        if (!dossierUrl) {
            Toast.fire("Dossier not generated yet.");
            return;
        }
        openUrl(dossierUrl);
    };

    const handleSubmitStep6 = async () => {
        if (!evictionId) return Toast.fire("Eviction id not found.");
        if (!hearingOutcome) return Toast.fire("Please select hearing outcome.");
        if (!judgmentDate) return Toast.fire("Please select judgment date.");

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

    const handleAppeal = async () => {
        try {
            const res = await dispatch(
                appealAsync({
                    eviction_id: evictionId,
                    judgment_date: toIsoDateTime(judgmentDate),
                    hearing_outcome: hearingOutcome as "Judgment for Landlord" | "Judgment for Tenant",
                    court_venue: courtVenue.trim(),
                })
            ).unwrap();

            if (res.eviction.status === "Petition") {
                Toast.fire("Petition generated on apeal")
                router.push({
                    pathname: `/dashboard/pages/eviction/${evictionId}`,
                    query: { step: "4", from: "appeal", t: String(Date.now()) },
                });
            }
        } catch (err: any) {
            Toast.fire(err || appealError || "Failed to generate appeal petition");
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">Hearing &amp; Judgment</h2>
                    <p className="text-sm text-gray-600">Record the hearing outcome and judgment details</p>
                </div>

                <button
                    type="button"
                    onClick={handleDownloadDossier}
                    disabled={!dossierUrl}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
                >
                    Download Dossier
                </button>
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
                <label className="block text-sm font-medium text-gray-900 mb-2">Judgment Date</label>
                <input
                    type="date"
                    value={judgmentDate}
                    onChange={(e) => setJudgmentDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Saved as ISO datetime (YYYY-MM-DDTHH:MM:SS)</p>
            </div>

            <div className="border border-gray-200 rounded-md p-4 mb-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="text-sm font-semibold text-gray-900">Appeal (Optional)</div>
                        <p className="text-xs text-gray-600 mt-1">
                            Generate an appeal petition (only for Judgment outcomes).
                        </p>
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={wantsAppeal}
                            onChange={(e) => setWantsAppeal(e.target.checked)}
                            disabled={!canAppeal}
                        />
                        <span className={!canAppeal ? "text-gray-400" : "text-gray-800"}>Appeal</span>
                    </label>
                </div>

                {!canAppeal && (
                    <div className="mt-3 text-xs text-gray-500">
                        Select “Judgment for Landlord” or “Judgment for Tenant” to enable appeal.
                    </div>
                )}

                {wantsAppeal && canAppeal && (
                    <div className="mt-4 space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-900 mb-2">Court Venue</label>
                            <input
                                value={courtVenue}
                                onChange={(e) => setCourtVenue(e.target.value)}
                                placeholder="Enter court venue (required)"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={handleAppeal}
                            disabled={loadingAppeal}
                            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 disabled:opacity-60"
                        >
                            {loadingAppeal ? <LoadingOverlay visible /> : "Generate Appeal Petition"}
                        </button>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between">
                {/* <button
                    type="button"
                    onClick={handleBack}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
                >
                    Back
                </button> */}

                <button
                    type="button"
                    onClick={handleSubmitStep6}
                    disabled={loadingSubmit}
                    className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
                >
                    {loadingSubmit ? <LoadingOverlay visible /> : "Next"}
                </button>
            </div>
        </div>
    );
};

export default Step6HearingJudgment;
