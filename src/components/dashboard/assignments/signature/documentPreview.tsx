import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { CARD_CLASS } from "@/constants/assignment/sign";

interface DocumentPreviewProps {
  onViewDocument: () => void;
  isDownloading: boolean;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ onViewDocument, isDownloading }) => {
  return (
    <div className={`${CARD_CLASS} p-0`}>
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="text-[14px] font-medium text-gray-900">Document Preview</div>
        <div className="text-[13px] text-gray-600">
          Review the final document before sending it for signature.
        </div>
      </div>
      <div className="p-3">
        <button
          type="button"
          onClick={onViewDocument}
          disabled={isDownloading}
          className={`inline-flex items-center gap-2 h-10 px-3 rounded-md border text-[14px] ${
            isDownloading
              ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
              : "border-gray-300 bg-white hover:bg-gray-50"
          }`}
        >
          {isDownloading ? (
            <LoadingOverlay visible />
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
                <path
                  d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                />
                <path
                  d="M12 11v6m-3-3l3 3 3-3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                />
              </svg>
              Download
            </>
          )}
        </button>
      </div>
    </div>
  );
};
