import { LoadingOverlay } from '@/components/loaders/overlayloader';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { submitEvictionStep1Async } from '@/services/evicton/asyncthunk';
import { EvictionReason } from '@/services/evicton/endpoints';
import React, {
  useState,
  ChangeEvent,
  useCallback,
  DragEvent,
  useEffect,
  useRef,
} from 'react';

interface Step1IntakeEligibilityProps {
  onNext: () => void;
  onBack: () => void;
}

interface FormData {
  title: string;
  juridiction: string;
  county: string;
  eviction_reason: string;
  event_date: string;
  addition_notes: string;
  base_lease_id: string;
}

interface EvictionState {
  loading: {
    submitStep1: boolean;
  };
  error: {
    submitStep1: string | null;
  };
}

const ALLOWED_LEASE_TYPES = '.pdf,.doc,.docx';
const ALLOWED_SUPPORTING_TYPES = '.pdf,.doc,.docx,.jpg,.png';

type MonthRentRow = { month: string; rent: string };

const MONTH_OPTIONS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Helper: merge files (append) + dedupe
const mergeFiles = (prev: File[], next: File[]) => {
  const map = new Map<string, File>();

  const keyOf = (f: File) => `${f.name}_${f.size}_${f.lastModified}`;

  prev.forEach((f) => map.set(keyOf(f), f));
  next.forEach((f) => map.set(keyOf(f), f));

  return Array.from(map.values());
};

