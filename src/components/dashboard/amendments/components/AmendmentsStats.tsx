import React from "react";
import { FileText, TrendingUp, CheckCircle } from "lucide-react";

export function AmendmentsStats({
  total,
  inProgress,
  executed,
}: {
  total: number;
  inProgress: number;
  executed: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Total Amendments</span>
          <FileText className="w-5 h-5 text-blue-600" />
        </div>
        <p className="text-2xl font-bold">{total}</p>
      </div>

      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">In Progress</span>
          <TrendingUp className="w-5 h-5 text-yellow-600" />
        </div>
        <p className="text-2xl font-bold">{inProgress}</p>
      </div>

      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Executed</span>
          <CheckCircle className="w-5 h-5 text-green-600" />
        </div>
        <p className="text-2xl font-bold">{executed}</p>
      </div>
    </div>
  );
}
