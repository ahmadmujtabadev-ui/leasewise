import React from "react";
import { Search } from "lucide-react";

export function AmendmentsToolbar({
  searchTerm,
  onSearchChange,
  onNewAmendment,
}: {
  searchTerm: string;
  onSearchChange: (v: string) => void;
  onNewAmendment: () => void;
}) {
  return (
    <div className="p-6 border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex-1 mr-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search notices, matters, or recipients..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <select className="border border-gray-300 rounded-lg px-4 py-2 mr-2">
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>Last 90 days</option>
        </select>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Recent Amendments</h2>
          <p className="text-sm text-gray-600">
            Track the status and progress of all lease amendments
          </p>
        </div>

        <button
          onClick={onNewAmendment}
          className="px-4 py-2 bg-[#2D8EEF] text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <span className="text-lg">+</span>
          New Amendment
        </button>
      </div>
    </div>
  );
}