export const Step1IntakeEligibility: React.FC<Step1IntakeEligibilityProps> = ({
  onNext,
  onBack,
}) => {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => (state.eviction as EvictionState).loading);
  const error = useAppSelector((state) => (state.eviction as EvictionState).error);

  const [formData, setFormData] = useState<FormData>({
    title: '',
    juridiction: '',
    county: '',
    eviction_reason: '',
    event_date: '',
    addition_notes: '',
    base_lease_id: '',
  });

  const [leaseFile, setLeaseFile] = useState<File | null>(null);

  // Supporting docs: LIST
  const [supportingDocs, setSupportingDocs] = useState<File[]>([]);
  const supportingInputRef = useRef<HTMLInputElement | null>(null);

  const [showNotEligible, setShowNotEligible] = useState(false);
  const [isDraggingLease, setIsDraggingLease] = useState(false);
  const [isDraggingSupporting, setIsDraggingSupporting] = useState(false);

  // Months/rent state
  const requiresMonthsInDefected =
    formData.eviction_reason === EvictionReason.NON_PAYMENT ||
    formData.eviction_reason === EvictionReason.HOLDOVER_TENANT;

  const [monthsRows, setMonthsRows] = useState<MonthRentRow[]>([]);
  const [monthsError, setMonthsError] = useState<string | null>(null);

  useEffect(() => {
    if (!requiresMonthsInDefected) {
      setMonthsRows([]);
      setMonthsError(null);
      return;
    }

    setMonthsRows((prev) => (prev.length ? prev : [{ month: '', rent: '' }]));
    setMonthsError(null);
  }, [requiresMonthsInDefected]);

  const addMonthRow = useCallback(() => {
    setMonthsRows((prev) => [...prev, { month: '', rent: '' }]);
  }, []);

  const removeMonthRow = useCallback((index: number) => {
    setMonthsRows((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateMonthRow = useCallback(
    (index: number, key: keyof MonthRentRow, value: string) => {
      setMonthsRows((prev) =>
        prev.map((row, i) => (i === index ? { ...row, [key]: value } : row))
      );
    },
    []
  );

  const handleInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleLeaseFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLeaseFile(e.target.files[0]);
      // allow re-selecting same file later
      e.target.value = '';
    }
  }, []);

  // FIX: append new selections to existing list
  const handleSupportingDocsChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setSupportingDocs((prev) => mergeFiles(prev, newFiles));
    }

    // reset input so selecting same file again triggers onChange
    if (supportingInputRef.current) supportingInputRef.current.value = '';
  }, []);

  const handleLeaseDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingLease(true);
  }, []);

  const handleLeaseDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingLease(false);
  }, []);

  const handleLeaseDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingLease(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setLeaseFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleSupportingDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(true);
  }, []);

  const handleSupportingDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(false);
  }, []);

  // FIX: append dropped files to existing list
  const handleSupportingDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingSupporting(false);

    if (e.dataTransfer.files) {
      const dropped = Array.from(e.dataTransfer.files);
      setSupportingDocs((prev) => mergeFiles(prev, dropped));
    }
  }, []);

  const removeLeaseFile = useCallback(() => {
    setLeaseFile(null);
  }, []);

  const removeSupportingDoc = useCallback((index: number) => {
    setSupportingDocs((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (
      !formData.title ||
      !formData.juridiction ||
      !formData.county ||
      !formData.eviction_reason ||
      !formData.event_date
    ) {
      return;
    }

    let months_in_defected: Record<string, number> | undefined = undefined;

    if (requiresMonthsInDefected) {
      const cleaned = monthsRows
        .map((r) => ({ month: r.month.trim(), rent: r.rent.trim() }))
        .filter((r) => r.month && r.rent !== '');

      if (!cleaned.length) {
        setMonthsError('Please add at least one month and rent amount.');
        return;
      }

      const seen = new Set<string>();
      const map: Record<string, number> = {};

      for (const r of cleaned) {
        if (seen.has(r.month)) {
          setMonthsError(`Duplicate month found: ${r.month}. Please select each month only once.`);
          return;
        }
        seen.add(r.month);

        const rentNum = Number(r.rent);
        if (!Number.isFinite(rentNum) || rentNum <= 0) {
          setMonthsError('Rent amount must be a positive number.');
          return;
        }

        map[r.month] = rentNum;
      }

      months_in_defected = map;
      setMonthsError(null);
    } else {
      setMonthsError(null);
    }

    const result = await dispatch(
      submitEvictionStep1Async({
        ...formData,
        months_in_defected,
        lease_file: leaseFile || undefined,
        // now this always contains the whole LIST
        supporting_documents: supportingDocs.length > 0 ? supportingDocs : undefined,
      })
    );

    if (submitEvictionStep1Async.fulfilled.match(result)) {
      const eligibilityStatus = result.payload?.step_1_data?.eligibility_status;
      if (eligibilityStatus === false) {
        setShowNotEligible(true);
      } else {
        onNext();
      }
    }
  }, [formData, leaseFile, supportingDocs, monthsRows, requiresMonthsInDefected, dispatch, onNext]);

  return (
    <div className="w-full mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Intake & Eligibility</h2>
        <p className="text-sm text-gray-600 mb-6">
          Upload lease documents and verify eligibility for eviction
        </p>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jurisdiction <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="juridiction"
                value={formData.juridiction}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter jurisdiction"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              County <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="county"
              value={formData.county}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter county"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Lease Agreement
            </label>
            <div
              onDragOver={handleLeaseDragOver}
              onDragLeave={handleLeaseDragLeave}
              onDrop={handleLeaseDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                isDraggingLease ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'
              }`}
            >
              <input
                type="file"
                id="lease-file"
                onChange={handleLeaseFileChange}
                className="hidden"
                accept={ALLOWED_LEASE_TYPES}
              />

              {!leaseFile ? (
                <label htmlFor="lease-file" className="flex flex-col items-center cursor-pointer">
                  <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PDF, DOC, DOCX (MAX. 10MB)</p>
                </label>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-8 h-8 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{leaseFile.name}</p>
                      <p className="text-xs text-gray-500">{(leaseFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <button type="button" onClick={removeLeaseFile} className="text-red-600 hover:text-red-800">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Eviction <span className="text-red-500">*</span>
              </label>
              <select
                name="eviction_reason"
                value={formData.eviction_reason}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select reason</option>
                <option value={EvictionReason.NON_PAYMENT}>Non-payment of Rent</option>
                <option value={EvictionReason.ILLEGAL_ACTIVITY}>Illegal Activity</option>
                <option value={EvictionReason.HOLDOVER_TENANT}>Holdover Tenant</option>
                <option value={EvictionReason.OTHER}>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="event_date"
                value={formData.event_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="dd-mm-yyyy"
              />
            </div>
          </div>

          {requiresMonthsInDefected && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Months & Rent</h3>
                  <p className="text-xs text-gray-600">
                    Add each month and the rent amount. This will be sent as <b>months_in_defected</b>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addMonthRow}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  + Add month
                </button>
              </div>

              <div className="space-y-3">
                {monthsRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-6">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Month <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={row.month}
                        onChange={(e) => updateMonthRow(idx, 'month', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select month</option>
                        {MONTH_OPTIONS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-5">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Rent Amount <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.rent}
                        onChange={(e) => updateMonthRow(idx, 'rent', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. 1300"
                      />
                    </div>

                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeMonthRow(idx)}
                        className="text-red-600 hover:text-red-800"
                        title="Remove"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {monthsError && <p className="text-sm text-red-600 mt-2">{monthsError}</p>}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supporting Documents {supportingDocs.length > 0 ? `(${supportingDocs.length})` : ''}
            </label>

            <div
              onDragOver={handleSupportingDragOver}
              onDragLeave={handleSupportingDragLeave}
              onDrop={handleSupportingDrop}
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                isDraggingSupporting ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'
              }`}
            >
              <input
                ref={supportingInputRef}
                type="file"
                id="supporting-docs"
                multiple
                onChange={handleSupportingDocsChange}
                className="hidden"
                accept={ALLOWED_SUPPORTING_TYPES}
              />

              {supportingDocs.length === 0 ? (
                <label htmlFor="supporting-docs" className="flex flex-col items-center cursor-pointer">
                  <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF, DOC, DOCX, JPG, PNG (Multiple files allowed)
                  </p>
                </label>
              ) : (
                <div className="space-y-2">
                  {supportingDocs.map((file, index) => (
                    <div
                      key={`${file.name}_${file.size}_${file.lastModified}`}
                      className="flex items-center justify-between bg-white p-3 rounded-md border border-gray-200"
                    >
                      <div className="flex items-center">
                        <svg className="w-6 h-6 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{file.name}</p>
                          <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSupportingDoc(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}

                  <label
                    htmlFor="supporting-docs"
                    className="block text-center text-sm text-blue-600 hover:text-blue-700 cursor-pointer pt-2"
                  >
                    + Add more files
                  </label>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
            <textarea
              name="addition_notes"
              value={formData.addition_notes}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Provide any additional context or details..."
            />
          </div>
        </div>

        {showNotEligible && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Not Eligible</h3>
                <p className="text-sm text-red-700 mt-1">
                  This case does not meet the eligibility requirements. Please review the lease terms
                  and consult with legal counsel before proceeding.
                </p>
              </div>
            </div>
          </div>
        )}

        {error.submitStep1 && <div className="mt-6 text-sm text-red-600">{error.submitStep1}</div>}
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
          disabled={loading.submitStep1}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep1 ? <LoadingOverlay visible /> : 'Next'}
        </button>
      </div>
    </div>
  );
};
