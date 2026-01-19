import Card from "@/components/ui/Card";
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

export const ManagementProgress = ({ approved, total, unresolved }: { approved: number; total: number; unresolved: number }) => {
  const pending = total - approved;
  const percentage = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Management Progress</h3>

      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Clauses Approved</span>
          <span className="font-medium">
            {approved} of {total}
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${percentage}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 rounded-lg p-3 text-center">
          <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-green-700">{approved}</div>
          <div className="text-xs text-green-600">Approved</div>
        </div>

        <div className="bg-orange-50 rounded-lg p-3 text-center">
          <Clock className="w-5 h-5 text-orange-600 mx-auto mb-1" />
          <div className="text-2xl font-bold text-orange-700">{pending}</div>
          <div className="text-xs text-orange-600">Pending</div>
        </div>
      </div>

      {unresolved > 0 && (
        <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-red-800">Unresolved Comments</div>
              <div className="text-xs text-red-600">{unresolved} clauses with open comments</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};