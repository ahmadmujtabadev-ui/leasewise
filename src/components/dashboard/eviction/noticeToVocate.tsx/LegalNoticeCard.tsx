/* eslint-disable @typescript-eslint/no-explicit-any */

import { LegalNoticeServed } from "@/types/home";
import NoticeGenerator from "./NoticeGenerator";

export default function LegalNoticeCard({
  value,
  onChange,
  onGoLegalNotice,
  onGenerateLegalNotice,
  onNoticeVerified,
  error,
  evictionId,
  currentEviction,
}: {
  value: LegalNoticeServed;
  onChange: (v: LegalNoticeServed) => void;
  onGoLegalNotice: () => void;
  onGenerateLegalNotice?: (deliveryMethods: string[]) => Promise<boolean>;
  onNoticeVerified?: (deliveryMethods: string[]) => void;
  error?: string | null;
  evictionId?: string;
  currentEviction?: any;
}) {
  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="text-sm font-medium text-gray-900">
        Has a legal notice been served?
      </div>
      <div className="text-xs text-gray-600 mt-1">
        Select Yes to continue with eviction intake. Select No to generate a new notice.
      </div>

      <div className="mt-3 flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value === "yes"}
            onChange={() => onChange(value === "yes" ? "" : "yes")}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          Yes
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value === "no"}
            onChange={() => onChange(value === "no" ? "" : "no")}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          No
        </label>
      </div>

      {value === "no" && evictionId && (
        <NoticeGenerator
          evictionId={evictionId}
          currentEviction={currentEviction}
          onBeforeGenerate={onGenerateLegalNotice}
          onNoticeVerified={onNoticeVerified}
        />
      )}

      {value === "no" && !evictionId && (
        <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
          <div className="text-sm text-amber-800">
            Save the form first to enable notice generation.
          </div>
          <button
            type="button"
            onClick={onGoLegalNotice}
            className="mt-3 inline-flex items-center px-3 py-2 rounded-md bg-amber-600 text-white text-sm hover:bg-amber-700"
          >
            Go to Legal Notice
          </button>
        </div>
      )}

      {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
    </div>
  );
}
