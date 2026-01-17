
import React from "react";
import { NoticeItem } from "@/types/legal-notice";
import { NoticeTableHeader } from "./NoticeTableHeader";
import { NoticeList } from "./NoticeList";

interface NoticeTableProps {
  notices: NoticeItem[];
  loading: boolean;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}


export const NoticeTable: React.FC<NoticeTableProps> = ({
  notices,
  loading,
  onRowClick,
  onDelete,
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="border-b border-gray-200">
        <div className="flex">
          <button
            className="px-4 sm:px-6 py-3 text-sm font-medium border-b-2 border-blue-600 text-blue-600"
          >
            Sent Notices
          </button>
        </div>
      </div>

      <div className="p-3 sm:p-6">
        <p className="text-xs sm:text-sm text-gray-600 mb-4">
          Track and manage legal notices sent to tenants
        </p>

        <NoticeTableHeader />

        <div className="divide-y divide-gray-200">
          <NoticeList
            items={notices}
            loading={loading}
            onRowClick={onRowClick}
            onDelete={onDelete}
          />
        </div>
      </div>
    </div>
  );
};