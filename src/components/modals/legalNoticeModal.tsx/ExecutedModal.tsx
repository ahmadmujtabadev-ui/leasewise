/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { X, Download, FileCheck, CheckCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
import { downloadCertificaTeNLAsync, downloadLNTemplateAsync } from "@/services/legalNotice/asyncThunk";

interface ExecutedAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  legalData: any;
  trackingData: any;
}

const ExecutedAssignmentModal: React.FC<ExecutedAssignmentModalProps> = ({
  isOpen,
  onClose,
  legalData,
  trackingData,
}) => {
  const dispatch = useDispatch<any>();
  const { documentLoading, documentBlob } = useSelector(selectLegalNotice);

  const [downloadType, setDownloadType] = useState<"executed" | "certificate" | null>(null);

  // Download when documentBlob is available
  useEffect(() => {
    if (!documentBlob || !downloadType || documentLoading) {
      return;
    }
    // console.log("📥 Starting download from URL:", documentBlob);

    const performDownload = async () => {
      try {
        // Fetch the PDF
        const response = await fetch(documentBlob);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const blob = await response.blob();
        // console.log("📦 Blob size:", blob.size);
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = downloadType === "executed" 
          ? `Executed_Assignment_${legalData?._id}.pdf`
          : `Certificate_${legalData?._id}.pdf`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Cleanup
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
          // console.log("✅ Download complete");
        }, 100);
        
      } catch (err) {
        console.error("❌ Download failed:", err);
        // Fallback - open in new tab
        window.open(documentBlob, "_blank");
      } finally {
        setDownloadType(null);
      }
    };

    performDownload();
  }, [documentBlob, documentLoading, downloadType, legalData?._id]);

  if (!isOpen) return null;

  const trackingArray = Array.isArray(trackingData)
    ? trackingData
    : trackingData
    ? [trackingData]
    : [];
  const primaryTracking = trackingArray[0];

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Build dynamic timeline based on actual data
  const timeline = [];
  
  // Only add events that have actual timestamps
  if (legalData?.created_at) {
    timeline.push({
      title: "Legal Notice Created",
      description: `Created by ${legalData?.role || "user"}`,
      timestamp: legalData.created_at,
    });
  }

  if (primaryTracking?.process && primaryTracking?.process_time) {
    timeline.push({
      title: "Notice Processed",
      description: "System processed the legal notice",
      timestamp: primaryTracking.process_time,
    });
  }

  if (primaryTracking?.deliver && primaryTracking?.deliver_time) {
    timeline.push({
      title: "Notice Delivered",
      description: `Delivered to ${primaryTracking.recipent || "recipient"}`,
      timestamp: primaryTracking.deliver_time,
    });
  }

  if (primaryTracking?.opened && primaryTracking?.opened_time) {
    timeline.push({
      title: "Notice Opened",
      description: `Opened by recipient`,
      timestamp: primaryTracking.opened_time,
    });
  }

  // Sort timeline by timestamp (most recent first)
  timeline.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const handleDownloadExecutedPdf = async () => {
    if (!legalData?._id || documentLoading) return;
    setDownloadType("executed");
    await dispatch(downloadLNTemplateAsync(legalData._id));
  };

  const handleDownloadCertificate = async () => {
    if (!legalData?._id || documentLoading) return;
    setDownloadType("certificate");
    await dispatch(downloadCertificaTeNLAsync(legalData._id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-3xl w-full shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Executed Assignment
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Download the executed agreement and certificate. Lease version
              bumped automatically and stored in Lease Folder → Assignments.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <CheckCircle size={14} />
                Executed
              </span>
              {primaryTracking?.deliver && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                  <CheckCircle size={14} />
                  Delivered
                </span>
              )}
              {primaryTracking?.opened && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                  <CheckCircle size={14} />
                  Opened
                </span>
              )}
            </div>
          </div>

          {/* Download Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadExecutedPdf}
              disabled={documentLoading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Download size={16} />
              {documentLoading && downloadType === "executed"
                ? "Downloading..."
                : "Executed Assignment PDF"}
            </button>
            <button
              type="button"
              onClick={handleDownloadCertificate}
              disabled={documentLoading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FileCheck size={16} />
              {documentLoading && downloadType === "certificate"
                ? "Downloading..."
                : "Completion Certificate"}
            </button>
          </div>

          {/* Delivery / Additional Details */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Delivery Details
            </h3>
            {primaryTracking ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                    Recipient
                  </div>
                  <div className="text-gray-800">
                    {primaryTracking.recipent || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                    Tracking ID
                  </div>
                  <div className="text-gray-800 break-all">
                    {primaryTracking.tracking_id || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                    Delivered
                  </div>
                  <div className="text-gray-800">
                    {primaryTracking.deliver ? "Yes" : "No"}{" "}
                    {primaryTracking.deliver_time &&
                      `• ${formatDate(primaryTracking.deliver_time)}`}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                    Opened
                  </div>
                  <div className="text-gray-800">
                    {primaryTracking.opened ? "Yes" : "No"}{" "}
                    {primaryTracking.opened_time &&
                      `• ${formatDate(primaryTracking.opened_time)}`}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wide mb-1">
                    Processed
                  </div>
                  <div className="text-gray-800">
                    {primaryTracking.process ? "Yes" : "No"}{" "}
                    {primaryTracking.process_time &&
                      `• ${formatDate(primaryTracking.process_time)}`}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                No delivery details available.
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-2">
            <div className="flex items-start gap-2 text-sm">
              <CheckCircle size={16} className="text-blue-600 mt-0.5" />
              <span className="text-gray-700">
                Responsibility Transfer Date:{" "}
                <span className="font-medium">
                  {formatDate(legalData?.created_at).split(",")[0]}
                </span>
              </span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <CheckCircle size={16} className="text-blue-600 mt-0.5" />
              <span className="text-gray-700">
                Notice Addresses Updated For All Parties.
              </span>
            </div>
          </div>

          {/* Timeline & Audit */}
          {timeline.length > 0 && (
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">
                Timeline & Audit
              </h3>
              <div className="space-y-4">
                {timeline.map((item, index) => (
                  <div key={index} className="flex flex-col">
                    <div className="text-sm font-medium text-gray-900">
                      {item.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {formatDate(item.timestamp as string)} • {item.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Note */}
          <div className="text-sm text-gray-500">
            Lease version incremented. View history in Lease Folder →
            Assignments.
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            Finish
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutedAssignmentModal;