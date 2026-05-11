/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useRef, useState } from "react";
import { useAppDispatch } from "@/hooks/hooks";
import { submitFeedbackAsync } from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";

type Props = {
  onBack?: () => void;
  onNext?: () => void;
};

const Spinner: React.FC<{ className?: string }> = ({ className }) => (
  <span
    className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-transparent ${className || ""}`}
  />
);

const Step9Feedback: React.FC<Props> = ({ onBack }) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [feedbackTitle, setFeedbackTitle] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackFile, setFeedbackFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedbackFile(e.target.files?.[0] ?? null);
  };

  const handleRemoveFile = () => {
    setFeedbackFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!feedbackTitle.trim()) {
      return Toast.fire("Please enter a feedback title.");
    }
    if (!feedbackText.trim()) {
      return Toast.fire("Please enter feedback details.");
    }

    setLoading(true);
    setError(null);

    try {
      await dispatch(
        submitFeedbackAsync({
          feedback_title: feedbackTitle.trim(),
          feedback_text: feedbackText.trim(),
          workflow: "Eviction",
          feedback_file: feedbackFile ?? undefined,
        })
      ).unwrap();

      setSubmitted(true);
      setFeedbackTitle("");
      setFeedbackText("");
      setFeedbackFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: any) {
      const msg = err || "Failed to submit feedback";
      setError(msg);
      Toast.fire(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-gray-900">Feedback</h2>
        <p className="text-sm text-gray-600 mt-1">
          Share your experience or report an issue with this eviction case.
        </p>
      </div>

      {submitted ? (
        <div className="border border-green-200 bg-green-50 rounded-lg p-6 text-center">
          <div className="text-green-700 font-semibold text-sm mb-1">
            Feedback submitted successfully!
          </div>
          <p className="text-green-600 text-sm">
            Thank you for your feedback. We appreciate your input.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 px-4 py-2 border border-green-300 rounded-md text-sm text-green-700 hover:bg-green-100"
          >
            Submit Another
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Feedback Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Feedback Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={feedbackTitle}
              onChange={(e) => setFeedbackTitle(e.target.value)}
              placeholder="e.g. Issue with document upload"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Feedback Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Feedback Details <span className="text-red-500">*</span>
            </label>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Describe your feedback or the issue in detail..."
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Feedback File */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attachment <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <div className="flex items-center gap-3 border border-gray-200 rounded-md p-3 bg-gray-50">
              <div className="min-w-0 flex-1">
                {feedbackFile ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700 truncate">{feedbackFile.name}</span>
                    <span className="text-xs text-gray-400 shrink-0">
                      ({(feedbackFile.size / 1024).toFixed(0)} KB)
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-gray-400">No file chosen</span>
                )}
                <p className="text-xs text-gray-500 mt-0.5">
                  Attach a screenshot or document to support your feedback.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label className="cursor-pointer px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-sm text-gray-700">
                  Choose file
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleFileChange}
                  />
                </label>

                {feedbackFile && (
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="px-3 py-2 border border-red-200 rounded-md bg-white hover:bg-red-50 text-sm text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-5 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Spinner className="border-white/50 border-t-transparent" />
                  Submitting...
                </>
              ) : (
                "Submit Feedback"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step9Feedback;
