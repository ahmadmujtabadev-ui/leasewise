import { AlertTriangle, CheckCircle } from "lucide-react";
import { Card } from "./Card";

export const ReadyToProceed = ({ canProceed, onProceed }: { canProceed: boolean; onProceed: () => void }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Ready to Proceed?</h3>

      {!canProceed ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-yellow-800">Action Required</div>
              <div className="text-xs text-yellow-700">Please approve or reject all clauses before proceeding to signature.</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-green-800">Ready to Proceed</div>
              <div className="text-xs text-green-700">All clauses reviewed. You can now proceed to signature.</div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={onProceed}
        disabled={!canProceed}
        className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${canProceed ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
      >
        Proceed to Signature
      </button>
    </Card>
  );
};
