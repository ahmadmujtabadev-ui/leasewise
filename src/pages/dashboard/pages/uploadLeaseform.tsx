/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Formik, Form, FormikProps, FormikHelpers } from "formik";
import { useRouter } from "next/router";
import Image from "next/image";
import axios from "axios";
import ls from "localstorage-slim";
import { Plus, ChevronRight } from "lucide-react";

import { DashboardLayout } from "@/components/layouts";
import Config from "@/config/index";
import Toast from "@/components/Toast";
import { FileUpload } from "@/components/uploadLeaseForm/FileUpload";
import { UploadedFiles } from "@/components/uploadLeaseForm/UploadedFile";
import { ContextForm } from "@/components/uploadLeaseForm/ContextForm";
import { AIBenefits } from "@/components/uploadLeaseForm/AIBenefits";
import { HelpSection } from "@/components/uploadLeaseForm/HelpSection";
import { SubmitButton } from "@/components/buttons/submitButton";
import { formatDate } from "@/utils/dateFormatter";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getDraftLeasesAsync } from "@/services/lease/asyncThunk";
import { selectLease } from "@/redux/slices/leaseSlice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import type { FileData } from "@/types/loi";

import { FEATURE_IDS } from "@/constants/featureIds";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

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
  return parts.join(", ");
}

function normalizeStatus(status?: string) {
  return (status || "").trim().toLowerCase();
}

function getLeaseRouteByStatus(status: string | undefined, id: string) {
  const s = normalizeStatus(status);
  if (!id) return "/dashboard/pages/lease";

  if (s.includes("draft")) return `/dashboard/pages/lease/edit/${id}`;
  if (s.includes("continue")) return `/dashboard/pages/lease/submit/${id}`;

  return `/dashboard/pages/lease/edit/${id}`;
}

