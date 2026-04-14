/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  uploadReceiptAsync,
  submitEvictionStep5Async,
  generateDossierAsync,
} from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { clearReceipt } from "@/redux/slices/evictionSlice";
import { useFileUpload } from "@/hooks/useFileUpload";
import { FILE_RULES } from "@/utils/fileValidation";
import { useOverlayLoader } from "@/hooks/userOverlayloader";
import { LeaseProcessingOverlay } from "../lease/loaders/LeaseProcesssingOverlay";

interface Step5FileCaseServiceProps {
  onNext: () => void;
  onBack: () => void;
}

type EvictionIdSource = {
  eviction_id?: string;
  _id?: string;
  id?: string;
  dosier_doc?: string;
};

const ACCEPTED = ".png,.tif,.tiff,.application/pdf";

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

const Step5FileCaseService: React.FC<Step5FileCaseServiceProps> = ({ onNext }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { currentEviction, receipt, loading, error } = useAppSelector((s) => s.eviction);
  const overlay = useOverlayLoader();

  const evictionId = useMemo(() => {
    const fromStore = getEvictionId(currentEviction as EvictionIdSource | null);
    return fromStore || getParam(router.query.eviction_id);
  }, [currentEviction, router.query.eviction_id]);

  const [hearingDate, setHearingDate] = useState<string>("");
  const [hearingTime, setHearingTime] = useState<string>("");
  const [caseNumber, setCaseNumber] = useState<string>("");
  const [dirtyDate, setDirtyDate] = useState(false);
  const [dirtyTime, setDirtyTime] = useState(false);
  const [dirtyCase, setDirtyCase] = useState(false);
  const [confirmHearingDate, setConfirmHearingDate] = useState<boolean>(false);
  const [confirmHearingTime, setConfirmHearingTime] = useState<boolean>(false);
  const [confirmCaseNumber, setConfirmCaseNumber] = useState<boolean>(false);
  const [hasDownloadedDossier, setHasDownloadedDossier] = useState<boolean>(false);

  const {
    fileUpload,
    dragActive,
    fileInputRef,
    pick,
    drag,
    clear,
  } = useFileUpload({
    rule: FILE_RULES.PNG_TIFF,
    onInvalid: (message) => {
      Toast.fire({
        icon: "error",
        title: message,
      });
    },
  });

  useEffect(() => {
    if (!evictionId) return;
    dispatch(getEvictionByIdAsync(evictionId));
  }, [dispatch, evictionId]);

  useEffect(() => {
    dispatch(clearReceipt());

    clear();
    setHearingDate("");
    setHearingTime("");
    setCaseNumber("");

    setDirtyDate(false);
    setDirtyTime(false);
    setDirtyCase(false);

    setConfirmHearingDate(false);
    setConfirmHearingTime(false);
    setConfirmCaseNumber(false);
    setHasDownloadedDossier(false);
  }, [evictionId, dispatch, clear]);

  useEffect(() => {
    if (!dirtyDate) setHearingDate(onlyDate(receipt?.hearing_date));
    if (!dirtyTime) setHearingTime(onlyTime(receipt?.hearing_time));
    if (!dirtyCase) setCaseNumber(receipt?.case_number || "");
  }, [
    receipt?.hearing_date,
    receipt?.hearing_time,
    receipt?.case_number,
    dirtyDate,
    dirtyTime,
    dirtyCase,
  ]);

  const onBrowse = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    pick(f);
  };

  const handleDownloadDossier = async () => {
    if (!evictionId) {
      Toast.fire({
        icon: "error",
        title: "Eviction id not found.",
      });
      return;
    }

    overlay.openOverlay(
      "Analyzing documents and generating the case summary for the dossier",
      "Please wait while we prepare the dossier PDF..."
    );

    try {
      const res: any = await dispatch(generateDossierAsync(evictionId)).unwrap();

      const url =
        res?.dosier_doc ||
        res?.data?.dosier_doc ||
        res?.eviction?.dosier_doc ||
        res?.link?.pdf_url;

      if (url) {
        overlay.succeedOverlay();

        setTimeout(() => {
          overlay.closeOverlay();
          setHasDownloadedDossier(true);
          window.open(url, "_blank", "noopener,noreferrer");
        }, 600);

        return;
      }

      const refreshed: any = await dispatch(getEvictionByIdAsync(evictionId)).unwrap();

      const refreshedUrl =
        refreshed?.dosier_doc ||
        refreshed?.data?.evictions?.dosier_doc ||
        refreshed?.data?.eviction?.dosier_doc ||
        refreshed?.eviction?.dosier_doc;

      if (refreshedUrl) {
        overlay.succeedOverlay();

        setTimeout(() => {
          overlay.closeOverlay();
          setHasDownloadedDossier(true);
          window.open(refreshedUrl, "_blank", "noopener,noreferrer");
        }, 600);

        return;
      }

      overlay.failOverlay("Dossier generated, but file URL was not returned.");
    } catch (err: any) {
      overlay.failOverlay(err?.message || err || "Failed to generate dossier");
    }
  };

  const handleUploadReceipt = async () => {
    if (!evictionId) {
      Toast.fire({
        icon: "error",
        title: "Eviction ID missing.",
      });
      return;
    }

    if (!fileUpload?.file) {
      Toast.fire({
        icon: "error",
        title: "Please choose or drop a receipt file.",
      });
      return;
    }

    try {
      setDirtyDate(false);
      setDirtyTime(false);
      setDirtyCase(false);

      await dispatch(
        uploadReceiptAsync({
          eviction_id: evictionId,
          Upload_fill_receipt: fileUpload.file,
        })
      ).unwrap();

      Toast.fire({
        icon: "success",
        title: "Receipt uploaded. Hearing details updated.",
      });

      setConfirmHearingDate(false);
      setConfirmHearingTime(false);
      setConfirmCaseNumber(false);

      dispatch(getEvictionByIdAsync(evictionId));
    } catch (err: any) {
      Toast.fire({
        icon: "error",
        title: err || "Failed to upload receipt",
      });
    }
  };

  const handleSubmitStep5 = async () => {
    if (!evictionId) {
      Toast.fire({
        icon: "error",
        title: "Eviction ID missing.",
      });
      return;
    }

    if (!hasDownloadedDossier) {
      Toast.fire({
        icon: "error",
        title: "Please download the dossier before continuing.",
      });
      return;
    }

    if (!hearingDate || !hearingTime || !caseNumber) {
      Toast.fire({
        icon: "error",
        title: "Please enter hearing date, time, and case number.",
      });
      return;
    }

    if (!confirmHearingDate || !confirmHearingTime || !confirmCaseNumber) {
      Toast.fire({
        icon: "error",
        title: "Please confirm all hearing details",
      });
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

      Toast.fire({
        icon: "success",
        title: "Step 5 completed successfully!",
      });

      setCaseNumber("");
      setHearingDate("");
      setHearingTime("");
      setHasDownloadedDossier(false);
      clear();

      onNext();
    } catch (err: any) {
      Toast.fire({
        icon: "error",
        title: err || "Failed to complete step 5",
      });
    }
  };

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Upload Filing Receipt</h2>
          <p className="text-sm text-gray-600">
            Upload court receipt. System will fetch hearing date, time, and case number (you can edit them if needed).
          </p>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={drag.onEnter}
          onDragOver={drag.onOver}
          onDragLeave={drag.onLeave}
          onDrop={drag.onDrop}
          className={[
            "border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer",
            dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50",
          ].join(" ")}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm text-gray-700 truncate">
                {fileUpload?.name || "Drag & drop file here, or choose file"}
              </div>

              <div className="text-xs text-gray-500 mt-1">PNG, TIFF, PDF</div>

              {fileUpload?.size ? (
                <div className="text-xs text-gray-400 mt-1">{fileUpload.size}</div>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {fileUpload ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    clear();
                  }}
                  className="px-4 py-2 border border-red-200 rounded-md bg-white hover:bg-red-50 text-sm text-red-600 whitespace-nowrap"
                >
                  Remove
                </button>
              ) : null}

              <label
                className="cursor-pointer px-4 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-sm whitespace-nowrap"
                onClick={(e) => e.stopPropagation()}
              >
                Choose file
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept={ACCEPTED}
                  onChange={onBrowse}
                />
              </label>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleUploadReceipt();
              }}
              disabled={loading.uploadReceipt}
              className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading.uploadReceipt ? <LoadingOverlay visible /> : "Upload"}
            </button>
          </div>

          {error.uploadReceipt && (
            <div className="mt-3 text-sm text-red-600">{error.uploadReceipt}</div>
          )}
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Case Number (if assigned)
            </label>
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

          {error.submitStep5 && (
            <div className="mt-4 text-sm text-red-600">{error.submitStep5}</div>
          )}
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          type="button"
          onClick={handleDownloadDossier}
          disabled={loading.generateDossier}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.generateDossier ? <LoadingOverlay visible /> : "Download Dossier"}
        </button>

        <button
          onClick={handleSubmitStep5}
          disabled={loading.submitStep5 || !hasDownloadedDossier}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          title={!hasDownloadedDossier ? "Download dossier first to continue" : undefined}
        >
          {loading.submitStep5 ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>

      {!hasDownloadedDossier && (
        <div className="mt-3 text-sm text-amber-700">
          Please download the dossier before continuing to the next step.
        </div>
      )}

      <LeaseProcessingOverlay
        open={overlay.open}
        status={overlay.status}
        title={overlay.title}
        overrideMessage={overlay.msg}
        onAutoClose={overlay.closeOverlay}
      />
    </div>
  );
};

export default Step5FileCaseService;