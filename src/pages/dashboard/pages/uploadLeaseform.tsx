/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState } from 'react';
import { Formik, Form, FormikProps, FormikHelpers } from 'formik';
import { useRouter } from 'next/router';
import { DashboardLayout } from '@/components/layouts';
import Config from '@/config/index';
import ls from 'localstorage-slim';

import { FileData } from '@/types/loi';
import { PageHeader } from '@/components/uploadLeaseForm/PageHeader';
import { FileUpload } from '@/components/uploadLeaseForm/FileUpload';
import { UploadedFiles } from '@/components/uploadLeaseForm/UploadedFile';
import { ContextForm } from '@/components/uploadLeaseForm/ContextForm';
import { AIBenefits } from '@/components/uploadLeaseForm/AIBenefits';
import { HelpSection } from '@/components/uploadLeaseForm/HelpSection';
import { SubmitButton } from '@/components/buttons/submitButton';
import Toast from '@/components/Toast';
import axios from 'axios';
import { Plus, Eye, Edit } from 'lucide-react';
import Image from 'next/image';
import { formatDate } from '@/utils/dateFormatter';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { getDraftLeasesAsync } from '@/services/lease/asyncThunk';
import { selectLease } from '@/redux/slices/leaseSlice';

type UploadFormValues = {
  title: string;
  leaseId: string;     
  leaseTitle: string; 
};

type LeaseDraft = {
  id: string;
  title: string;
  propertyAddress?: string;
  updated_at?: string | null;
  submit_status?: string;
};

function buildAddress(row: any): string {
  const p = row?.PREMISES_PROPERTY_DETAILS || {};
  const parts = [
    p.property_address_line1,
    p.property_address_line2,
    p.property_city,
    p.property_state,
    p.property_zip,
  ].filter(Boolean);
  return parts.join(', ');
}

