// src/components/legalNotice/LegalNoticeHeader.tsx

import React from "react";
import { Plus } from "lucide-react";

interface LegalNoticeHeaderProps {
  onCreateClick: () => void;
}

export const LegalNoticeHeader: React.FC<LegalNoticeHeaderProps> = ({ 
  onCreateClick 
}) => {
  return (
    <div className="mb-4 sm:mb-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
            Legal Notices
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">
            Generate and manage legal notices for your tenants with AI assistance and delivery tracking
          </p>
        </div>
        <button
          onClick={onCreateClick}
          className="px-4 sm:px-6 py-2 bg-[#2D8EEF] text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Generate New Notice</span>
          <span className="sm:hidden">New Notice</span>
        </button>
      </div>
    </div>
  );
};