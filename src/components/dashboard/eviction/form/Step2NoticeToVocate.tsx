/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { Formik, Form } from "formik";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { LegalNoticeServed, Step2FormValues } from "@/types/home";
import { Step2Schema } from "@/validations/evictionValidation";

import TextField from "../noticeToVocate.tsx/TextFeild";
import DeliveryMethodGroup from "../noticeToVocate.tsx/DeliveryMethodGroup";
import LegalNoticeCard from "../noticeToVocate.tsx/LegalNoticeCard";
import SelectBoolField from "../noticeToVocate.tsx/SelectBoolFeild";
import CheckboxField from "../noticeToVocate.tsx/CheckboxFeild";
import SupportingDocumentsUpload from "../noticeToVocate.tsx/SupportingDocumentsUpload";
import ProofOfServiceUpload from "../noticeToVocate.tsx/ProofUpload";
import EvictionCitationProof from "../noticeToVocate.tsx/Evictioncitationproof";

type Props = {
    initialValues: Step2FormValues;
    loading: boolean;
    payLoading: boolean;
    submitError?: string | null;
    legalNoticeServed: LegalNoticeServed;
    setLegalNoticeServed: (v: LegalNoticeServed) => void;
    legalNoticeError?: string | null;
    onGoLegalNotice: (values?: Step2FormValues) => void;
    onPayCourtFee: (values: Step2FormValues) => Promise<void>;
    onSubmit: (values: Step2FormValues) => Promise<void>;
    evictionId: string;
    existingDocuments?: Record<string, {
        key: string;
        file_uploaded_links: string[];
        file_count: number;
        created_at: string;
    }> | null;
    // ── existing proof URLs from the API response ─────────────────────────────
    existingDeliveryProofs?: {
        certified_mail_proofs?: Record<string, string>;
        in_person_delivery_proofs?: Record<string, string>;
        posting_on_door_proofs?: Record<string, string>;
    };
};

