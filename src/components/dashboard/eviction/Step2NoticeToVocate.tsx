/* eslint-disable @typescript-eslint/no-explicit-any */

import React, {
  useMemo,
  useState,
  ChangeEvent,
  useCallback,
  DragEvent,
  useEffect,
  useRef,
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

  // ✅ multi
  delivery_method: DeliveryMethod[];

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
  currentEviction: any;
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

const normalizeDeliveryMethods = (raw: any): DeliveryMethod[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean) as DeliveryMethod[];
  if (typeof raw === "string") {
    // if backend ever sends a comma string
    if (raw.includes(",")) {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean) as DeliveryMethod[];
    }
    return [raw as DeliveryMethod];
  }
  return [];
};

export const Step2NoticeToVacate: React.FC<Step2NoticeToVacateProps> = ({
  onNext,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const loading = useAppSelector(
    (state) => (state.eviction as EvictionState).loading
  );
  const error = useAppSelector(
    (state) => (state.eviction as EvictionState).error
  );
  const { currentEviction } = useAppSelector((s) => s.eviction) as EvictionState;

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

    delivery_method: [],

    rent_a_mailbox: false,
    days: 3,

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
  const [legalNoticeServed, setLegalNoticeServed] = useState<any>("");
  const [legalNoticeError, setLegalNoticeError] = useState<string | null>(null);
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  useEffect(() => {
    if (!currentEviction || didPrefill) return;

    const ev =
      currentEviction?.evictions ||
      currentEviction?.eviction ||
      currentEviction;

    setFormData((prev) => ({
      ...prev,

      landlord_name:
        prev.landlord_name ||
        ev?.landlord_name ||
        ev?.leaseData?.landlord_name ||
        "",
      tenant_name:
        prev.tenant_name ||
        ev?.tenant_name ||
        ev?.leaseData?.tenant_name ||
        "",
      landlord_email:
        prev.landlord_email ||
        ev?.landlord_email ||
        ev?.leaseData?.landlord_email ||
        "",
      tenant_email:
        prev.tenant_email ||
        ev?.tenant_email ||
        ev?.leaseData?.tenant_email ||
        "",
      property_address:
        prev.property_address ||
        ev?.property_address ||
        ev?.leaseData?.property_address ||
        "",
      service_address: prev.service_address || ev?.service_address || "",

      court_venue: prev.court_venue || ev?.court_venue || "",
      court_tel_no: prev.court_tel_no || ev?.court_tel_no || "",

      delivery_method:
        prev.delivery_method.length > 0
          ? prev.delivery_method
          : normalizeDeliveryMethods(ev?.delivery_method),

      rent_a_mailbox:
        typeof ev?.rent_a_mailbox === "boolean"
          ? ev.rent_a_mailbox
          : prev.rent_a_mailbox,

      days: Number.isFinite(Number(ev?.days)) ? Number(ev.days) : prev.days,

      verify_court_vanue:
        typeof ev?.verify_court_vanue === "boolean"
          ? ev.verify_court_vanue
          : prev.verify_court_vanue,

      verify_tel_court_number:
        typeof ev?.verify_tel_court_number === "boolean"
          ? ev.verify_tel_court_number
          : prev.verify_tel_court_number,

      date:
        prev.date ||
        (ev?.even_date ? String(ev.even_date).slice(0, 10) : "") ||
        "",
    }));

    setDidPrefill(true);
  }, [currentEviction, didPrefill]);

  const resetProofInput = () => {
    if (proofInputRef.current) proofInputRef.current.value = "";
  };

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

  const handleDeliveryMethodToggle = useCallback((method: DeliveryMethod) => {
    setFormData((prev) => {
      const exists = prev.delivery_method.includes(method);
      const next = exists
        ? prev.delivery_method.filter((m) => m !== method)
        : [...prev.delivery_method, method];
      return { ...prev, delivery_method: next };
    });
  }, []);

  const handleProofFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    setProofOfService(file);

    // ✅ allow picking SAME file again later
    resetProofInput();
  }, []);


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

  const handleLegalNoticeChange = useCallback(
    (answer: any) => {
      setLegalNoticeServed(answer);
      setLegalNoticeError(null);
    },
    []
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

    if (!formData.delivery_method.length) {
      setValidationError("Please select at least one delivery method.");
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
        delivery_method: formData.delivery_method,
        proof_of_service: proofOfService,
      } as any)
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
                    checked={formData.delivery_method.includes(method)}
                    onChange={() => handleDeliveryMethodToggle(method)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Has a legal notice been served?
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  Select Yes to continue with eviction intake. Select No to go to Legal Notice.
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={legalNoticeServed === "yes"}
                  onChange={() => handleLegalNoticeChange(legalNoticeServed === "yes" ? "" : "yes")}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                Yes
              </label>

              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={legalNoticeServed === "no"}
                  onChange={() => handleLegalNoticeChange(legalNoticeServed === "no" ? "" : "no")}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                No
              </label>
            </div>

            {/* If NO -> show guidance + redirect hint */}
            {legalNoticeServed === "no" && (
              <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
                <div className="text-sm font-medium text-amber-900">
                  Serving a legal notice is usually the first legal step before proceeding to eviction.
                </div>
                <div className="text-sm text-amber-800 mt-1">
                  You’ll be redirected to the Legal Notice page when you click Next.
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/dashboard/pages/legalNotice")}
                  className="mt-3 inline-flex items-center px-3 py-2 rounded-md bg-amber-600 text-white text-sm hover:bg-amber-700"
                >
                  Go to Legal Notice
                </button>
              </div>
            )}

            {legalNoticeError && (
              <div className="mt-3 text-sm text-red-600">{legalNoticeError}</div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Proof of Service <span className="text-red-500">*</span>
            </label>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50"
                }`}
            >
              <input
                ref={proofInputRef}
                type="file"
                id="proof-of-service"
                onChange={handleProofFileChange}
                className="hidden"
                accept={ALLOWED_FILE_TYPES}
                onClick={() => {
                  // ✅ ensures same-file selection fires change
                  resetProofInput();
                }}
              />

              {!proofOfService ? (
                <label
                  htmlFor="proof-of-service"
                  className="flex flex-col items-center cursor-pointer"
                >
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="text-blue-600 font-medium">Click to upload</span>{" "}
                    or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF
                  </p>
                </label>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{proofOfService.name}</p>
                    <p className="text-xs text-gray-500">
                      {(proofOfService.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeProofFile}
                    className="text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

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
        {/* <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button> */}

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

export default Step2NoticeToVacate;
