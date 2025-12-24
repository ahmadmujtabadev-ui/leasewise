/* eslint-disable @typescript-eslint/no-explicit-any */

import React, {
  useMemo,
  useState,
  ChangeEvent,
  useCallback,
  DragEvent,
  useEffect,
} from "react";
import { useRouter } from "next/router";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  submitEvictionStep2Async,
} from "@/services/evicton/asyncthunk";
import { DeliveryMethod } from "@/services/evicton/endpoints";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface Step2NoticeToVacateProps {
  onNext: () => void;
  onBack: () => void;
}

interface Step2FormState {
  landlord_name: string;
  tenant_name: string;
  landlord_email: string;
  tenant_email: string;
  property_address: string;
  service_address: string;
  delivery_method: DeliveryMethod | "";
  rent_a_mailbox: boolean;
  days: number;
  court_venue: string;
  court_tel_no: string;
  verify_tel_court_number: boolean;
  verify_court_vanue: boolean;
  date: string;
}

interface EvictionState {
  loading: {
    submitStep2: boolean;
  };
  error: {
    submitStep2: string | null;
  };
  currentEviction: unknown;
}

const ALLOWED_FILE_TYPES = ".pdf,.doc,.docx,.jpg,.png";

type EvictionIdSource = {
  eviction_id?: string;
  _id?: string;
  id?: string;
};

const getParam = (v: unknown) => {
  const raw = Array.isArray(v) ? v[0] : v;
  return typeof raw === "string" ? raw : "";
};

const getEvictionId = (eviction: EvictionIdSource | null | undefined) =>
  eviction?.eviction_id || eviction?._id || eviction?.id || "";

const getPayloadEvictionIdSafe = (payload: unknown): string => {
  const p = payload as
    | {
      eviction_id?: string;
      _id?: string;
      id?: string;
      eviction?: { eviction_id?: string; _id?: string; id?: string };
    }
    | null;

  return (
    p?.eviction_id ||
    p?._id ||
    p?.id ||
    p?.eviction?.eviction_id ||
    p?.eviction?._id ||
    p?.eviction?.id ||
    ""
  );
};