const UploadLeaseForm: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<FileData | null>(null);
  const [openCreate, setOpenCreate] = useState(false);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { isLoading: loadingDrafts, leaseList, leaseError } = useAppSelector(selectLease);

  const gate = useFeatureGate(FEATURE_IDS.DRAFT_LEASE as any, {
    title: "Lease AI is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const { confirm, ConfirmModal } = useConfirmDeduction();

  const require = useCallback(() => gate.requireAccess(), [gate]);

  const requireAndConfirm = useCallback(
    async () => {
      if (!gate.requireAccess()) return false;

      const ok = await confirm({
        title: "Confirm before processing",
        description: (
          <>
            This will <span className="font-semibold">process your document</span> and{" "}
            <span className="font-semibold">deduct credits</span>. This action{" "}
            <span className="font-semibold">cannot be undone</span>.
          </>
        ),
        bullets: [
          "Charges happen immediately when you continue.",
          "Make sure the selected file/draft is correct.",
          "This action cannot be reversed.",
        ],
        variant: "danger",
        confirmText: "I agree, continue",
      });

      return ok;
    },
    [gate, confirm]
  );

  useEffect(() => {
    dispatch(getDraftLeasesAsync()).unwrap?.().catch(() => {});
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
          "Untitled Lease";

        const propertyAddressCandidate =
          row.propertyAddress ?? row.property_address ?? buildAddress(row);

        const updated_at =
          row.updated_at ??
          row.updatedAt ??
          row.modifiedAt ??
          row.createdAt ??
          null;

        const submit_status = row.submit_status ?? row.status ?? "Draft";

        return {
          id,
          title,
          propertyAddress: propertyAddressCandidate || "",
          updated_at,
          submit_status,
        };
      })
    : [];

  const initialValues: UploadFormValues = {
    title: "",
    leaseId: "",
    leaseTitle: "",
  };

  const MAX_MB = 10;
  const ALLOWED = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  function validateLeaseFile(file: File): string | null {
    if (!ALLOWED.includes(file.type)) return "Only PDF or DOCX files are allowed.";
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_MB) return `File too large: ${sizeMb.toFixed(1)} MB (max ${MAX_MB} MB).`;
    return null;
  }

  const goCreate = () => {
    if (!require()) return;
    router.push("/dashboard/pages/createLeaseform");
  };

  const openLease = (id: string, status?: string) => {
    const href = getLeaseRouteByStatus(status, id);
    router.push(href);
  };

  const clearInput = () => {
    if (inputRef.current) inputRef.current.value = "";
  };

  // ✅ Gate file selection too (prevents file getting set while locked)
  const setUploadedFileGated = (file: FileData | null) => {
    if (file) return;
    setUploadedFile(file);
  };

  const handleSubmit = async (
    values: UploadFormValues,
    { setSubmitting }: FormikHelpers<UploadFormValues>
  ) => {
    try {
      // ✅ gate + confirm before any paid processing
      const ok = await requireAndConfirm();
      if (!ok) return;

      const token = ls.get("access_token", { decrypt: true });
      if (!token) throw new Error("Authentication token not found");

      // Upload file flow
      if (uploadedFile?.file) {
        const sizeErr = validateLeaseFile(uploadedFile.file);
        if (sizeErr) {
          Toast.fire({ icon: "error", title: sizeErr });
          return;
        }

        const form = new FormData();
        form.append("file", uploadedFile.file);

        const response = await axios.post(`${Config.API_ENDPOINT}/leases/submit_by_file`, form, {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        });

        const leaseId = response.data?.data?.id ?? response.data?.data?.lease_id;
        if (leaseId) {
          router.push(`/dashboard/pages/lease/edit/${leaseId}`);
        } else {
          Toast.fire({ icon: "error", title: "Upload succeeded but lease ID missing." });
        }

        return;
      }

      // Submit existing lease flow
      if (!values.leaseId) {
        Toast.fire({ icon: "error", title: "Please select a draft lease to submit." });
        return;
      }

      const response = await axios.post(
        `${Config.API_ENDPOINT}/leases/submit_by_loi/${values.leaseId}`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      const leaseId = response?.data?.data?.lease_id ?? response?.data?.data?.id;
      if (leaseId) {
        router.push(`/dashboard/pages/lease/edit/${leaseId}`);
      } else {
        Toast.fire({ icon: "error", title: "Submission succeeded but lease ID missing." });
      }
    } catch (err) {
      console.error("Upload error", err);
      Toast.fire({ icon: "error", title: "Upload failed. Try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      {ConfirmModal}

      {/* TOP INFO BANNER */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mt-6">
        <div className="flex items-start gap-4">
          <div className="bg-blue-500 rounded-lg p-3 flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload LOI Document</h2>
            <p className="text-gray-600">
              Upload your lease document and let our AI analyze the terms and conditions automatically.
            </p>

            {!gate.allowed ? (
              <p className="mt-2 text-sm text-amber-700">
                This is a paid feature. Upgrade to upload and process documents.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* FORM */}
      <div className="w-full max-w-7xl xl:max-w-none mt-6 mx-auto px-4 sm:px-0">
        <Formik<UploadFormValues> initialValues={initialValues} onSubmit={handleSubmit}>
          {({ values, setFieldValue, isSubmitting }: FormikProps<UploadFormValues>) => {
            const isLOISelected = !!values.leaseId;
            const isDocSelected = !!uploadedFile;
            const disableDraft = isLOISelected || isDocSelected;

            return (
              <Form>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <FileUpload
                            uploadedFile={uploadedFile}
                            setUploadedFile={setUploadedFileGated}
                            setFieldValue={setFieldValue}
                            isLOISelected={isLOISelected}
                          />

                          {uploadedFile && (
                            <UploadedFiles
                              uploadedFile={uploadedFile}
                              setUploadedFile={setUploadedFileGated}
                              setFieldValue={setFieldValue}
                              check={false}
                              onClear={clearInput}
                            />
                          )}

                          <div className={`pt-4 ${!isLOISelected ? "border-t border-gray-200" : ""}`}>
                            {!isLOISelected && (
                              <div className="text-center text-sm text-gray-600 mb-3">Or</div>
                            )}
                            <ContextForm isDocSelected={isDocSelected} />
                          </div>
                        </div>

                        <div className="space-y-4 h-full">
                          <div className="h-full rounded-2xl border border-gray-200 bg-white px-6 py-6 flex flex-col items-center justify-center text-center">
                            <h4 className="text-sm font-semibold text-gray-900 mb-3">
                              Or draft a lease from scratch
                            </h4>

                            <button
                              type="button"
                              onClick={() => {
                                if (!disableDraft) goCreate();
                              }}
                              disabled={disableDraft}
                              className={[
                                "flex items-center gap-2 px-4 py-2",
                                "bg-[#2D8EEF] hover:bg-[#257FE0]",
                                "text-white font-medium rounded-lg",
                                "transition-all duration-200 shadow-md hover:shadow-lg",
                                disableDraft ? "opacity-50 cursor-not-allowed hover:bg-[#2D8EEF]" : "",
                              ].join(" ")}
                            >
                              <Plus className="w-4 h-4" />
                              Draft Lease
                            </button>

                            <p className="text-xs text-gray-500 mt-3 max-w-xs">
                              Use the guided form to create a new lease without uploading any documents.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <AIBenefits />
                    <HelpSection />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <SubmitButton isSubmitting={isSubmitting} />
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>

      {/* DRAFT LIST */}
      <div className="bg-white rounded-lg shadow-sm mt-8 overflow-hidden">
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900">My Draft Leases</h2>
        </div>

        {leaseError ? (
          <div className="px-6 py-8 text-center text-sm text-red-600">
            {leaseError || "Failed to load draft leases"}
          </div>
        ) : loadingDrafts ? (
          <LoadingOverlay visible />
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto min-w-[880px]">
              <DraftLeasesList items={drafts} onOpen={openLease} />
            </div>

            <div className="md:hidden divide-y divide-gray-200">
              {drafts?.length ? (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => openLease(d.id, d.submit_status)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openLease(d.id, d.submit_status);
                      }
                    }}
                    className="px-4 py-4 cursor-pointer hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  >
                    <div className="flex items-center">
                      <Image src="/loititle.png" alt="Lease" width={32} height={32} className="mr-3" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{d.title}</div>
                        <div className="text-xs text-gray-600 truncate">{d.propertyAddress || "—"}</div>
                        <div className="mt-1 text-xs text-gray-500">
                          {d.updated_at ? formatDate(d.updated_at) : "—"}
                        </div>
                        <div className="mt-1">
                          <span className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                            {d.submit_status || "Draft"}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 ml-2 shrink-0" />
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

function DraftLeasesList({
  items,
  onOpen,
}: {
  items: LeaseDraft[];
  onOpen: (id: string, status?: string) => void;
}) {
  if (!items?.length) {
    return (
      <div className="px-6 py-8 text-center text-sm text-gray-500">
        No draft leases yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {items.map((lease) => (
        <div
          key={lease.id}
          role="button"
          tabIndex={0}
          onClick={() => onOpen(lease.id, lease.submit_status)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpen(lease.id, lease.submit_status);
            }
          }}
          className={[
            "px-6 py-4 grid grid-cols-12 items-center",
            "hover:bg-gray-50 cursor-pointer",
            "focus:outline-none focus:ring-2 focus:ring-blue-500/40",
          ].join(" ")}
        >
          <div className="col-span-3 flex items-center min-w-0">
            <Image src="/loititle.png" alt="Lease" width={36} height={36} className="mr-3" />
            <div className="text-sm font-medium text-gray-900 truncate">{lease.title}</div>
          </div>

          <div className="col-span-3 min-w-0 text-sm text-gray-600 truncate">
            {lease.propertyAddress || "—"}
          </div>

          <div className="col-span-2 text-sm text-gray-600">
            {lease.updated_at ? formatDate(lease.updated_at) : "—"}
          </div>

          <div className="col-span-2">
            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
              {lease.submit_status || "Draft"}
            </span>
          </div>

          <div className="col-span-2 flex justify-end">
            <span className="text-xs text-gray-400">Click to open</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default UploadLeaseForm;

// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import React, { useEffect, useRef, useState } from "react";
// import { Formik, Form, FormikProps, FormikHelpers } from "formik";
// import { useRouter } from "next/router";
// import Image from "next/image";
// import axios from "axios";
// import ls from "localstorage-slim";
// import { Plus, ChevronRight } from "lucide-react";

// import { DashboardLayout } from "@/components/layouts";
// import Config from "@/config/index";
// import Toast from "@/components/Toast";
// import { FileUpload } from "@/components/uploadLeaseForm/FileUpload";
// import { UploadedFiles } from "@/components/uploadLeaseForm/UploadedFile";
// import { ContextForm } from "@/components/uploadLeaseForm/ContextForm";
// import { AIBenefits } from "@/components/uploadLeaseForm/AIBenefits";
// import { HelpSection } from "@/components/uploadLeaseForm/HelpSection";
// import { SubmitButton } from "@/components/buttons/submitButton";
// import { formatDate } from "@/utils/dateFormatter";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { getDraftLeasesAsync } from "@/services/lease/asyncThunk";
// import { selectLease } from "@/redux/slices/leaseSlice";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import type { FileData } from "@/types/loi";

// type UploadFormValues = {
//   title: string;
//   leaseId: string;
//   leaseTitle: string;
// };

// type LeaseDraft = {
//   id: string;
//   title: string;
//   propertyAddress?: string;
//   updated_at?: string | null;
//   submit_status?: string;
// };

// function buildAddress(row: any): string {
//   const p = row?.PREMISES_PROPERTY_DETAILS || {};
//   const parts = [
//     p.property_address_line1,
//     p.property_address_line2,
//     p.property_city,
//     p.property_state,
//     p.property_zip,
//   ].filter(Boolean);
//   return parts.join(", ");
// }

// function normalizeStatus(status?: string) {
//   return (status || "").trim().toLowerCase();
// }

// /**
//  * ✅ Update mappings here if your backend uses different keywords.
//  * Current behavior:
//  * - Draft / Continue -> edit
//  * - Review -> submit
//  * - Submit -> submit (but "submitted" -> view)
//  * - Signature -> signature
//  * - Executed/Completed -> view
//  */
// function getLeaseRouteByStatus(status: string | undefined, id: string) {
//   const s = normalizeStatus(status);
//   console.log("s 69", s)
//   if (!id) return "/dashboard/pages/lease";

//   if (s.includes("draft")) {
//     return `/dashboard/pages/lease/edit/${id}`;
//   }

//   if (s.includes("continue")) {
//     return `/dashboard/pages/lease/submit/${id}`;
//   }

//   // fallback
//   return `/dashboard/pages/lease/edit/${id}`;
// }

// const UploadLeaseForm: React.FC = () => {
//   const [uploadedFile, setUploadedFile] = useState<FileData | null>(null);
//   const [openCreate, setOpenCreate] = useState(false);

//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const inputRef = useRef<HTMLInputElement | null>(null);

//   const { isLoading: loadingDrafts, leaseList, leaseError } = useAppSelector(selectLease);

//   useEffect(() => {
//     dispatch(getDraftLeasesAsync()).unwrap?.().catch(() => {});
//   }, [dispatch]);

//   const rawDrafts: any[] =
//     (leaseList as any)?.my_lease ??
//     (leaseList as any)?.data?.leases ??
//     (leaseList as any)?.leases ??
//     [];

//   const drafts: LeaseDraft[] = Array.isArray(rawDrafts)
//     ? rawDrafts.map((row: any) => {
//         const id = row._id ?? row.id ?? row.lease_id;

//         const title =
//           row.BASIC_INFORMATION?.title ??
//           row.lease_title ??
//           row.title ??
//           "Untitled Lease";

//         const propertyAddressCandidate =
//           row.propertyAddress ?? row.property_address ?? buildAddress(row);

//         const updated_at =
//           row.updated_at ??
//           row.updatedAt ??
//           row.modifiedAt ??
//           row.createdAt ??
//           null;

//         const submit_status = row.submit_status ?? row.status ?? "Draft";

//         return {
//           id,
//           title,
//           propertyAddress: propertyAddressCandidate || "",
//           updated_at,
//           submit_status,
//         };
//       })
//     : [];

//   const initialValues: UploadFormValues = {
//     title: "",
//     leaseId: "",
//     leaseTitle: "",
//   };

//   const MAX_MB = 10;
//   const ALLOWED = [
//     "application/pdf",
//     "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//   ];

//   function validateLeaseFile(file: File): string | null {
//     if (!ALLOWED.includes(file.type)) return "Only PDF or DOCX files are allowed.";
//     const sizeMb = file.size / (1024 * 1024);
//     if (sizeMb > MAX_MB) return `File too large: ${sizeMb.toFixed(1)} MB (max ${MAX_MB} MB).`;
//     return null;
//   }

//   const goCreate = () => router.push("/dashboard/pages/createLeaseform");

//   const openLease = (id: string, status?: string) => {
//     console.log(status)
//     const href = getLeaseRouteByStatus(status, id);
//     router.push(href);
//   };

//   const clearInput = () => {
//     if (inputRef.current) inputRef.current.value = "";
//   };

//   const handleSubmit = async (
//     values: UploadFormValues,
//     { setSubmitting }: FormikHelpers<UploadFormValues>
//   ) => {
//     try {
//       const token = ls.get("access_token", { decrypt: true });
//       if (!token) throw new Error("Authentication token not found");

//       // Upload file flow
//       if (uploadedFile?.file) {
//         const sizeErr = validateLeaseFile(uploadedFile.file);
//         if (sizeErr) {
//           Toast.fire({ icon: "error", title: sizeErr });
//           return;
//         }

//         const form = new FormData();
//         form.append("file", uploadedFile.file);

//         const response = await axios.post(`${Config.API_ENDPOINT}/leases/submit_by_file`, form, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "ngrok-skip-browser-warning": "true",
//           },
//         });

//         const leaseId = response.data?.data?.id ?? response.data?.data?.lease_id;
//         if (leaseId) {
//           // after upload, you may want to start editing
//           router.push(`/dashboard/pages/lease/edit/${leaseId}`);
//         } else {
//           Toast.fire({ icon: "error", title: "Upload succeeded but lease ID missing." });
//         }

//         return;
//       }

//       // Submit existing LOI flow
//       if (!values.leaseId) {
//         Toast.fire({ icon: "error", title: "Please select a draft lease to submit." });
//         return;
//       }

//       const response = await axios.post(
//         `${Config.API_ENDPOINT}/leases/submit_by_loi/${values.leaseId}`,
//         {},
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             "ngrok-skip-browser-warning": "true",
//           },
//         }
//       );

//       const leaseId = response?.data?.data?.lease_id ?? response?.data?.data?.id;
//       if (leaseId) {
//         router.push(`/dashboard/pages/lease/edit/${leaseId}`);
//       } else {
//         Toast.fire({ icon: "error", title: "Submission succeeded but lease ID missing." });
//       }
//     } catch (err) {
//       // eslint-disable-next-line no-console
//       console.error("Upload error", err);
//       Toast.fire({ icon: "error", title: "Upload failed. Try again." });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <DashboardLayout>
//       {/* TOP INFO BANNER */}
//       <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mt-6">
//         <div className="flex items-start gap-4">
//           <div className="bg-blue-500 rounded-lg p-3 flex-shrink-0">
//             <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
//               />
//             </svg>
//           </div>

//           <div className="flex-1">
//             <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload LOI Document</h2>
//             <p className="text-gray-600">
//               Upload your lease document and let our AI analyze the terms and conditions automatically.
//             </p>

//             <div className="flex flex-wrap gap-4 mt-4">
//               <div className="flex items-center gap-2 text-sm text-gray-600">
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
//                   />
//                 </svg>
//                 <span>Supported formats: PDF, DOCX</span>
//               </div>

//               <div className="flex items-center gap-2 text-sm text-gray-600">
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
//                   />
//                 </svg>
//                 <span>AI-powered analysis included</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* FORM */}
//       <div className="w-full max-w-7xl xl:max-w-none mt-6 mx-auto px-4 sm:px-0">
//         <Formik<UploadFormValues> initialValues={initialValues} onSubmit={handleSubmit}>
//           {({ values, setFieldValue, isSubmitting }: FormikProps<UploadFormValues>) => {
//             const isLOISelected = !!values.leaseId;
//             const isDocSelected = !!uploadedFile;
//             const disableDraft = isLOISelected || isDocSelected;

//             return (
//               <Form>
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//                   <div className="lg:col-span-2 space-y-6">
//                     <div className="bg-white rounded-lg shadow-sm p-6">
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         <div className="space-y-4">
//                           {/* File upload – disable when LOI selected */}
//                           <FileUpload
//                             uploadedFile={uploadedFile}
//                             setUploadedFile={setUploadedFile}
//                             setFieldValue={setFieldValue}
//                             isLOISelected={isLOISelected}
//                           />

//                           {uploadedFile && (
//                             <UploadedFiles
//                               uploadedFile={uploadedFile}
//                               setUploadedFile={setUploadedFile}
//                               setFieldValue={setFieldValue}
//                               check={false}
//                               onClear={clearInput}
//                             />
//                           )}

//                           <div className={`pt-4 ${!isLOISelected ? "border-t border-gray-200" : ""}`}>
//                             {!isLOISelected && (
//                               <div className="text-center text-sm text-gray-600 mb-3">Or</div>
//                             )}
//                             <ContextForm isDocSelected={isDocSelected} />
//                           </div>
//                         </div>

//                         <div className="space-y-4 h-full">
//                           <div className="h-full rounded-2xl border border-gray-200 bg-white px-6 py-6 flex flex-col items-center justify-center text-center">
//                             <h4 className="text-sm font-semibold text-gray-900 mb-3">
//                               Or draft a lease from scratch
//                             </h4>

//                             <button
//                               type="button"
//                               onClick={!disableDraft ? goCreate : undefined}
//                               disabled={disableDraft}
//                               className={[
//                                 "flex items-center gap-2 px-4 py-2",
//                                 "bg-[#2D8EEF] hover:bg-[#257FE0]",
//                                 "text-white font-medium rounded-lg",
//                                 "transition-all duration-200 shadow-md hover:shadow-lg",
//                                 disableDraft ? "opacity-50 cursor-not-allowed hover:bg-[#2D8EEF]" : "",
//                               ].join(" ")}
//                             >
//                               <Plus className="w-4 h-4" />
//                               Draft Lease
//                             </button>

//                             <p className="text-xs text-gray-500 mt-3 max-w-xs">
//                               Use the guided form to create a new lease without uploading any documents.
//                             </p>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="space-y-6">
//                     <AIBenefits />
//                     <HelpSection />
//                   </div>
//                 </div>

//                 <div className="mt-6 flex justify-end">
//                   <SubmitButton isSubmitting={isSubmitting} />
//                 </div>
//               </Form>
//             );
//           }}
//         </Formik>
//       </div>

//       {/* DRAFT LIST */}
//       <div className="bg-white rounded-lg shadow-sm mt-8 overflow-hidden">
//         <div className="border-b border-gray-200 p-6">
//           <h2 className="text-xl font-semibold text-gray-900">My Draft Leases</h2>
//         </div>

//         {leaseError ? (
//           <div className="px-6 py-8 text-center text-sm text-red-600">
//             {leaseError || "Failed to load draft leases"}
//           </div>
//         ) : loadingDrafts ? (
//           <LoadingOverlay visible />
//         ) : (
//           <>
//             {/* Desktop */}
//             <div className="hidden md:block overflow-x-auto min-w-[880px]">
//               <DraftLeasesList items={drafts} onOpen={openLease} />
//             </div>

//             {/* Mobile */}
//             <div className="md:hidden divide-y divide-gray-200">
//               {drafts?.length ? (
//                 drafts.map((d) => (
//                   <div
//                     key={d.id}
//                     role="button"
//                     tabIndex={0}
//                     onClick={() => openLease(d.id, d.submit_status)}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter" || e.key === " ") {
//                         e.preventDefault();
//                         openLease(d.id, d.submit_status);
//                       }
//                     }}
//                     className="px-4 py-4 cursor-pointer hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
//                   >
//                     <div className="flex items-center">
//                       <Image src="/loititle.png" alt="Lease" width={32} height={32} className="mr-3" />

//                       <div className="flex-1 min-w-0">
//                         <div className="text-sm font-medium text-gray-900 truncate">{d.title}</div>
//                         <div className="text-xs text-gray-600 truncate">{d.propertyAddress || "—"}</div>
//                         <div className="mt-1 text-xs text-gray-500">
//                           {d.updated_at ? formatDate(d.updated_at) : "—"}
//                         </div>
//                         <div className="mt-1">
//                           <span className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
//                             {d.submit_status || "Draft"}
//                           </span>
//                         </div>
//                       </div>

//                       <ChevronRight className="w-4 h-4 text-gray-400 ml-2 shrink-0" />
//                     </div>
//                   </div>
//                 ))
//               ) : (
//                 <div className="px-6 py-8 text-center text-sm text-gray-500">
//                   No draft leases yet.
//                 </div>
//               )}
//             </div>
//           </>
//         )}
//       </div>

//       {/* CREATE MODAL (kept as-is from your code; seems unused currently) */}
//       {openCreate && (
//         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
//           <div className="w-full max-w-5xl rounded-2xl bg-white shadow-xl">
//             <div className="flex items-center justify-between border-b px-4 py-3">
//               <h2 className="text-lg font-semibold">Create Lease</h2>
//               <button
//                 className="text-gray-500 hover:text-gray-700"
//                 onClick={() => setOpenCreate(false)}
//                 aria-label="Close"
//               >
//                 ✕
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </DashboardLayout>
//   );
// };

// function DraftLeasesList({
//   items,
//   onOpen,
// }: {
//   items: LeaseDraft[];
//   onOpen: (id: string, status?: string) => void;
// }) {
//   if (!items?.length) {
//     return (
//       <div className="px-6 py-8 text-center text-sm text-gray-500">
//         No draft leases yet.
//       </div>
//     );
//   }

//   return (
//     <div className="divide-y divide-gray-200">
//       {items.map((lease) => (
//         <div
//           key={lease.id}
//           role="button"
//           tabIndex={0}
//           onClick={() => onOpen(lease.id, lease.submit_status)}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" || e.key === " ") {
//               e.preventDefault();
//               onOpen(lease.id, lease.submit_status);
//             }
//           }}
//           className={[
//             "px-6 py-4 grid grid-cols-12 items-center",
//             "hover:bg-gray-50 cursor-pointer",
//             "focus:outline-none focus:ring-2 focus:ring-blue-500/40",
//           ].join(" ")}
//         >
//           <div className="col-span-3 flex items-center min-w-0">
//             <Image src="/loititle.png" alt="Lease" width={36} height={36} className="mr-3" />
//             <div className="text-sm font-medium text-gray-900 truncate">{lease.title}</div>
//           </div>

//           <div className="col-span-3 min-w-0 text-sm text-gray-600 truncate">
//             {lease.propertyAddress || "—"}
//           </div>

//           <div className="col-span-2 text-sm text-gray-600">
//             {lease.updated_at ? formatDate(lease.updated_at) : "—"}
//           </div>

//           <div className="col-span-2">
//             <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
//               {lease.submit_status || "Draft"}
//             </span>
//           </div>

//           <div className="col-span-2 flex justify-end">
//             <span className="text-xs text-gray-400">Click to open</span>
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default UploadLeaseForm;