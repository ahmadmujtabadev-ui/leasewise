// src/components/legalNotice/NoticeTable/NoticeTableHeader.tsx

import React from "react";

/**
 * Table header component for legal notices table (desktop view)
 */
export const NoticeTableHeader: React.FC = () => (
  <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 rounded-t-lg text-xs font-medium text-gray-600 uppercase tracking-wider">
    <div className="col-span-3">Notice / Premises</div>
    <div className="col-span-2">Issue</div>
    <div className="col-span-2">Tenant</div>
    <div className="col-span-2">Mail Type</div>
    <div className="col-span-1">Status</div>
    <div className="col-span-2">Created / Actions</div>
  </div>
);