export default function Step2NoticeToVacateForm({
    initialValues,
    loading,
    // payLoading,
    submitError,
    legalNoticeServed,
    setLegalNoticeServed,
    legalNoticeError,
    onGoLegalNotice,
    // onPayCourtFee,
    onSubmit,
    evictionId,
    existingDocuments,
    existingDeliveryProofs,
}: Props) {
    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={Step2Schema}
            onSubmit={async (values, helpers) => {
                console.log("valuse", values)
                helpers.setStatus(undefined);
                await onSubmit(values);
            }}
        >
            {({ handleSubmit, status, values }) => {
                // const handlePayFee = async () => {
                //     if (payLoading) return;
                //     setStatus(undefined);

                //     setFieldTouched("court_venue", true, true);
                //     setFieldTouched("court_govt_fee", true, true);

                //     const venue = (values.court_venue ?? "").trim();

                //     const rawFee: any = values.court_govt_fee;
                //     const feeNum =
                //         typeof rawFee === "number"
                //             ? rawFee
                //             : typeof rawFee === "string" && rawFee.trim() !== ""
                //                 ? Number(rawFee)
                //                 : NaN;

                //     if (!venue) {
                //         setFieldError("court_venue", "Court venue is required to pay fee.");
                //         return;
                //     }

                //     if (!Number.isFinite(feeNum) || feeNum <= 0) {
                //         setFieldError("court_govt_fee", "Court govt fee must be greater than 0.");
                //         return;
                //     }

                //     try {
                //         await onPayCourtFee(values);
                //     } catch (e: any) {
                //         setStatus({ submitError: e?.message || "Failed to start payment." });
                //     }
                // };

                return (
                    // FIX: p-8 → p-4 sm:p-8
                    <Form onSubmit={handleSubmit} className="w-full mx-auto p-4 sm:p-8">
                        {/* FIX: p-6 → p-4 sm:p-6 */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-2">Notice to Vacate</h2>
                            <p className="text-sm text-gray-600 mb-6">
                                Prepare and serve the notice to vacate to the tenant
                            </p>

                            <div className="space-y-6">
                                {/* FIX: grid-cols-2 → grid-cols-1 sm:grid-cols-2 */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField name="landlord_name" label="Landlord Name" placeholder="John Doe" />
                                    <TextField name="tenant_name" label="Tenant Name" placeholder="Jane Smith" />
                                </div>

                                {/* FIX: grid-cols-2 → grid-cols-1 sm:grid-cols-2 */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField
                                        name="landlord_email"
                                        label="Landlord Email"
                                        type="email"
                                        placeholder="landlord@example.com"
                                    />
                                    <TextField
                                        name="tenant_email"
                                        label="Tenant Email"
                                        type="email"
                                        placeholder="tenant@example.com"
                                    />
                                </div>

                                <TextField
                                    name="property_address"
                                    label="Property Address"
                                    placeholder="123 Main St, City, State"
                                />
                                <TextField
                                    name="service_address"
                                    label="Service Address (if different)"
                                    placeholder="456 Oak Ave"
                                />

                                {/* FIX: grid-cols-2 → grid-cols-1 sm:grid-cols-2 */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField name="days" label="Notice Period (Days)" type="number" />
                                    <TextField name="date" label="Notice Served Date" type="date" />
                                </div>

                                <DeliveryMethodGroup existingProofs={existingDeliveryProofs} />

                                <LegalNoticeCard
                                    value={legalNoticeServed}
                                    onChange={setLegalNoticeServed}
                                    onGoLegalNotice={() => onGoLegalNotice(values)}
                                    error={legalNoticeError}
                                />

                                <ProofOfServiceUpload />

                                <EvictionCitationProof />

                                <SupportingDocumentsUpload
                                    evictionId={evictionId}
                                    existingDocuments={existingDocuments}
                                    onSuccess={(docs) => console.log("Uploaded:", docs)}
                                    onError={(err) => console.error("Upload error:", err)}
                                />

                                {/* FIX: grid-cols-2 → grid-cols-1 sm:grid-cols-2 */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField name="court_venue" label="Court Venue" placeholder="Enter court venue" />
                                    <TextField
                                        name="court_tel_no"
                                        label="Court Telephone Number"
                                        placeholder="(408) 882-2100"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                                    {!values.paid ? (
                                        <div className="space-y-1">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Court Govt Fee $
                                            </label>
                                            <input
                                                type="hidden"
                                                name="court_govt_fee"
                                                value={values.court_govt_fee ?? ""}
                                            />
                                            <div className="h-[42px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 flex items-center text-sm text-gray-900">
                                                {values.court_govt_fee ?? "-"}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-[42px] flex items-center rounded-md border border-emerald-200 bg-emerald-50 px-3 text-sm text-emerald-800">
                                            Court fee paid
                                        </div>
                                    )}

                                    {/* <button
                                        type="button"
                                        onClick={handlePayFee}
                                        disabled={payLoading || values.paid}
                                        className={[
                                            "h-[42px] px-6 py-2 text-white rounded-md",
                                            values.paid ? "bg-emerald-300 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700",
                                            "disabled:bg-gray-400 disabled:cursor-not-allowed",
                                        ].join(" ")}
                                    >
                                        {values.paid ? "Paid" : payLoading ? <LoadingOverlay visible /> : "Pay Court Fee"}
                                    </button> */}
                                </div>

                                <SelectBoolField name="rent_a_mailbox" label="Rent a Mailbox?" />

                                <div className="space-y-3 pt-4 border-t border-gray-200">
                                    <CheckboxField
                                        name="verify_tel_court_number"
                                        label="I have verified the court phone number"
                                    />
                                    <CheckboxField name="verify_court_vanue" label="I have verified the court venue" />
                                </div>

                                {(status?.submitError || submitError) && (
                                    <div className="mt-2 text-sm text-red-600">{status?.submitError || submitError}</div>
                                )}
                            </div>
                        </div>

                        {/* {!values.paid && (
                            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                                Please pay the court fee first to continue.
                            </div>
                        )} */}

                        <div className="flex justify-end mt-6 gap-3">
                            <button
                                type="submit"
                                disabled={loading || !values.paid}
                                className={[
                                    "px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700",
                                    "disabled:bg-gray-400 disabled:cursor-not-allowed",
                                    !values.paid ? "opacity-60 blur-[0.6px]" : "",
                                ].join(" ")}
                                title={!values.paid ? "Pay the court fee to continue" : undefined}
                            >
                                {loading ? <LoadingOverlay visible /> : "Next"}
                            </button>
                        </div>
                    </Form>
                );
            }}
        </Formik>
    );
}