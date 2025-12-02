/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { ErrorMessage, Field, Formik } from "formik";
import { FileText, Upload, X } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { submitAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { AmendmentSubmitBody } from "@/services/ammendment/endpoint";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { getLoggedInUserAsync, LoggedInUser } from '@/services/dashboard/asyncThunk';
import { RootState } from "@/redux/store";

export interface AmendmentFormValues {
  baseLeaseId: string;
  amendmentReason: string;
  effectiveDate: string;
  description: string;
  tenantName: string;
  tenantEmail: string;
  landlordName: string;
  landlordEmail: string;
}

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: any) => void;
  onSuccess?: () => void; // Add callback for successful creation
};

export const CreateAmendmentModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
  onSuccess,
}) => {
  const dispatch = useAppDispatch();
  const { leaseList } = useAppSelector((s) => s.lease);
  const leases: any[] = leaseList?.my_lease ?? [];
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedLeaseFile, setUploadedLeaseFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      dispatch(getUserLeasesAsync());
    }
  }, [dispatch, isOpen]);

  useEffect(() => {
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  const initialValues: AmendmentFormValues = {
    baseLeaseId: "",
    amendmentReason: "",
    effectiveDate: "",
    description: "",
    tenantName: "",
    tenantEmail: "",
    landlordName: "",
    landlordEmail: "",
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadedFile(file);
  };

  const handleLeaseFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadedLeaseFile(file);
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  const removeLeaseFile = () => {
    setUploadedLeaseFile(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Create New Amendment</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4">
          <p className="text-sm text-gray-600 mb-6">
            Start a new lease amendment by selecting the base lease and providing
            amendment details.
          </p>

          <Formik<AmendmentFormValues>
            initialValues={initialValues}
            // validationSchema={validationSchemas[currentStep]}
            onSubmit={async (values) => {
              // Step 0: Ensure either dropdown or file is selected
              if (currentStep === 0) {
                if (!values.baseLeaseId && !uploadedLeaseFile) {
                  return; // Don't proceed if neither is selected
                }
                setCurrentStep(currentStep + 1);
                return;
              }

              if (currentStep < 2) {
                setCurrentStep(currentStep + 1);
                return;
              }

              // Final submission
              setIsSubmitting(true);
              try {
                const body: AmendmentSubmitBody = {
                  base_lease_id: values.baseLeaseId , // Use placeholder if file uploaded
                  amendment_reason: values.amendmentReason,
                  effective_date: values.effectiveDate,
                  description: values.description || "",
                  tenant_name: values.tenantName,
                  tenant_email: values.tenantEmail,
                  landlord_name: values.landlordName,
                  landlord_email: values.landlordEmail,
                };

                const result = await dispatch(
                  submitAmendmentAsync({
                    body,
                    lease_file: uploadedLeaseFile ?? undefined,
                    file: uploadedFile ?? undefined,
                  })
                );

                // Check if submission was successful
                if (submitAmendmentAsync.fulfilled.match(result)) {
                  onSubmit(values);
                  
                  // Call success callback to refresh data
                  if (onSuccess) {
                    onSuccess();
                  }
                  
                  // Reset form and close modal
                  onClose();
                  setCurrentStep(0);
                  setUploadedFile(null);
                  setUploadedLeaseFile(null);
                }
              } catch (error) {
                console.error('Error submitting amendment:', error);
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            {({ values, handleSubmit, isValid, setFieldValue }) => {
              const handleBaseLeaseSelect = (leaseId: string) => {
                setFieldValue("baseLeaseId", leaseId);
                // Clear uploaded lease file when dropdown is used
                if (leaseId && uploadedLeaseFile) {
                  setUploadedLeaseFile(null);
                }
              };

              const selectedLease = leases.find(
                (l) => l.lease_id === values.baseLeaseId
              );

              return (
                <div>
                  {currentStep === 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">
                        Step 1: Select Base Lease
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Choose the executed lease you want to amend
                      </p>

                      <div className="mb-4">
                        <label className="block text-sm font-medium mb-2">
                          Select base lease <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={values.baseLeaseId}
                          onChange={(e) => handleBaseLeaseSelect(e.target.value)}
                          disabled={!!uploadedLeaseFile}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                        >
                          <option value="">Select Lease</option>
                          {leases.map((l) => (
                            <option key={l.lease_id} value={l.lease_id}>
                              {l.lease_title}
                            </option>
                          ))}
                        </select>
                        <ErrorMessage
                          name="baseLeaseId"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      {selectedLease && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-sm text-gray-600">Lease Title:</p>
                          <p className="font-medium">{selectedLease.lease_title}</p>
                        </div>
                      )}

                      <div className="text-center my-6">
                        <p className="text-gray-500 text-sm">OR</p>
                      </div>

                      <div 
                        className={`border-2 border-dashed rounded-lg text-center ${
                          values.baseLeaseId 
                            ? 'border-gray-200 bg-gray-50 cursor-not-allowed' 
                            : 'border-gray-300 hover:border-blue-500 cursor-pointer'
                        }`}
                      >
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => {
                            handleLeaseFileUpload(e);
                            // Clear dropdown selection when file is uploaded
                            if (e.target.files?.[0]) {
                              setFieldValue("baseLeaseId", "");
                            }
                          }}
                          disabled={!!values.baseLeaseId}
                          className="hidden"
                          id="lease-file-upload"
                        />
                        <label
                          htmlFor="lease-file-upload"
                          className={`block py-8 ${
                            values.baseLeaseId 
                              ? 'cursor-not-allowed text-gray-400' 
                              : 'cursor-pointer text-gray-600 hover:text-blue-600'
                          }`}
                        >
                          <Upload className="w-8 h-8 mx-auto mb-2" />
                          <span className="block text-sm">
                            {uploadedLeaseFile ? 'File Uploaded' : 'Upload Lease Document'}
                          </span>
                          {values.baseLeaseId && (
                            <span className="block text-xs mt-1">
                              (Clear selection above to upload)
                            </span>
                          )}
                        </label>
                      </div>

                      {uploadedLeaseFile && (
                        <div className="mt-4 flex items-center justify-between bg-blue-50 border border-blue-200 p-3 rounded-lg">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600" />
                            <div>
                              <span className="text-sm font-medium block">{uploadedLeaseFile.name}</span>
                              <span className="text-xs text-gray-500">
                                {(uploadedLeaseFile.size / 1024).toFixed(2)} KB
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={removeLeaseFile}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {currentStep === 1 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">
                        Step 2: Amendment & Parties Details
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Provide the reason, details, and contact information for this
                        amendment
                      </p>

                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Amendment Reason{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                as="select"
                                name="amendmentReason"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="">Select reason...</option>
                                <option value="Rent Increase">Rent Increase</option>
                                <option value="Rent Decrease">Rent Decrease</option>
                                <option value="Term">Term</option>
                                <option value="Renewal Options">
                                  Renewal Options
                                </option>
                                <option value="Miscellaneous">Miscellaneous</option>
                              </Field>
                              <ErrorMessage
                                name="amendmentReason"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Effective Date{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                type="date"
                                name="effectiveDate"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <ErrorMessage
                                name="effectiveDate"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium mb-2">
                              Description (Optional)
                            </label>
                            <Field
                              as="textarea"
                              name="description"
                              rows={4}
                              placeholder="Provide additional context or details about this amendment..."
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                        </div>

                        {loggedInUser && (
                          <section className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="space-y-3">
                              {loggedInUser.role === 'tenant' && (
                                <div className="space-y-2">
                                  <label className="block text-[13px] font-medium text-gray-700">
                                    Select Role:
                                  </label>
                                  <div className="flex gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="radio"
                                        name="userRole"
                                        value="assignor"
                                        className="h-4 w-4"
                                      />
                                      <span className="text-[14px]">Existing Tenant</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="radio"
                                        name="userRole"
                                        value="assignee"
                                        className="h-4 w-4"
                                      />
                                      <span className="text-[14px]">New Tenant</span>
                                    </label>
                                  </div>
                                </div>
                              )}

                              {loggedInUser.role === 'landlord' && (
                                <div className="space-y-2">
                                  <label className="block text-[13px] font-medium text-gray-700">
                                    Select your role:
                                  </label>
                                  <div className="flex gap-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="radio"
                                        name="userRole"
                                        value="assignor"
                                        className="h-4 w-4"
                                      />
                                      <span className="text-[14px]">Existing Landlord (Assignor)</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input
                                        type="radio"
                                        name="userRole"
                                        value="assignee"
                                        className="h-4 w-4"
                                      />
                                      <span className="text-[14px]">New Landlord (Assignee)</span>
                                    </label>
                                  </div>
                                </div>
                              )}
                            </div>
                          </section>
                        )}

                        <div className="border border-gray-200 rounded-lg p-4 space-y-4">
                          <h4 className="text-sm font-semibold">
                            Parties Information
                          </h4>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Landlord Name{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                name="landlordName"
                                type="text"
                                placeholder="Enter landlord's full name"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <ErrorMessage
                                name="landlordName"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Landlord Email{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                name="landlordEmail"
                                type="email"
                                placeholder="landlord@example.com"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <ErrorMessage
                                name="landlordEmail"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Tenant Name{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                name="tenantName"
                                type="text"
                                placeholder="Enter tenant's full name"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <ErrorMessage
                                name="tenantName"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">
                                Tenant Email{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Field
                                name="tenantEmail"
                                type="email"
                                placeholder="tenant@example.com"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                              <ErrorMessage
                                name="tenantEmail"
                                component="div"
                                className="text-red-500 text-sm mt-1"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-blue-600 text-xs">📍</span>
                            </div>
                            <span className="font-medium text-sm">
                              Jurisdiction
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 ml-7">
                            California, United States
                          </p>
                          <p className="text-xs text-gray-500 ml-7 mt-1">
                            Auto-detected
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2">
                        Step 3: Supporting Documents (Optional)
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Upload any supporting documents or evidence for this
                        amendment
                      </p>

                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">
                          Drop file here or click to upload
                        </p>
                        <p className="text-sm text-gray-500">
                          PDF, DOC, DOCX up to 10MB
                        </p>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="amendment-file"
                        />
                        <label
                          htmlFor="amendment-file"
                          className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700"
                        >
                          Choose File
                        </label>
                      </div>

                      {uploadedFile && (
                        <div className="mt-4 flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-600" />
                            <span className="text-sm">{uploadedFile.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={removeFile}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-6 pt-6 border-t">
                    <button
                      type="button"
                      onClick={() =>
                        currentStep > 0 ? setCurrentStep(currentStep - 1) : onClose()
                      }
                      disabled={isSubmitting}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {currentStep > 0 ? "Back" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmit()}
                      disabled={
                        isSubmitting ||
                        (currentStep === 0 
                          ? (!values.baseLeaseId && !uploadedLeaseFile)
                          : !isValid)
                      }
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSubmitting && (
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                      {isSubmitting 
                        ? 'Creating...' 
                        : (currentStep < 2 ? "Next" : "Create Amendment")
                      }
                    </button>
                  </div>
                </div>
              );
            }}
          </Formik>
        </div>
      </div>
    </div>
  );
};