/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { CheckCircle, X, RefreshCw, Download } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  resendLegalNoticeMailAsync,
  downloadLNTemplateAsync,
} from "@/services/legalNotice/asyncThunk";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface DeliveryTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackingData: any | null;
  legalData: any | null;
  isLoading?: boolean;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
}

const DeliveryTrackingModal: React.FC<DeliveryTrackingModalProps> = ({
  isOpen,
  onClose,
  trackingData,
  legalData,
  isLoading = false,
}) => {
  const dispatch = useAppDispatch();
  const { isResending } = useAppSelector((state) => state.legalNotice);

  const [activeTab, setActiveTab] = useState<"tracking" | "content" | "details">(
    "tracking"
  );

  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const trackingNumber = trackingData?.tracking_id || "N/A";
  const recipient = trackingData?.recipent || legalData?.tenant_email || "Tenant";
  const lastUpdated =
    trackingData?.updated_at || trackingData?.created_at
      ? new Date(trackingData?.updated_at || trackingData?.created_at).toLocaleString()
      : "—";

  const delivered = Boolean(trackingData?.deliver);
  const opened = Boolean(trackingData?.opened);
  const processed = Boolean(trackingData?.process);

  const formatDateTime = (val?: string | null) =>
    val ? new Date(val).toLocaleString() : "—";

  const timeline = [
    {
      title: "Notice Generated",
      description: "AI-generated notice was created and saved to your account.",
      time: formatDateTime(legalData?.created_at),
      completed: true,
    },
    {
      title: "Sent to Tenant",
      description: "Notice has been sent to the tenant.",
      time: formatDateTime(trackingData?.created_at || trackingData?.process_time),
      completed: processed || delivered || opened,
    },
    {
      title: "Delivered",
      description: "Carrier marked this notice as delivered.",
      time: formatDateTime(trackingData?.deliver_time),
      completed: delivered || opened,
    },
    {
      title: "Opened / Viewed",
      description: "Recipient opened the email.",
      time: formatDateTime(trackingData?.opened_time),
      completed: opened,
    },
  ];

  const statusLabel = delivered ? "Delivered" : processed ? "In Transit" : "Processing";
  const statusBadgeClass = delivered
    ? "bg-green-100 text-green-700"
    : processed
      ? "bg-yellow-100 text-yellow-700"
      : "bg-blue-100 text-blue-700";

  const handleResend = async () => {
    const legalNoticeId =
      legalData?._id ||
      legalData?.id ||
      legalData?.legal_notice_id ||
      legalData?.Legal_notice_id;

    if (!legalNoticeId) return;

    await dispatch(
      resendLegalNoticeMailAsync({
        legal_notice_id: legalNoticeId,
      })
    );
  };

  function filenameFromUrl(url: string, fallback = "legal-notice.pdf") {
  try {
    const pathname = new URL(url).pathname;
    const last = pathname.split("/").pop() || "";
    const decoded = decodeURIComponent(last);
    return decoded.includes(".") ? decoded : fallback;
  } catch {
    return fallback;
  }
  }

   const handleDownloadExecutedPdf = async () => {
    if (!legalData?._id || isDownloading) return;

    setIsDownloading(true);
    try {
      const pdfUrl = await dispatch(downloadLNTemplateAsync(legalData._id)).unwrap();

      const resp = await fetch(pdfUrl, { method: "GET" });
      if (!resp.ok) throw new Error("Failed to fetch PDF file");

      const blob = await resp.blob();
      const filename = filenameFromUrl(pdfUrl, "legal-notice.pdf");

      downloadBlob(blob, filename);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDownloading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-3xl w-full shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900">Delivery Tracking</h2>
            <p className="text-sm text-gray-500">
              Track the delivery status of your legal notice
            </p>
          </div>
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-1 text-xs font-medium text-gray-600">
                <LoadingOverlay visible />
              </div>
            ) : (
              <span
                className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${statusBadgeClass}`}
              >
                {statusLabel}
              </span>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab("tracking")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${activeTab === "tracking"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              Delivery Tracking
            </button>
            <button
              onClick={() => setActiveTab("content")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${activeTab === "content"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              Notice Content
            </button>
            <button
              onClick={() => setActiveTab("details")}
              className={`px-6 py-3 text-sm font-medium border-b-2 ${activeTab === "details"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              Details
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <LoadingOverlay visible />
              </div>
            </div>
          ) : (
            <>
              {activeTab === "tracking" && (
                <TrackingTimeline
                  trackingNumber={trackingNumber}
                  recipient={recipient}
                  lastUpdated={lastUpdated}
                  timeline={timeline}
                />
              )}

              {activeTab === "content" && <PreviewSection legalData={legalData} />}

              {activeTab === "details" && (
                <DetailsSection
                  legalData={legalData}
                  trackingData={trackingData}
                  onResend={handleResend}
                  isResending={isResending}
                />
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleDownloadExecutedPdf}
            disabled={isLoading || isDownloading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
              <>
               <LoadingOverlay visible/>
              </>
            ) : (
              <>
                <Download size={16} />
                Download
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryTrackingModal;

/* ---------- Sub-sections ---------- */

interface TrackingTimelineProps {
  trackingNumber: string;
  recipient: string;
  lastUpdated: string;
  timeline: {
    title: string;
    description: string;
    time: string;
    completed: boolean;
  }[];
}

const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  trackingNumber,
  recipient,
  lastUpdated,
  timeline,
}) => (
  <div className="space-y-6">
    <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
          Tracking ID
        </p>
        <p className="mt-1 text-sm font-mono text-gray-900 break-all">{trackingNumber}</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-500">Recipient</p>
        <p className="text-sm font-medium text-gray-900">{recipient}</p>
        <p className="text-xs text-gray-500 mt-1">Last updated: {lastUpdated}</p>
      </div>
    </div>

    <div>
      <p className="text-xs font-medium text-gray-500 uppercase mb-3 tracking-wide">
        Status Timeline
      </p>
      <ol className="relative border-l border-gray-200">
        {timeline.map((event, index) => (
          <li key={index} className="ml-4 mb-6 last:mb-0">
            <span className="absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-white">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full ${event.completed ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"
                  }`}
              >
                <CheckCircle size={14} />
              </span>
            </span>
            <div className="bg-white rounded-lg border border-gray-100 p-3 shadow-sm">
              <p className="text-sm font-medium text-gray-900">{event.title}</p>
              <p className="mt-1 text-xs text-gray-500">{event.description}</p>
              <p className="mt-2 text-xs text-gray-400">{event.time}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </div>
);

const PreviewSection: React.FC<{ legalData: any | null }> = ({ legalData }) => {
  const issue = legalData?.issue || "Notice to Terminate Tenancy";
  const tenantName = legalData?.name_tenant || "Tenant";
  const premisesAddress =
    legalData?.tenant_address || legalData?.premises_address || "Premises address not available";
  const landlordName = legalData?.name_landlord || "Landlord";
  const landlordAddress = legalData?.landlord_address || "Landlord address not available";
  const mailText = legalData?.mail_text;
  const createdDate =
    legalData?.created_at || legalData?.updated_at
      ? new Date(legalData?.created_at || legalData?.updated_at).toLocaleDateString()
      : undefined;

  return (
    <div className="space-y-4">
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-xs font-medium text-gray-500 uppercase mb-2 tracking-wide">
          Notice Preview
        </p>
        <p className="text-sm text-gray-500">
          This is the exact content that was sent to the tenant as part of this legal notice.
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-100 p-6 text-sm space-y-4">
        <h4 className="font-semibold text-gray-900 uppercase">
          {issue ? `NOTICE – ${issue}` : "NOTICE"}
        </h4>

        <div>
          <p className="font-medium">TO: {tenantName}</p>
          <p className="text-gray-600">
            Tenant(s) in possession of the premises described as:
          </p>
          <p className="text-gray-600">{premisesAddress}</p>
        </div>

        {mailText ? (
          <p className="text-gray-700 whitespace-pre-line">{mailText}</p>
        ) : (
          <p className="text-gray-700">
            The generated notice text will appear here once available from the API.
          </p>
        )}

        {createdDate && <p className="text-gray-600">Dated: {createdDate}</p>}

        <div className="pt-4 border-t border-gray-200">
          <p className="text-gray-700">Landlord / Owner</p>
          <p className="text-gray-700 font-medium">{landlordName}</p>
          <p className="text-gray-700">{landlordAddress}</p>
        </div>
      </div>
    </div>
  );
};

interface DetailsSectionProps {
  legalData: any | null;
  trackingData: any | null;
  onResend: () => void;
  isResending: boolean;
}

const DetailsSection: React.FC<DetailsSectionProps> = ({
  legalData,
  trackingData,
  onResend,
  isResending,
}) => {
  const tenantName = legalData?.name_tenant || "Tenant";
  const tenantAddress =
    legalData?.tenant_address || legalData?.premises_address || "Tenant address not available";
  const landlordName = legalData?.name_landlord || "Landlord";
  const landlordAddress = legalData?.landlord_address || "Landlord address not available";
  const noticeType = legalData?.issue || "Legal Notice";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Recipient</h3>
            <p className="text-sm text-gray-900">{tenantName}</p>
            <p className="text-xs text-gray-500 mt-1 whitespace-pre-line">{tenantAddress}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Delivery</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Method</dt>
                <dd className="text-gray-900">{legalData?.mail_type || "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Recipient Email</dt>
                <dd className="text-gray-900">
                  {legalData?.tenant_email || trackingData?.recipent || "—"}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Notice Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Notice Type</dt>
                <dd className="text-gray-900">{noticeType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Landlord</dt>
                <dd className="text-gray-900">{legalData?.name_landlord || landlordName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Landlord Address</dt>
                <dd className="text-gray-900 text-right whitespace-pre-line">
                  {landlordAddress}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button
          onClick={onResend}
          disabled={isResending}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
        >
          {isResending ? (
            <LoadingOverlay visible />
          ) : (
            <>
              <RefreshCw size={16} />
              Resend Notice
            </>
          )}
        </button>
      </div>
    </div>
  );
};