export const Step2NoticeToVacate: React.FC<Step2NoticeToVacateProps> = ({
  onNext,
  onBack,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(
    (state) => (state.eviction as EvictionState).loading
  );
  const error = useAppSelector(
    (state) => (state.eviction as EvictionState).error
  );
  const { currentEviction } = useAppSelector((s) => s.eviction);

  const evictionId = useMemo(() => {
    const fromStore = getEvictionId(currentEviction as EvictionIdSource | null);
    return fromStore || getParam(router.query.eviction_id);
  }, [currentEviction, router.query.eviction_id]);

  const [formData, setFormData] = useState<Step2FormState>({
    landlord_name: "",
    tenant_name: "",
    landlord_email: "",
    tenant_email: "",
    property_address: "",
    service_address: "",
    delivery_method: "",
    rent_a_mailbox: false,
    days: 7,

    court_venue: "",
    court_tel_no: "",

    verify_tel_court_number: false,
    verify_court_vanue: false,
    date: "",
  });
  const [didPrefill, setDidPrefill] = useState(false);
  const [proofOfService, setProofOfService] = useState<File | null>(null);
  const [validationError, setValidationError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  useEffect(() => {
    if (!currentEviction || didPrefill) return;

    const ev = currentEviction.evictions || currentEviction.eviction as any;
    console.log("ev", ev)

    setFormData((prev) => ({
      ...prev,

      landlord_name:
        prev.landlord_name ||
        ev?.landlord_name ||
        ev?.leaseData?.landlord_name ||
        "",
      tenant_name:
        prev.tenant_name || ev?.tenant_name || ev?.leaseData?.tenant_name || "",
      landlord_email:
        prev.landlord_email ||
        ev?.landlord_email ||
        ev?.leaseData?.landlord_email ||
        "",
      tenant_email:
        prev?.tenant_email ||
        ev?.tenant_email ||
        ev?.leaseData?.tenant_email ||
        "",
      property_address:
        prev?.property_address ||
        ev?.property_address ||
        ev?.leaseData?.property_address ||
        "",
      service_address: prev?.service_address || ev?.service_address || "",

      court_venue: prev?.court_venue || ev?.court_venue || "",
      court_tel_no: prev?.court_tel_no || ev?.court_tel_no || "",

      delivery_method: (prev?.delivery_method ||
        ev?.delivery_method ||
        "") as any,

      rent_a_mailbox:
        typeof ev?.rent_a_mailbox === "boolean"
          ? ev?.rent_a_mailbox
          : prev?.rent_a_mailbox,

      days: Number.isFinite(Number(ev?.days)) ? Number(ev?.days) : prev?.days,

      verify_court_vanue:
        typeof ev?.verify_court_vanue === "boolean"
          ? ev?.verify_court_vanue
          : prev?.verify_court_vanue,

      verify_tel_court_number:
        typeof ev?.verify_tel_court_number === "boolean"
          ? ev?.verify_tel_court_number
          : prev?.verify_tel_court_number,

      date:
        prev?.date ||
        (ev?.even_date ? String(ev.even_date).slice(0, 10) : "") ||
        "",
    }));

    setDidPrefill(true);
  }, [currentEviction, didPrefill]);

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;

      if (type === "checkbox") {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData((prev) => ({ ...prev, [name]: checked }));
        return;
      }

      if (type === "number") {
        const n = Number(value);
        setFormData((prev) => ({ ...prev, [name]: Number.isFinite(n) ? n : 0 }));
        return;
      }

      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleDeliveryMethodChange = useCallback((method: DeliveryMethod) => {
    setFormData((prev) => ({
      ...prev,
      delivery_method: prev.delivery_method === method ? "" : method,
    }));
  }, []);

  const handleProofFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      setProofOfService(file);
    },
    []
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setProofOfService(e.dataTransfer.files[0]);
    }
  }, []);

  const removeProofFile = useCallback(() => {
    setProofOfService(null);
  }, []);

  const goToStep3Slug = useCallback(
    (id: string) => {
      if (!id) return;
      router.push(`/dashboard/pages/eviction/${id}?step=3`);
    },
    [router]
  );

  const handleSubmit = useCallback(async () => {
    setValidationError("");

    if (!formData.verify_court_vanue) {
      setValidationError("Please verify the court venue before proceeding.");
      return;
    }

    if (!formData.verify_tel_court_number) {
      setValidationError("Please verify the court phone number before proceeding.");
      return;
    }

    if (!formData.delivery_method) {
      setValidationError("Please select a delivery method.");
      return;
    }

    if (!proofOfService) {
      setValidationError("Please upload proof of service.");
      return;
    }

    if (!evictionId) {
      setValidationError("No eviction record found.");
      return;
    }

    const result = await dispatch(
      submitEvictionStep2Async({
        eviction_id: evictionId,
        ...formData,
        proof_of_service: proofOfService,
      })
    );

    if (submitEvictionStep2Async.fulfilled.match(result)) {
      const id = getPayloadEvictionIdSafe(result.payload) || evictionId;

      if (id) {
        goToStep3Slug(id);
        return;
      }

      onNext();
    }
  }, [formData, proofOfService, evictionId, dispatch, goToStep3Slug, onNext]);

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Notice to Vacate
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          Prepare and serve the notice to vacate to the tenant
        </p>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landlord Name
              </label>
              <input
                type="text"
                name="landlord_name"
                value={formData.landlord_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenant Name
              </label>
              <input
                type="text"
                name="tenant_name"
                value={formData.tenant_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Jane Smith"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landlord Email
              </label>
              <input
                type="email"
                name="landlord_email"
                value={formData.landlord_email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="landlord@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenant Email
              </label>
              <input
                type="email"
                name="tenant_email"
                value={formData.tenant_email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="tenant@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property Address
            </label>
            <input
              type="text"
              name="property_address"
              value={formData.property_address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="123 Main St, City, State 12345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Address (if different)
            </label>
            <input
              type="text"
              name="service_address"
              value={formData.service_address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="456 Oak Ave, City, State 12345"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notice Period (Days)
              </label>
              <input
                type="number"
                name="days"
                value={formData.days}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={1}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notice Served Date
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Delivery Methods <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {Object.values(DeliveryMethod).map((method) => (
                <label key={method} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.delivery_method === method}
                    onChange={() => handleDeliveryMethodChange(method)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Proof of Service <span className="text-red-500">*</span>
            </label>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${isDragging
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 bg-gray-50"
                }`}
            >
              <input
                type="file"
                id="proof-of-service"
                onChange={handleProofFileChange}
                className="hidden"
                accept={ALLOWED_FILE_TYPES}
              />

              {!proofOfService ? (
                <label
                  htmlFor="proof-of-service"
                  className="flex flex-col items-center cursor-pointer"
                >
                  <svg
                    className="w-12 h-12 text-gray-400 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="text-blue-600 font-medium">
                      Click to upload
                    </span>{" "}
                    or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF, DOC, DOCX, JPG, PNG (MAX. 10MB)
                  </p>
                </label>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg
                      className="w-8 h-8 text-blue-600 mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {proofOfService.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(proofOfService.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeProofFile}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Court Venue */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Court Venue
            </label>
            <input
              type="text"
              name="court_venue"
              value={formData.court_venue}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter court venue"
            />
          </div>

          {/* Court Tel No */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Court Telephone Number
            </label>
            <input
              type="text"
              name="court_tel_no"
              value={formData.court_tel_no}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="(408) 882-2100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rent a Mailbox?
            </label>
            <select
              name="rent_a_mailbox"
              value={formData.rent_a_mailbox ? "true" : "false"}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  rent_a_mailbox: e.target.value === "true",
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-200">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="verify_tel_court_number"
                checked={formData.verify_tel_court_number}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                I have verified the court phone number
              </span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                name="verify_court_vanue"
                checked={formData.verify_court_vanue}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                I have verified the court venue
              </span>
            </label>
          </div>
        </div>

        {validationError && (
          <div className="mt-6 text-sm text-red-600">{validationError}</div>
        )}

        {error.submitStep2 && (
          <div className="mt-6 text-sm text-red-600">{error.submitStep2}</div>
        )}
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button>

        <button
          onClick={handleSubmit}
          disabled={loading.submitStep2}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep2 ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>
    </div>
  );
};
