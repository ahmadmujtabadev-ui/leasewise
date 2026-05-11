/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useRef, useState } from "react";
import { Formik, Form, useField } from "formik";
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
import { NoticeGeneratorStep2Draft } from "../noticeToVocate.tsx/NoticeGenerator";
import Toast from "@/components/Toast";

type Props = {
    initialValues: Step2FormValues;
    loading: boolean;
    payLoading: boolean;
    submitError?: string | null;
    legalNoticeServed: LegalNoticeServed;
    setLegalNoticeServed: (v: LegalNoticeServed) => void;
    legalNoticeError?: string | null;
    onGoLegalNotice: (values?: Step2FormValues) => void;
    onGenerateLegalNotice: (values: Step2FormValues, draft?: NoticeGeneratorStep2Draft) => Promise<boolean>;
    onPayCourtFee: (values: Step2FormValues) => Promise<void>;
    onSubmit: (values: Step2FormValues) => Promise<void>;
    onVerifyProofOfService: (file: File, values: Step2FormValues) => Promise<any>;
    verifyProofLoading: boolean;
    verifyProofError?: string | null;
    proofOfServiceComment?: string;
    proofOfServiceValid?: boolean;
    evictionId: string;
    currentEviction?: any;
    existingDocuments?: Record<
        string,
        {
            key: string;
            file_uploaded_links: string[];
            file_count: number;
            created_at: string;
        }
    > | null;
    existingDeliveryProofs?: {
        email_proofs?: Record<string, string>;
        email_delivery_proofs?: Record<string, string>;
        certified_mail_proofs?: Record<string, string>;
        in_person_delivery_proofs?: Record<string, string>;
        posting_on_door_proofs?: Record<string, string>;
    };
};

const NOTICE_TO_VACATE_FALLBACK_CLAUSE =
    "Lease lacks a cure period; 3-day notice given per Texas Property Code Section 24.005(a).";
const REASONS_WITH_FEE_FIELDS = new Set(["Non-payment of Rent", "Holdover Tenant"]);
const LATE_FEE_VALIDATION_HELPER =
    "Please select the late fee as specified in the lease and in accordance with Texas Property Code Section 92.019.";
const LATE_FEE_PERCENT_VALIDATION_HELPER =
    "Please select the late fee percentage as specified in the lease and in accordance with Texas Property Code Section 92.019.";

function resolveNoticeToVacateClause(currentEviction?: any): string {
    const base = currentEviction?.evictions || currentEviction?.eviction || currentEviction || {};
    const lease = base?.leaseData || base?.lease_data || base?.Lease_data || {};
    const clause = [
        base?.Notice_to_Vacate_clause,
        base?.notice_to_vacate_clause,
        lease?.Notice_to_Vacate_clause,
        lease?.notice_to_vacate_clause,
    ].find((value) => typeof value === "string");

    const normalized = typeof clause === "string" ? clause.trim() : "";
    return normalized || NOTICE_TO_VACATE_FALLBACK_CLAUSE;
}

function getEvictionReason(currentEviction?: any): string {
    const base = currentEviction?.evictions || currentEviction?.eviction || currentEviction || {};
    return String(
        base?.reason_for_eviction ||
        base?.eviction_reason ||
        base?.step_1_data?.eviction_reason ||
        currentEviction?.step_1_data?.eviction_reason ||
        ""
    ).trim();
}

function InlineTextField({
    name,
    label,
    placeholder,
    type = "text",
    required = false,
}: {
    name: string;
    label: string;
    placeholder?: string;
    type?: string;
    required?: boolean;
}) {
    const [field, meta] = useField(name);
    const isError = meta.touched && !!meta.error;

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                {label}
                {required && <span className="text-red-500"> *</span>}
            </label>
            <input
                {...field}
                type={type}
                placeholder={placeholder}
                className={[
                    "h-[42px] w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2",
                    isError
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500",
                ].join(" ")}
            />
            {isError ? <div className="mt-1 text-xs text-red-600">{meta.error}</div> : null}
        </div>
    );
}

