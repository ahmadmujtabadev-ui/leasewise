/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/eviction/Step5FileCaseService.tsx

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { uploadReceiptAsync, submitEvictionStep5Async } from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { clearReceipt } from "@/redux/slices/evictionSlice";

interface Step5FileCaseServiceProps {
  onNext: () => void;
  onBack: () => void;
}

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

const onlyDate = (v?: string | null) => {
  if (!v) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
};

const onlyTime = (v?: string | null) => {
  if (!v) return "";
  if (/^\d{2}:\d{2}(:\d{2})?$/.test(v)) return v.slice(0, 5);
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toTimeString().slice(0, 5);
};

const Step5FileCaseService: React.FC<Step5FileCaseServiceProps> = ({ onNext, onBack }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentEviction, receipt, loading, error } = useAppSelector((s) => s.eviction);

  const evictionId = useMemo(() => {
    const fromStore = getEvictionId(currentEviction as EvictionIdSource | null);
    return fromStore || getParam(router.query.eviction_id);
  }, [currentEviction, router.query.eviction_id]);

  const [file, setFile] = useState<File | null>(null);

  // Editable fields
  const [hearingDate, setHearingDate] = useState<string>("");
  const [hearingTime, setHearingTime] = useState<string>("");
  const [caseNumber, setCaseNumber] = useState<string>("");

  // Dirty flags (so receipt updates don't overwrite manual edits)
  const [dirtyDate, setDirtyDate] = useState(false);
  const [dirtyTime, setDirtyTime] = useState(false);
  const [dirtyCase, setDirtyCase] = useState(false);

  const [confirmHearingDate, setConfirmHearingDate] = useState<boolean>(false);
  const [confirmHearingTime, setConfirmHearingTime] = useState<boolean>(false);
  const [confirmCaseNumber, setConfirmCaseNumber] = useState<boolean>(false);

  useEffect(() => {
    dispatch(clearReceipt());

    setFile(null);
    setHearingDate("");
    setHearingTime("");
    setCaseNumber("");

    setDirtyDate(false);
    setDirtyTime(false);
    setDirtyCase(false);

    setConfirmHearingDate(false);
    setConfirmHearingTime(false);
    setConfirmCaseNumber(false);
  }, [evictionId, dispatch]);

  // Prefill from store receipt (only if user has not edited that field)
  useEffect(() => {
    if (!dirtyDate) setHearingDate(onlyDate(receipt?.hearing_date));
    if (!dirtyTime) setHearingTime(onlyTime(receipt?.hearing_time));
    if (!dirtyCase) setCaseNumber(receipt?.case_number || "");
  }, [receipt?.hearing_date, receipt?.hearing_time, receipt?.case_number, dirtyDate, dirtyTime, dirtyCase]);

  const onBrowse = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0] ?? null;
    setFile(f);
  };

  const handleUploadReceipt = async () => {
    if (!evictionId) return Toast.fire("Eviction ID missing.");
    if (!file) return Toast.fire("Please choose or drop a receipt file.");

    try {
      // allow fresh overwrite from receipt upload
      setDirtyDate(false);
      setDirtyTime(false);
      setDirtyCase(false);

      await dispatch(uploadReceiptAsync({ eviction_id: evictionId, Upload_fill_receipt: file })).unwrap();

      Toast.fire("Receipt uploaded. Hearing details updated.");

      // confirmations reset because values likely refreshed
      setConfirmHearingDate(false);
      setConfirmHearingTime(false);
      setConfirmCaseNumber(false);
    } catch (err: any) {
      Toast.fire(err || "Failed to upload receipt");
    }
  };

  const handleSubmitStep5 = async () => {
    if (!evictionId) return Toast.fire("Eviction ID missing.");

    if (!hearingDate || !hearingTime || !caseNumber) {
      Toast.fire("Please enter hearing date, time, and case number.");
      return;
    }

    if (!confirmHearingDate || !confirmHearingTime || !confirmCaseNumber) {
      Toast.fire("Please confirm all hearing details");
      return;
    }

    try {
      await dispatch(
        submitEvictionStep5Async({
          eviction_id: evictionId,
          hearing_date: hearingDate,
          hearing_time: hearingTime,
          case_number: caseNumber,
          confirm_hearing_date: confirmHearingDate,
          confirm_hearing_time: confirmHearingTime,
          confirm_case_number: confirmCaseNumber,
        })
      ).unwrap();

      Toast.fire("Step 5 completed successfully!");
      setCaseNumber("");
      setHearingDate("");
      setHearingTime("");
      onNext();
    } catch (err: any) {
      Toast.fire(err || "Failed to complete step 5");
    }
  };

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Upload Filling Receipt</h2>
        <p className="text-sm text-gray-600 mb-6">
          Upload court receipt. System will fetch hearing date, time, and case number (you can edit them if needed).
        </p>

        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50"
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm text-gray-700 truncate">
                {file ? file.name : "Drag & drop file here, or choose file"}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Supported: pdf, png, jpg, jpeg, gif, bmp, tiff
              </div>
            </div>

            <label className="cursor-pointer px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-sm whitespace-nowrap">
              Choose file
              <input
                type="file"
                className="hidden"
                accept=".pdf,image/*"
                onChange={onBrowse}
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleUploadReceipt}
              disabled={loading.uploadReceipt}
              className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading.uploadReceipt ? <LoadingOverlay visible /> : "Upload"}
            </button>
          </div>

          {error.uploadReceipt && <div className="mt-3 text-sm text-red-600">{error.uploadReceipt}</div>}
        </div>

        <div className="mt-6 border-t border-gray-200 pt-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hearing Date</label>
              <input
                type="date"
                value={hearingDate}
                onChange={(e) => {
                  setHearingDate(e.target.value);
                  setDirtyDate(true);
                  setConfirmHearingDate(false);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                placeholder="YYYY-MM-DD"
              />
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={confirmHearingDate}
                  onChange={(e) => setConfirmHearingDate(e.target.checked)}
                />
                Confirm hearing date
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hearing Time</label>
              <input
                type="time"
                value={hearingTime}
                onChange={(e) => {
                  setHearingTime(e.target.value);
                  setDirtyTime(true);
                  setConfirmHearingTime(false);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                placeholder="HH:mm"
              />
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={confirmHearingTime}
                  onChange={(e) => setConfirmHearingTime(e.target.checked)}
                />
                Confirm hearing time
              </label>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Case Number (if assigned)</label>
            <input
              value={caseNumber}
              onChange={(e) => {
                setCaseNumber(e.target.value);
                setDirtyCase(true);
                setConfirmCaseNumber(false);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
              placeholder="CV-2025-12345"
            />
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={confirmCaseNumber}
                onChange={(e) => setConfirmCaseNumber(e.target.checked)}
              />
              Confirm case number
            </label>
          </div>

          {error.submitStep5 && <div className="mt-4 text-sm text-red-600">{error.submitStep5}</div>}
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={onBack}
          className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Back
        </button>

        <button
          onClick={handleSubmitStep5}
          disabled={loading.submitStep5}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading.submitStep5 ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>
    </div>
  );
};

export default Step5FileCaseService;