const UploadLeaseForm: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<FileData | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const router = useRouter();
  const goCreate = () => router.push('/dashboard/pages/createLeaseform');

  const dispatch = useAppDispatch();
  const { isLoading: loadingDrafts, leaseList, leaseError } = useAppSelector(selectLease);

  useEffect(() => {
    dispatch(getDraftLeasesAsync()).unwrap?.().catch(() => { });
  }, [dispatch]);

  const rawDrafts: any[] =
    (leaseList as any)?.my_lease ??
    (leaseList as any)?.data?.leases ??
    (leaseList as any)?.leases ??
    [];

  const drafts: LeaseDraft[] = Array.isArray(rawDrafts)
    ? rawDrafts.map((row: any) => {
      const id = row._id ?? row.id ?? row.lease_id;

      const title =
        row.BASIC_INFORMATION?.title ??
        row.lease_title ??
        row.title ??
        'Untitled Lease';

      // Use parentheses to avoid TS5076, then allow empty-string fallback with ||
      const propertyAddressCandidate =
        row.propertyAddress ??
        row.property_address ??
        buildAddress(row);

      const propertyAddress = (propertyAddressCandidate) || '';

      const updated_at =
        row.updated_at ??
        row.updatedAt ??
        row.modifiedAt ??
        row.createdAt ??
        null;

      const submit_status = row.submit_status ?? row.status ?? 'Draft';

      return { id, title, propertyAddress, updated_at, submit_status };
    })
    : [];

  const initialValues: UploadFormValues = {
    title: '',
    leaseId: "",
    leaseTitle: "",
  };

  const MAX_MB = 10;
  const ALLOWED = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  function validateLeaseFile(file: File): string | null {
    if (!ALLOWED.includes(file.type)) return 'Only PDF or DOCX files are allowed.';
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_MB) return `File too large: ${sizeMb.toFixed(1)} MB (max ${MAX_MB} MB).`;
    return null;
  }

  const handleSubmit = async (
    values: UploadFormValues,
    { setSubmitting }: FormikHelpers<UploadFormValues>
  ) => {
    try {
      const token = ls.get('access_token', { decrypt: true });
      if (!token) throw new Error('Authentication token not found');

      if (uploadedFile?.file) {
        const sizeErr = validateLeaseFile(uploadedFile.file);
        if (sizeErr) {
          Toast.fire({ icon: 'error', title: sizeErr });
          return;
        }

        const form = new FormData();
        form.append('file', uploadedFile.file);

        const response = await axios.post(`${Config.API_ENDPOINT}/leases/submit_by_file`, form, {
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
        });

        const leaseId = response.data?.data?.id ?? response.data?.data?.lease_id;
        if (leaseId) {
          router.push(`/dashboard/pages/lease/edit/${leaseId}`);
        } else {
          Toast.fire({ icon: 'error', title: 'Upload succeeded but lease ID missing.' });
        }
      } else {
        if (!values.leaseId) {
          Toast.fire({ icon: 'error', title: 'Please select a draft lease to submit.' });
          return;
        }

        const response = await axios.post(
          `${Config.API_ENDPOINT}/leases/submit_by_loi/${values.leaseId}`,
          {},
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
              'ngrok-skip-browser-warning': 'true',
            },
          }
        );

        const leaseId = response?.data?.data?.lease_id ?? response?.data?.data?.id;
        if (leaseId) {
          router.push(`/dashboard/pages/lease/edit/${leaseId}`);
        } else {
          Toast.fire({ icon: 'error', title: 'Submission succeeded but lease ID missing.' });
        }
      }
    } catch (err) {
      console.error('Upload error', err);
      Toast.fire({ icon: 'error', title: 'Upload failed. Try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const openDetail = (id: string) => {
    router.push(`/dashboard/pages/lease/view/${id}`);
  };

  const onEdit = (id: string) => {
    router.push(`/dashboard/pages/lease/edit/${id}`);
  };

  return (
    <DashboardLayout>
      <button
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
        onClick={goCreate}
      >
        <Plus className="w-4 h-4" />
        Add Lease
      </button>

      <div className="flex items-center justify-between mt-6">
        <PageHeader />
      </div>

      <div className="w-full max-w-7xl xl:max-w-none mt-6 mx-auto px-4 sm:px-0">
        <Formik<UploadFormValues> initialValues={initialValues} onSubmit={handleSubmit}>
          {({ setFieldValue, isSubmitting }: FormikProps<UploadFormValues>) => (
            <Form>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 space-y-6">
                  <FileUpload
                    uploadedFile={uploadedFile}
                    setUploadedFile={setUploadedFile}
                    setFieldValue={setFieldValue}
                  />

                  {uploadedFile && (
                    <UploadedFiles
                      uploadedFile={uploadedFile}
                      setUploadedFile={setUploadedFile}
                      setFieldValue={setFieldValue}
                      check={false}
                    />
                  )}
                </div>

                <div className="space-y-6">
                  <ContextForm />
                  <AIBenefits />
                  <HelpSection />
                </div>
              </div>

              <SubmitButton isSubmitting={isSubmitting} />
            </Form>
          )}
        </Formik>
      </div>

      {/* Draft Leases List */}
      <div className="bg-white rounded-lg shadow-sm mt-8 overflow-hidden">
        <div className="border-b p-6">
          <h2 className="text-xl font-semibold text-gray-900">My Draft Leases</h2>
        </div>

        {leaseError ? (
          <div className="px-6 py-8 text-center text-sm text-red-600">
            {leaseError || 'Failed to load draft leases'}
          </div>
        ) : loadingDrafts ? (
          <div className="px-6 py-8 text-center text-sm text-gray-500">Loading drafts…</div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto min-w-[880px]">
              <DraftLeasesList items={drafts} onView={openDetail} onEdit={onEdit} />
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-gray-200">
              {drafts?.length ? (
                drafts.map((d) => (
                  <div key={d.id} className="px-4 py-4">
                    <div className="flex items-center">
                      <Image
                        src="/loititle.png"
                        alt="Lease"
                        width={32}
                        height={32}
                        className="mr-3"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {d.title}
                        </div>
                        <div className="text-xs text-gray-600 truncate">
                          {d.propertyAddress || '—'}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {d.updated_at ? formatDate(d.updated_at) : '—'}
                        </div>
                        <div className="mt-1">
                          <span className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                            {d.submit_status || 'Draft'}
                          </span>
                        </div>
                      </div>

                      <div className="ml-3 flex flex-col gap-2">
                        <button
                          className="p-1.5 hover:bg-gray-100 rounded"
                          onClick={() => openDetail(d.id)}
                          aria-label="View"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          className="p-1.5 hover:bg-gray-100 rounded"
                          onClick={() => onEdit(d.id)}
                          aria-label="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-sm text-gray-500">
                  No draft leases yet.
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {openCreate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="w-full max-w-5xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-lg font-semibold">Create Lease</h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setOpenCreate(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

/** Desktop list (table-like) for Draft Leases */
function DraftLeasesList({
  items,
  onView,
  onEdit,
}: {
  items: LeaseDraft[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  if (!items?.length)
    return (
      <div className="px-6 py-8 text-center text-sm text-gray-500">No draft leases yet.</div>
    );

  return (
    <div className="divide-y divide-gray-200">
      {items.map((lease) => (
        <div
          key={lease.id}
          className="px-6 py-4 hover:bg-gray-50 grid grid-cols-12 items-center"
        >
          <div className="col-span-3 flex items-center min-w-0">
            <Image src="/loititle.png" alt="Lease" width={36} height={36} className="mr-3" />
            <div className="text-sm font-medium text-gray-900 truncate">{lease.title}</div>
          </div>

          <div className="col-span-3 min-w-0 text-sm text-gray-600 truncate">
            {lease.propertyAddress || '—'}
          </div>

          <div className="col-span-2 text-sm text-gray-600">
            {lease.updated_at ? formatDate(lease.updated_at) : '—'}
          </div>

          <div className="col-span-2">
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
              {lease.submit_status || 'Draft'}
            </span>
          </div>

          <div className="col-span-2 flex items-center space-x-2">
            <button
              className="p-1 hover:bg-gray-100 rounded"
              onClick={() => onView(lease.id)}
              aria-label="View"
            >
              <Eye className="w-4 h-4 text-gray-600" />
            </button>
            <button
              className="p-1 hover:bg-gray-100 rounded"
              onClick={() => onEdit(lease.id)}
              aria-label="Edit"
            >
              <Edit className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default UploadLeaseForm;
