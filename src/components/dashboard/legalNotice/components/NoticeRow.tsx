// src/components/legalNotice/NoticeTable/NoticeRow.tsx

import React from "react";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { NoticeItem } from "@/types/legal-notice";
import { deriveStatus } from "@/utils/legalNotice/legalNotice";
import { formatDate } from "@/utils/dateFormatter";

interface NoticeRowProps {
  item: NoticeItem;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}

export const NoticeRow: React.FC<NoticeRowProps> = ({ item, onRowClick, onDelete }) => {
  const legal = item.legal || {};
  const tracking = item.tracking || null;

  const title = legal.issue || "Legal Notice";
  const subtitle = legal.premises_address || "";
  const tenant = legal.name_tenant || legal.tenant_email || "—";
  const mail = legal.mail_type || "—";
  const statusInfo = deriveStatus(legal, tracking);
  const created = formatDate(legal.created_at);
  const noticeId = legal._id || legal.id;

  return (
    <div
      onClick={() => onRowClick(item)}
      className="hover:bg-gray-50 cursor-pointer transition-colors"
    >
      {/* Desktop View */}
      <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-4 items-center">
        <div className="col-span-3">
          <div className="font-medium text-gray-900 text-sm">{title}</div>
          {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-700">{legal.issue || "—"}</span>
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-900">{tenant}</span>
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-900">{mail}</span>
        </div>

        <div className="col-span-1">
          <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="col-span-2 flex items-center justify-between">
          <span className="text-sm text-gray-700">{created}</span>
          <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
        </div>
      </div>

      {/* Mobile View */}
      <div className="lg:hidden p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900 text-sm truncate">{title}</div>
            {subtitle && <div className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</div>}
          </div>
          <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ml-2 whitespace-nowrap ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Issue</div>
            <div className="text-gray-900">{legal.issue || "—"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Tenant</div>
            <div className="text-gray-900 truncate">{tenant}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Mail Type</div>
            <div className="text-gray-900">{mail}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Created</div>
            <div className="text-gray-900">{created}</div>
          </div>
        </div>
        <div className="flex justify-end">
          <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
        </div>
      </div>
    </div>
  );
};