export default function Step2NoticeToVacateForm({
    initialValues,
    loading,
    submitError,
    legalNoticeServed,
    setLegalNoticeServed,
    legalNoticeError,
    onGoLegalNotice,
    onGenerateLegalNotice,
    onSubmit,
    onVerifyProofOfService,
    verifyProofLoading,
    verifyProofError,
    proofOfServiceComment,
    proofOfServiceValid,
    evictionId,
    currentEviction,
    existingDocuments,
    existingDeliveryProofs,
}: Props) {
    const [showNoticePeriodInfo, setShowNoticePeriodInfo] = useState(false);
    const [showServiceAddressInfo, setShowServiceAddressInfo] = useState(false);
    const [noNoticeVerified, setNoNoticeVerified] = useState(false);
    const [generatedDeliveryMethods, setGeneratedDeliveryMethods] = useState<string[]>([]);
    const [noticePeriodManuallyEdited, setNoticePeriodManuallyEdited] = useState(false);
    const noticeInfoRef = useRef<HTMLDivElement | null>(null);
    const serviceAddressInfoRef = useRef<HTMLDivElement | null>(null);
    const noticeToVacateClause = resolveNoticeToVacateClause(currentEviction);
    const initialNoticePeriodValue = String(initialValues.days ?? "").trim();
    const initialLateFeeValue = String((initialValues as any).Late_fee ?? "").trim();
    const initialLateFeePercentValue = String((initialValues as any).late_fee_percent ?? "").trim();
    const evictionReason = getEvictionReason(currentEviction);
    const shouldShowFeeFields =
        legalNoticeServed === "yes" && REASONS_WITH_FEE_FIELDS.has(evictionReason);
    const [lateFeeManuallyEdited, setLateFeeManuallyEdited] = useState(false);
    const [lateFeePercentManuallyEdited, setLateFeePercentManuallyEdited] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;

            if (noticeInfoRef.current && !noticeInfoRef.current.contains(target)) {
                setShowNoticePeriodInfo(false);
            }

            if (
                serviceAddressInfoRef.current &&
                !serviceAddressInfoRef.current.contains(target)
            ) {
                setShowServiceAddressInfo(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        setNoticePeriodManuallyEdited(false);
    }, [initialValues.days]);

    useEffect(() => {
        setLateFeeManuallyEdited(false);
    }, [initialValues.Late_fee]);

    useEffect(() => {
        setLateFeePercentManuallyEdited(false);
    }, [initialValues.late_fee_percent]);

    return (
        <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={Step2Schema}
            onSubmit={async (values, helpers) => {
                helpers.setStatus(undefined);
                await onSubmit(values);
            }}
        >
            {({
                handleSubmit,
                status,
                values,
                setFieldValue,
                errors,
                touched,
                validateForm,
                setTouched,
                setFieldTouched,
                submitForm,
            }) => {
                const representedByAttorney = (values as any).represented_by_attorney ?? "";
                const attorneyError = (touched as any).represented_by_attorney && (errors as any).represented_by_attorney;
                const showProofUploads = legalNoticeServed === "yes" || noNoticeVerified;
                const currentNoticePeriodValue = String((values as any).days ?? "").trim();
                const showManualNoticePeriodValidation =
                    noticePeriodManuallyEdited &&
                    currentNoticePeriodValue !== "" &&
                    currentNoticePeriodValue !== initialNoticePeriodValue;
                const currentLateFeeValue = String((values as any).Late_fee ?? "").trim();
                const currentLateFeePercentValue = String((values as any).late_fee_percent ?? "").trim();
                const showManualLateFeeValidation =
                    lateFeeManuallyEdited &&
                    currentLateFeeValue !== "" &&
                    currentLateFeeValue !== initialLateFeeValue;
                const showManualLateFeePercentValidation =
                    lateFeePercentManuallyEdited &&
                    currentLateFeePercentValue !== "" &&
                    currentLateFeePercentValue !== initialLateFeePercentValue;

                const showMissingToast = (messages: string[]) => {
                    const unique = Array.from(new Set(messages)).filter(Boolean);

                    if (!unique.length) return;

                    Toast.fire({
                        icon: "error",
                        title: "Missing required fields",
                        html: unique.slice(0, 8).join("<br />"),
                    } as any);
                };

                const handleNextClick = async () => {
                    const validationErrors = await validateForm();
                    const manualErrors: string[] = [];

                    if (!legalNoticeServed) {
                        manualErrors.push("Legal notice served: Please select Yes or No.");
                    }

                    if (legalNoticeServed === "yes" && !(values as any).proof_of_service) {
                        manualErrors.push("Legal notice / notice to vacate PDF is required.");
                    }

                    const validationMessages = flattenFormikErrors(validationErrors);

                    if (validationMessages.length || manualErrors.length) {
                        setTouched(touchFromErrors(validationErrors), true);
                        showMissingToast([...manualErrors, ...validationMessages]);
                        return;
                    }

                    await submitForm();
                };

                const handleLegalNoticeChange = (next: LegalNoticeServed) => {
                    setLegalNoticeServed(next);

                    if (next === "no") {
                        setFieldValue("delivery_method", []);
                        setFieldValue("email_proofs", []);
                        setFieldValue("email_delivery_proofs", []);
                        setFieldValue("certified_mail_proofs", []);
                        setFieldValue("in_person_delivery_proofs", []);
                        setFieldValue("posting_on_door_proofs", []);
                        setNoNoticeVerified(false);
                        setGeneratedDeliveryMethods([]);
                    } else if (next === "yes") {
                        setNoNoticeVerified(false);
                        setGeneratedDeliveryMethods([]);
                    }
                };

                const handleGenerateLegalNoticeClick = async (draft?: NoticeGeneratorStep2Draft) => {
                    if (!String((values as any).days_counter ?? "").trim()) {
                        setFieldTouched("days_counter", true, true);
                        Toast.fire({
                            icon: "error",
                            title: "Missing required field",
                            text: "Date notice was served is required.",
                        } as any);
                        return false;
                    }

                    return onGenerateLegalNotice(values, draft);
                };

                return (
                    <Form onSubmit={handleSubmit} className="w-full mx-auto p-4 sm:p-8">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-2">
                                Notice to Vacate
                            </h2>
                            <p className="text-sm text-gray-600 mb-6">
                                Prepare and serve the notice to vacate to the tenant
                            </p>

                            <div className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField
                                        name="landlord_name"
                                        label="Landlord Name"
                                        placeholder="John Doe"
                                        required
                                    />
                                    <TextField
                                        name="tenant_name"
                                        label="Tenant Name"
                                        placeholder="Jane Smith"
                                        required
                                    />
                                </div>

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

                                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                    <div className="text-sm font-medium text-gray-900">
                                        Are you represented by an Attorney?
                                        <span className="text-red-500"> *</span>
                                    </div>

                                    <div className="mt-3 flex items-center gap-6">
                                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={representedByAttorney === true || representedByAttorney === "yes"}
                                                onChange={() =>
                                                    setFieldValue("represented_by_attorney", true)
                                                }
                                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            Yes
                                        </label>

                                        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={representedByAttorney === false || representedByAttorney === "no"}
                                                onChange={() =>
                                                    setFieldValue("represented_by_attorney", false)
                                                }
                                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            No
                                        </label>
                                    </div>

                                    {attorneyError && (
                                        <div className="mt-2 text-xs text-red-600">{attorneyError}</div>
                                    )}
                                </div>

                                <TextField
                                    name="property_address"
                                    label="Property Address"
                                    placeholder="123 Main St, City, State"
                                    required
                                />

                                <div className="space-y-1 relative" ref={serviceAddressInfoRef}>
                                    <div className="flex items-center gap-2">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Service Address (if different)
                                        </label>

                                        <button
                                            type="button"
                                            onClick={() => setShowServiceAddressInfo((prev) => !prev)}
                                            className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                            aria-label="Service address info"
                                            title="Service address info"
                                        >
                                            i
                                        </button>
                                    </div>

                                    {showServiceAddressInfo && (
                                        <div className="absolute left-0 top-full z-20 mt-2 w-full max-w-[360px] rounded-md border border-gray-200 bg-white p-3 text-xs text-gray-700 shadow-lg">
                                            If the notice is being delivered to an address different
                                            from the rental property (e.g., tenant&apos;s mailing or
                                            alternate address), enter it here. Otherwise, leave blank.
                                        </div>
                                    )}

                                    <InlineTextField
                                        name="service_address"
                                        label=""
                                        placeholder="456 Oak Ave"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1 relative" ref={noticeInfoRef}>
                                        <div className="flex items-center gap-2">
                                            <label className="block text-sm font-medium text-gray-700">
                                                Notice Period (Days) <span className="text-red-500">*</span>
                                            </label>

                                            <button
                                                type="button"
                                                onClick={() => setShowNoticePeriodInfo((prev) => !prev)}
                                                className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-gray-300 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                                                aria-label="Notice period info"
                                                title="Notice period info"
                                            >
                                                i
                                            </button>
                                        </div>

                                        {showNoticePeriodInfo && (
                                            <div className="absolute left-0 top-full z-20 mt-2 w-full max-w-[320px] rounded-md border border-gray-200 bg-white p-3 text-xs text-gray-700 shadow-lg">
                                                The notice period shown here is pulled from the lease.
                                                If the lease does not state a notice period, Texas law
                                                generally requires a minimum 3-day notice.
                                            </div>
                                        )}

                                        <div>
                                            <input
                                                name="days"
                                                type="number"
                                                value={(values as any).days ?? ""}
                                                onChange={(e) => {
                                                    setNoticePeriodManuallyEdited(true);
                                                    setFieldValue("days", e.target.value === "" ? "" : Number(e.target.value));
                                                }}
                                                onBlur={() => setFieldTouched("days", true)}
                                                placeholder="Enter notice period"
                                                className={[
                                                    "h-[42px] w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2",
                                                    (touched as any).days && (errors as any).days
                                                        ? "border-red-300 focus:ring-red-500"
                                                        : "border-gray-300 focus:ring-blue-500",
                                                ].join(" ")}
                                            />
                                            {(touched as any).days && (errors as any).days ? (
                                                <div className="mt-1 text-xs text-red-600">{(errors as any).days}</div>
                                            ) : null}
                                            <div className="mt-2 text-xs text-gray-600">
                                                {noticeToVacateClause}
                                            </div>
                                            {showManualNoticePeriodValidation && (
                                                <div className="mt-2 text-xs text-amber-700">
                                                    Please provide a valid value in accordance with the lease or applicable law (3 as Texas Property Code Section 24.005(a)).
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <TextField
                                        name="days_counter"
                                        label="Date Notice was Served"
                                        type="date"
                                        required
                                    />
                                </div>

                                <LegalNoticeCard
                                    value={legalNoticeServed}
                                    onChange={handleLegalNoticeChange}
                                    onGoLegalNotice={() => onGoLegalNotice(values)}
                                    onGenerateLegalNotice={(draft) =>
                                        handleGenerateLegalNoticeClick(draft)
                                    }
                                    onNoticeVerified={(deliveryMethods) => {
                                        setGeneratedDeliveryMethods(deliveryMethods);
                                        setFieldValue("delivery_method", deliveryMethods);
                                        setNoNoticeVerified(true);
                                    }}
                                    error={legalNoticeError}
                                    evictionId={evictionId}
                                    currentEviction={currentEviction}
                                />

                                {legalNoticeServed === "yes" && (
                                    <ProofOfServiceUpload
                                        onVerify={(file) => onVerifyProofOfService(file, values)}
                                        verifyLoading={verifyProofLoading}
                                        verifyError={verifyProofError}
                                        verificationComment={proofOfServiceComment}
                                        proofOfServiceValid={proofOfServiceValid}
                                    />
                                )}

                                {shouldShowFeeFields && (
                                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Late Fee ($) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={(values as any).Late_fee ?? ""}
                                                    onChange={(e) => {
                                                        setLateFeeManuallyEdited(true);
                                                        setFieldValue("Late_fee", e.target.value);
                                                    }}
                                                    placeholder="e.g. 20"
                                                    className="h-[42px] w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                {showManualLateFeeValidation && (
                                                    <div className="mt-2 text-xs text-amber-700">
                                                        {LATE_FEE_VALIDATION_HELPER}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Late Fee Percent (%) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={(values as any).late_fee_percent ?? ""}
                                                    onChange={(e) => {
                                                        setLateFeePercentManuallyEdited(true);
                                                        setFieldValue("late_fee_percent", e.target.value);
                                                    }}
                                                    placeholder="e.g. 10"
                                                    className="h-[42px] w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                {showManualLateFeePercentValidation && (
                                                    <div className="mt-2 text-xs text-amber-700">
                                                        {LATE_FEE_PERCENT_VALIDATION_HELPER}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Attorney Fee ($) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={(values as any).Attorney_fee ?? ""}
                                                    onChange={(e) => setFieldValue("Attorney_fee", e.target.value)}
                                                    placeholder="e.g. 0"
                                                    className="h-[42px] w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {showProofUploads && (
                                    <DeliveryMethodGroup
                                        existingProofs={existingDeliveryProofs}
                                        allowedMethods={
                                            noNoticeVerified ? generatedDeliveryMethods : undefined
                                        }
                                    />
                                )}

                                <EvictionCitationProof />

                                <SupportingDocumentsUpload
                                    evictionId={evictionId}
                                    existingDocuments={existingDocuments}
                                    onSuccess={(docs) => console.log("Uploaded:", docs)}
                                    onError={(err) => console.error("Upload error:", err)}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TextField
                                        name="court_venue"
                                        label="Court Venue"
                                        placeholder="Enter court venue"
                                    />
                                    <TextField
                                        name="court_tel_no"
                                        label="Court Telephone Number"
                                        placeholder="(408) 882-2100"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                                    <div className="space-y-1">
                                        <label className="block text-sm font-medium text-gray-700">
                                            Court Govt Fee
                                        </label>

                                        <input
                                            type="hidden"
                                            name="court_govt_fee"
                                            value={(values as any).court_govt_fee ?? ""}
                                        />

                                        <div className="h-[42px] w-full rounded-md border border-gray-300 bg-gray-50 px-3 flex items-center text-sm text-gray-900">
                                            {(values as any).court_govt_fee !== undefined &&
                                                (values as any).court_govt_fee !== null &&
                                                (values as any).court_govt_fee !== ""
                                                ? `$${(values as any).court_govt_fee}`
                                                : "-"}
                                        </div>
                                    </div>
                                </div>

                                <SelectBoolField
                                    name="rent_a_mailbox"
                                    label="Rent a Mailbox?"
                                    required
                                />

                                <div className="space-y-3 pt-4 border-t border-gray-200">
                                    <CheckboxField
                                        name="verify_tel_court_number"
                                        label="I have verified the court phone number"
                                        required
                                    />
                                    <CheckboxField
                                        name="verify_court_vanue"
                                        label="I have verified the court venue"
                                        required
                                    />
                                </div>

                                {(status?.submitError || submitError) && (
                                    <div className="mt-2 text-sm text-red-600">
                                        {status?.submitError || submitError}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end mt-6 gap-3">
                            <button
                                type="button"
                                onClick={handleNextClick}
                                disabled={loading || !(values as any).paid}
                                className={[
                                    "px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700",
                                    "disabled:bg-gray-400 disabled:cursor-not-allowed",
                                    !(values as any).paid ? "opacity-60 blur-[0.6px]" : "",
                                ].join(" ")}
                                title={
                                    !(values as any).paid
                                        ? "Pay the court fee to continue"
                                        : undefined
                                }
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

const FIELD_LABELS: Record<string, string> = {
    represented_by_attorney: "Attorney representation",
    delivery_method: "Delivery methods",
    email_proofs: "Email proof",
    email_delivery_proofs: "Email proof",
    certified_mail_proofs: "Certified mail proof",
    in_person_delivery_proofs: "In-person delivery proof",
    posting_on_door_proofs: "Posting on door proof",
    rent_a_mailbox: "Rent a mailbox",
    days: "Notice period",
    days_counter: "Date notice was served",
    verify_tel_court_number: "Court phone number verification",
    verify_court_vanue: "Court venue verification",
    proof_of_service: "Legal notice / notice to vacate PDF",
};

function flattenFormikErrors(errors: any, prefix = ""): string[] {
    if (!errors) return [];

    if (typeof errors === "string") {
        const label = FIELD_LABELS[prefix] || prefix || "Field";
        return [`${label}: ${errors}`];
    }

    if (Array.isArray(errors)) {
        return errors.flatMap((item, index) =>
            flattenFormikErrors(item, prefix ? `${prefix}.${index}` : String(index))
        );
    }

    if (typeof errors === "object") {
        return Object.entries(errors).flatMap(([key, value]) =>
            flattenFormikErrors(value, prefix ? `${prefix}.${key}` : key)
        );
    }

    return [];
}

function touchFromErrors(errors: any): any {
    if (!errors || typeof errors !== "object") return true;
    if (Array.isArray(errors)) return errors.map(touchFromErrors);

    return Object.keys(errors).reduce((acc: any, key) => {
        acc[key] = touchFromErrors(errors[key]);
        return acc;
    }, {});
}
