import { useEffect, useState } from "react";
import { ErrorMessage, Field, Formik } from "formik";
import { FileText, Upload, X } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { submitAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { AmendmentSubmitBody } from "@/services/ammendment/endpoint";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { validationSchemas } from "@/validations/assigmentValidation";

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

type LeaseItem = {
  lease_id: string;
  lease_title: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: AmendmentFormValues) => void;
};

export const CreateAmendmentModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const dispatch = useAppDispatch();
  const { leaseList } = useAppSelector((s) => s.lease);
  const leases: LeaseItem[] = leaseList?.my_lease ?? [];

  const [currentStep, setCurrentStep] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  useEffect(() => {
    if (isOpen) {
      dispatch(getUserLeasesAsync());
    }
  }, [dispatch, isOpen]);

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

  const removeFile = () => {
    setUploadedFile(null);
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
            validationSchema={validationSchemas[currentStep]}
            onSubmit={async (values) => {
              if (currentStep < 2) {
                setCurrentStep(currentStep + 1);
                return;
              }

              const body: AmendmentSubmitBody = {
                base_lease_id: values.baseLeaseId,
                amendment_reason: values.amendmentReason,
                effective_date: values.effectiveDate,
                description: values.description || "",
                tenant_name: values.tenantName,
                tenant_email: values.tenantEmail,
                landlord_name: values.landlordName,
                landlord_email: values.landlordEmail,
              };

              await dispatch(
                submitAmendmentAsync({
                  body,
                  file: uploadedFile ?? undefined,
                })
              );

              onSubmit(values);
              onClose();
              setCurrentStep(0);
              setUploadedFile(null);
            }}
          >
            {({ values, handleSubmit, isValid, setFieldValue }) => {
              const handleBaseLeaseSelect = (leaseId: string) => {
                setFieldValue("baseLeaseId", leaseId);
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
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

                      <button
                        type="button"
                        className="w-full border-2 border-dashed border-gray-300 rounded-lg py-8 text-gray-600 hover:border-blue-500 hover:text-blue-600 transition-colors"
                      >
                        Upload Lease
                      </button>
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

                        <div className="border rounded-lg p-4 space-y-4">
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
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      {currentStep > 0 ? "Back" : "Cancel"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmit()}
                      disabled={!isValid}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      {currentStep < 2 ? "Next" : "Create Amendment"}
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
