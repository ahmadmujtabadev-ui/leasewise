/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useEffect, useMemo, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import {
    AlertCircle,
    CheckCircle2,
    FileText,
    Info,
    UploadCloud,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { DashboardLayout } from '@/components/layouts';
import { useAppDispatch } from '@/hooks/hooks';
import { fetchLandlordsAsync, fetchTenantsAsync } from '@/services/auth/partyAsyncThunk';
import { uploadLeaseApi } from '@/services/lease/asyncThunk';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

const UploadLeaseSchema = Yup.object().shape({
    leaseTitle: Yup.string().required('Lease title is required'),
    tenantId: Yup.string().required('Tenant is required'),
    landlordId: Yup.string().required('Landlord is required'),
    files: Yup.mixed().test(
        'fileRequired',
        'At least one file is required',
        (value) => {
            if (!value) return false;
            if (value instanceof FileList) return value.length > 0;
            if (Array.isArray(value)) return value.length > 0;
            return false;
        }
    ),
});

type NormalizedParty = {
    id: string;
    name: string;
    email: string;
    tag: string;
    raw: any;
};

export default function UploadLeasePage() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const [tenantsRaw, setTenantsRaw] = useState<any[]>([]);
    const [tenantsLoading, setTenantsLoading] = useState(false);
    const [tenantsError, setTenantsError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false); // NEW
    const [landlordsRaw, setLandlordsRaw] = useState<any[]>([]);
    const [landlordsLoading, setLandlordsLoading] = useState(false);
    const [landlordsError, setLandlordsError] = useState<string | null>(null);

    // Fetch tenants
    useEffect(() => {
        let mounted = true;
        setTenantsLoading(true);
        setTenantsError(null);

        dispatch(fetchTenantsAsync())
            .unwrap()
            .then((data) => {
                if (!mounted) return;
                setTenantsRaw(Array.isArray(data) ? data : []);
            })
            .catch((err: any) => {
                if (!mounted) return;
                const msg =
                    typeof err === 'string'
                        ? err
                        : err?.message || 'Failed to load tenants';
                setTenantsError(msg);
                setTenantsRaw([]);
            })
            .finally(() => {
                if (!mounted) return;
                setTenantsLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [dispatch]);

    // Fetch landlords
    useEffect(() => {
        let mounted = true;
        setLandlordsLoading(true);
        setLandlordsError(null);

        dispatch(fetchLandlordsAsync())
            .unwrap()
            .then((data) => {
                if (!mounted) return;
                setLandlordsRaw(Array.isArray(data) ? data : []);
            })
            .catch((err: any) => {
                if (!mounted) return;
                const msg =
                    typeof err === 'string'
                        ? err
                        : err?.message || 'Failed to load landlords';
                setLandlordsError(msg);
                setLandlordsRaw([]);
            })
            .finally(() => {
                if (!mounted) return;
                setLandlordsLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [dispatch]);

    const tenantOptions: NormalizedParty[] = useMemo(
        () =>
            tenantsRaw.map((t, idx) => ({
                raw: t,
                id: String(t.id ?? t._id ?? t.tenantId ?? idx),
                name:
                    t.name ??
                    t.companyName ??
                    t.legalName ??
                    t.fullName ??
                    'Unnamed Tenant',
                email:
                    t.email ?? t.contactEmail ?? t.primaryEmail ?? 'No email provided',
                tag: t.type ?? t.category ?? t.segment ?? 'Tenant',
            })),
        [tenantsRaw]
    );

    const landlordOptions: NormalizedParty[] = useMemo(
        () =>
            landlordsRaw.map((l, idx) => ({
                raw: l,
                id: String(l.id ?? l._id ?? l.landlordId ?? idx),
                name:
                    l.name ??
                    l.companyName ??
                    l.legalName ??
                    l.fullName ??
                    'Unnamed Landlord',
                email:
                    l.email ?? l.contactEmail ?? l.primaryEmail ?? 'No email provided',
                tag: l.type ?? l.category ?? l.segment ?? 'Landlord',
            })),
        [landlordsRaw]
    );

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Page header */}

                {isUploading && <LoadingOverlay visible />}

                <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 shadow-sm">
                    <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500 text-white shadow-sm">
                            <UploadCloud className="h-5 w-5" />
                        </div>

                        {/* Title + subtitle + blue pill bar */}
                        <div className="flex-1">
                            <h1 className="text-base font-semibold text-gray-900">Upload Lease</h1>
                            <p className="mt-0.5 text-xs text-gray-600">
                                Upload lease documents for AI analysis, tenant review, and digital signature
                                workflow.
                            </p>

                            {/* blue bar */}
                            <div className="mt-3 inline-flex w-full items-center gap-4 rounded-lg bg-blue-50 px-4 py-2 text-[11px] text-blue-800">
                                <div className="inline-flex items-center gap-1.5">
                                    <FileText className="h-3.5 w-3.5" />
                                    <span>Supported formats: PDF, DOCX</span>
                                </div>

                                <div className="inline-flex items-center gap-1.5">
                                    <Info className="h-3.5 w-3.5" />
                                    <span>AI-powered clause analysis</span>
                                </div>

                                <div className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>Automatic tenant notification</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <Formik
                    initialValues={{
                        leaseTitle: '',
                        tenantId: '',
                        tenantSearch: '',
                        landlordId: '',
                        landlordSearch: '',
                        files: null as FileList | null,
                        enableOcr: false,
                        runAiParsing: true,
                        apiError: '' as string | null, // NEW (held in status)
                    }}
                    validationSchema={UploadLeaseSchema}
                    onSubmit={async (values, { setSubmitting, setStatus }) => {
                        setIsUploading(true); // NEW
                        try {
                            setStatus({ apiError: '' });

                            const tenant = tenantOptions.find((t) => t.id === values.tenantId);
                            const landlord = landlordOptions.find((l) => l.id === values.landlordId);

                            const payload = {
                                title: values.leaseTitle,
                                tenant_email: tenant?.email ?? '',
                                landlord_email: landlord?.email ?? '',
                            };

                            const formData = new FormData();
                            formData.append('title', payload.title);
                            formData.append('tenant_email', payload.tenant_email);
                            formData.append('landlord_email', payload.landlord_email);
                            formData.append('enable_ocr', String(values.enableOcr));
                            formData.append('run_ai_parsing', String(values.runAiParsing));

                            if (values.files instanceof FileList) {
                                Array.from(values.files).forEach((file) =>
                                    formData.append('file', file)
                                );
                            }

                            const res = await uploadLeaseApi(formData);

                            const lease =
                                res?.data?.lease ?? res?.data?.data ?? res?.data ?? null;

                            const id =
                                lease?.id ??
                                lease?._id ??
                                lease?.leaseId ??
                                res?.data?.id ??
                                res?.data?._id;

                            if (!id) {
                                throw new Error('Lease ID missing from upload response');
                            }

                            router.push(`/dashboard/pages/lease/view/${id}`);
                        } catch (error: any) {
                            const msg =
                                error?.response?.data?.message ||
                                error?.message ||
                                'Failed to upload lease';
                            setStatus({ apiError: msg });
                            console.error('Upload lease error:', error);
                        } finally {
                            setSubmitting(false);
                            setIsUploading(false); // NEW
                        }
                    }}

                >
                    {({
                        values,
                        setFieldValue,
                        errors,
                        isSubmitting,
                        isValid,
                    }) => {
                        const leaseInfoInvalid =
                            !!errors.leaseTitle || !!errors.tenantId || !!errors.landlordId;
                        const documentsInvalid = !!errors.files;

                        const selectedTenant = tenantOptions.find(
                            (t) => t.id === values.tenantId
                        );
                        const selectedLandlord = landlordOptions.find(
                            (l) => l.id === values.landlordId
                        );

                        const filteredTenants = tenantOptions.filter((t) =>
                            t.name
                                .toLowerCase()
                                .includes(values.tenantSearch.toLowerCase().trim())
                        );

                        const filteredLandlords = landlordOptions.filter((l) =>
                            l.name
                                .toLowerCase()
                                .includes(values.landlordSearch.toLowerCase().trim())
                        );

                        return (
                            <Form>
                                <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                                    {/* LEFT COLUMN */}
                                    <div className="space-y-6">
                                        {/* Lease Information */}
                                        <section className="bg-white border border-gray-200 rounded-xl shadow-sm">
                                            <div className="border-b border-gray-100 px-6 py-4 flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-blue-500" />
                                                <h2 className="text-sm font-semibold text-gray-900">
                                                    Lease Information
                                                </h2>
                                            </div>

                                            <div className="px-6 pb-6 pt-4 space-y-4">
                                                {/* Lease Title */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                                        Lease Title<span className="text-red-500"> *</span>
                                                    </label>
                                                    <Field
                                                        name="leaseTitle"
                                                        placeholder="e.g., Downtown Office Lease Agreement"
                                                        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    />
                                                    <ErrorMessage
                                                        name="leaseTitle"
                                                        component="p"
                                                        className="mt-1 text-xs text-red-500"
                                                    />
                                                </div>

                                                {/* Tenant selector */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                                        Tenant<span className="text-red-500"> *</span>
                                                    </label>

                                                    <button
                                                        type="button"
                                                        className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-left text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    >
                                                        <span>
                                                            {selectedTenant
                                                                ? selectedTenant.name
                                                                : 'Select or search for tenant...'}
                                                        </span>
                                                    </button>

                                                    <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50">
                                                        <div className="border-b border-gray-200 px-3 py-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Search tenants..."
                                                                value={values.tenantSearch}
                                                                onChange={(e) =>
                                                                    setFieldValue('tenantSearch', e.target.value)
                                                                }
                                                                className="block w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                            />
                                                        </div>

                                                        <div className="max-h-40 overflow-y-auto">
                                                            {tenantsLoading && (
                                                                <div className="px-3 py-3 text-[11px] text-gray-500">
                                                                    Loading tenants...
                                                                </div>
                                                            )}

                                                            {tenantsError && !tenantsLoading && (
                                                                <div className="px-3 py-3 text-[11px] text-red-500">
                                                                    {tenantsError}
                                                                </div>
                                                            )}

                                                            {!tenantsLoading &&
                                                                !tenantsError &&
                                                                filteredTenants.length === 0 && (
                                                                    <div className="px-3 py-3 text-[11px] text-gray-500">
                                                                        No tenants found.
                                                                    </div>
                                                                )}

                                                            {!tenantsLoading &&
                                                                !tenantsError &&
                                                                filteredTenants.length > 0 && (
                                                                    <ul className="divide-y divide-gray-100">
                                                                        {filteredTenants.map((tenant) => (
                                                                            <li
                                                                                key={tenant.id}
                                                                                className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 text-xs ${values.tenantId === tenant.id
                                                                                    ? 'bg-blue-50'
                                                                                    : 'bg-white hover:bg-gray-50'
                                                                                    }`}
                                                                                onClick={() => {
                                                                                    setFieldValue('tenantId', tenant.id);
                                                                                }}
                                                                            >
                                                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-700">
                                                                                    {tenant.name.charAt(0)}
                                                                                </div>
                                                                                <div className="flex-1">
                                                                                    <p className="font-medium text-gray-900">
                                                                                        {tenant.name}
                                                                                    </p>
                                                                                    <p className="text-[11px] text-gray-500">
                                                                                        {tenant.email}
                                                                                    </p>
                                                                                </div>
                                                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">
                                                                                    {tenant.tag}
                                                                                </span>
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                )}
                                                        </div>
                                                    </div>

                                                    <ErrorMessage
                                                        name="tenantId"
                                                        component="p"
                                                        className="mt-1 text-xs text-red-500"
                                                    />
                                                </div>

                                                {/* Landlord selector */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                                        Landlord<span className="text-red-500"> *</span>
                                                    </label>

                                                    <button
                                                        type="button"
                                                        className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-left text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    >
                                                        <span>
                                                            {selectedLandlord
                                                                ? selectedLandlord.name
                                                                : 'Select or search for landlord...'}
                                                        </span>
                                                    </button>

                                                    <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50">
                                                        <div className="border-b border-gray-200 px-3 py-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Search landlords..."
                                                                value={values.landlordSearch}
                                                                onChange={(e) =>
                                                                    setFieldValue('landlordSearch', e.target.value)
                                                                }
                                                                className="block w-full rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                            />
                                                        </div>

                                                        <div className="max-h-40 overflow-y-auto">
                                                            {landlordsLoading && (
                                                                <div className="px-3 py-3 text-[11px] text-gray-500">
                                                                    Loading landlords...
                                                                </div>
                                                            )}

                                                            {landlordsError && !landlordsLoading && (
                                                                <div className="px-3 py-3 text-[11px] text-red-500">
                                                                    {landlordsError}
                                                                </div>
                                                            )}

                                                            {!landlordsLoading &&
                                                                !landlordsError &&
                                                                filteredLandlords.length === 0 && (
                                                                    <div className="px-3 py-3 text-[11px] text-gray-500">
                                                                        No landlords found.
                                                                    </div>
                                                                )}

                                                            {!landlordsLoading &&
                                                                !landlordsError &&
                                                                filteredLandlords.length > 0 && (
                                                                    <ul className="divide-y divide-gray-100">
                                                                        {filteredLandlords.map((landlord) => (
                                                                            <li
                                                                                key={landlord.id}
                                                                                className={`flex cursor-pointer items-center gap-3 px-3 py-2.5 text-xs ${values.landlordId === landlord.id
                                                                                    ? 'bg-blue-50'
                                                                                    : 'bg-white hover:bg-gray-50'
                                                                                    }`}
                                                                                onClick={() => {
                                                                                    setFieldValue(
                                                                                        'landlordId',
                                                                                        landlord.id
                                                                                    );
                                                                                }}
                                                                            >
                                                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-700">
                                                                                    {landlord.name.charAt(0)}
                                                                                </div>
                                                                                <div className="flex-1">
                                                                                    <p className="font-medium text-gray-900">
                                                                                        {landlord.name}
                                                                                    </p>
                                                                                    <p className="text-[11px] text-gray-500">
                                                                                        {landlord.email}
                                                                                    </p>
                                                                                </div>
                                                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">
                                                                                    {landlord.tag}
                                                                                </span>
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                )}
                                                        </div>
                                                    </div>

                                                    <ErrorMessage
                                                        name="landlordId"
                                                        component="p"
                                                        className="mt-1 text-xs text-red-500"
                                                    />
                                                </div>
                                            </div>
                                        </section>

                                        {/* Upload Lease Document */}
                                        <section className="bg-white border border-gray-200 rounded-xl shadow-sm">
                                            <div className="border-b border-gray-100 px-6 py-4 flex items-center gap-2">
                                                <UploadCloud className="h-4 w-4 text-blue-500" />
                                                <h2 className="text-sm font-semibold text-gray-900">
                                                    Upload Lease Document
                                                </h2>
                                            </div>

                                            <div className="px-6 pb-6 pt-4 space-y-4">
                                                {/* Dropzone-style uploader */}
                                                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center">
                                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
                                                        <UploadCloud className="h-6 w-6 text-blue-500" />
                                                    </div>
                                                    <p className="mt-4 text-sm font-medium text-gray-900">
                                                        Drag and drop your lease documents
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        or click to browse and select files
                                                    </p>

                                                    <div className="mt-4">
                                                        <label className="inline-flex cursor-pointer items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                                                            <span>Choose Files</span>
                                                            <input
                                                                type="file"
                                                                multiple
                                                                className="hidden"
                                                                onChange={(event) => {
                                                                    const files = event.currentTarget.files;
                                                                    setFieldValue('files', files);
                                                                }}
                                                                accept=".pdf,.doc,.docx"
                                                            />
                                                        </label>
                                                    </div>

                                                    <p className="mt-3 text-[11px] text-gray-500">
                                                        Supported formats: PDF, DOCX. Maximum file size: 30MB.
                                                    </p>

                                                    {values.files instanceof FileList &&
                                                        values.files.length > 0 && (
                                                            <div className="mt-4 text-left">
                                                                <p className="text-[11px] font-medium text-gray-700 mb-1">
                                                                    Selected files:
                                                                </p>
                                                                <ul className="space-y-1 text-[11px] text-gray-600">
                                                                    {Array.from(values.files).map((file) => (
                                                                        <li key={file.name}>{file.name}</li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}

                                                    <ErrorMessage
                                                        name="files"
                                                        component="p"
                                                        className="mt-2 text-xs text-red-500"
                                                    />
                                                </div>

                                                {/* Processing Options */}
                                                <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50">
                                                    <div className="border-b border-gray-200 px-4 py-3">
                                                        <p className="text-xs font-semibold text-gray-900">
                                                            Processing Options
                                                        </p>
                                                    </div>

                                                    <div className="space-y-2 px-4 py-3">
                                                        {/* Enable OCR */}
                                                        <div className="flex items-center justify-between gap-4">
                                                            <div>
                                                                <p className="text-xs font-medium text-gray-900">
                                                                    Enable OCR
                                                                </p>
                                                                <p className="text-[11px] text-gray-500">
                                                                    Extract text from scanned documents.
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setFieldValue('enableOcr', !values.enableOcr)
                                                                }
                                                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${values.enableOcr
                                                                    ? 'bg-blue-600'
                                                                    : 'bg-gray-300'
                                                                    }`}
                                                            >
                                                                <span
                                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${values.enableOcr
                                                                        ? 'translate-x-4'
                                                                        : 'translate-x-1'
                                                                        }`}
                                                                />
                                                            </button>
                                                        </div>

                                                        {/* Run AI parsing */}
                                                        <div className="flex items-center justify-between gap-4 rounded-lg bg-blue-50 px-3 py-3">
                                                            <div>
                                                                <p className="text-xs font-medium text-blue-900">
                                                                    Run AI Parsing After Upload
                                                                </p>
                                                                <p className="text-[11px] text-blue-700">
                                                                    Automatically analyze lease terms and clauses.
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setFieldValue(
                                                                        'runAiParsing',
                                                                        !values.runAiParsing
                                                                    )
                                                                }
                                                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${values.runAiParsing
                                                                    ? 'bg-blue-600'
                                                                    : 'bg-gray-300'
                                                                    }`}
                                                            >
                                                                <span
                                                                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${values.runAiParsing
                                                                        ? 'translate-x-4'
                                                                        : 'translate-x-1'
                                                                        }`}
                                                                />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </section>
                                    </div>

                                    {/* RIGHT COLUMN */}
                                    <div className="space-y-4">
                                        {/* Upload Status */}
                                        <section className="bg-white border border-gray-200 rounded-xl shadow-sm">
                                            <div className="border-b border-gray-100 px-5 py-3 flex items-center gap-2">
                                                <Info className="h-4 w-4 text-blue-500" />
                                                <h2 className="text-sm font-semibold text-gray-900">
                                                    Upload Status
                                                </h2>
                                            </div>
                                            <div className="px-5 py-4 space-y-3 text-xs">
                                                <div>
                                                    <p className="mb-1 font-medium text-gray-800">
                                                        Lease Information
                                                    </p>
                                                    <div className="flex items-center gap-1.5 text-red-500">
                                                        <AlertCircle className="h-3.5 w-3.5" />
                                                        <span>
                                                            {leaseInfoInvalid
                                                                ? 'Required fields missing'
                                                                : 'All required fields complete'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="mb-1 font-medium text-gray-800">
                                                        Documents
                                                    </p>
                                                    <div
                                                        className={`flex items-center gap-1.5 ${documentsInvalid
                                                            ? 'text-red-500'
                                                            : 'text-emerald-600'
                                                            }`}
                                                    >
                                                        {documentsInvalid ? (
                                                            <AlertCircle className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                        )}
                                                        <span>
                                                            {documentsInvalid
                                                                ? 'No files uploaded'
                                                                : 'Files ready for upload'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {(leaseInfoInvalid || documentsInvalid) && (
                                                    <div className="mt-3 rounded-lg bg-[#FEF2F2] px-3 py-2 text-[11px] text-red-600">
                                                        <p className="font-medium">Required:</p>
                                                        <ul className="mt-1 list-disc pl-4 space-y-0.5">
                                                            {documentsInvalid && <li>No files uploaded</li>}
                                                            {leaseInfoInvalid && (
                                                                <li>Required fields missing</li>
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </section>

                                        {/* AI Analysis Enabled */}
                                        <section className="rounded-xl border border-blue-200 bg-blue-50 shadow-sm px-5 py-4 text-xs">
                                            <div className="mb-3 flex items-center gap-2">
                                                <FileText className="h-4 w-4 text-blue-700" />
                                                <h2 className="text-sm font-semibold text-blue-900">
                                                    AI Analysis Enabled
                                                </h2>
                                            </div>
                                            <ul className="space-y-1.5 text-blue-900">
                                                <li className="flex items-start gap-2">
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5" />
                                                    <span>Extract key lease terms and dates</span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5" />
                                                    <span>Identify important clauses and risks</span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5" />
                                                    <span>Generate clause-by-clause breakdown</span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5" />
                                                    <span>Notify tenant for review</span>
                                                </li>
                                            </ul>
                                        </section>

                                        {/* Upload and Continue */}
                                        <section className="bg-white border border-gray-200 rounded-xl shadow-sm px-5 py-4 text-xs">
                                            <button
                                                type="submit"
                                                disabled={!isValid || isSubmitting}
                                                className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm transition ${!isValid || isSubmitting
                                                    ? 'bg-blue-300 cursor-not-allowed'
                                                    : 'bg-blue-600 hover:bg-blue-700'
                                                    }`}
                                            >
                                                <span>Upload and Continue</span>
                                            </button>
                                            <p className="mt-2 text-[11px] text-gray-500 text-center">
                                                Will redirect to lease review after AI analysis.
                                            </p>
                                        </section>

                                        {/* Need Help */}
                                        <section className="bg-white border border-gray-200 rounded-xl shadow-sm px-5 py-4 text-xs">
                                            <h2 className="text-sm font-semibold text-gray-900 mb-1.5">
                                                Need Help?
                                            </h2>
                                            <p className="text-[11px] text-gray-600 mb-2.5">
                                                Having trouble uploading your lease document? Our support
                                                team is here to help.
                                            </p>

                                            <p className="mb-1 text-[11px] font-medium text-gray-800">
                                                Common issues:
                                            </p>
                                            <ul className="mb-3 list-disc pl-4 space-y-0.5 text-[11px] text-gray-600">
                                                <li>File size too large (max 30MB)</li>
                                                <li>Unsupported file format</li>
                                                <li>Scanned documents need OCR enabled</li>
                                            </ul>

                                            <div className="space-y-0.5 text-[11px] text-gray-700">
                                                <p>
                                                    <span className="font-medium">Contact Support</span>
                                                </p>
                                                <p>(123) 456 789</p>
                                            </div>
                                        </section>
                                    </div>
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </div>
        </DashboardLayout>
    );
}
