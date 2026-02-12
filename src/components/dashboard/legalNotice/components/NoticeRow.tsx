/* eslint-disable @typescript-eslint/no-explicit-any */

// src/components/legalNotice/NoticeTable/NoticeRow.tsx

import React from "react";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import type { NoticeItem } from "@/types/legal-notice";
import { deriveStatus } from "@/utils/legalNotice/legalNotice";
import { formatDate } from "@/utils/dateFormatter";

interface NoticeRowProps {
  item: NoticeItem;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}

export const NoticeRow: React.FC<NoticeRowProps> = ({ item, onRowClick, onDelete }) => {
  const legal: any = (item as any)?.legal ?? {};
  const tracking: any = (item as any)?.tracking ?? null;

  const title = legal?.issue || "Legal Notice";
  const subtitle = legal?.premises_address || "";
  const tenant = legal?.name_tenant || legal?.tenant_email || "—";
  const mail = legal?.mail_type || "—";

  // const trackingLine = tracking?.tracking_id ? `Tracking:${tracking.tracking_id}` : null;

  const statusInfo = deriveStatus(legal, tracking); // {label: string, color: string}
  const created = formatDate(legal?.created_at);

  const noticeId = legal?._id || legal?.id || "";

  const stopRowClick: React.MouseEventHandler = (e) => e.stopPropagation();

  return (
    <div onClick={() => onRowClick(item)} className="cursor-pointer transition-colors hover:bg-gray-50">
      {/* ✅ Desktop View (md+) */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-4 items-center">
        <div className="col-span-3">
          <div className="text-[14px] leading-[20px] font-medium text-[#09090B]">{title}</div>
          {subtitle && (
            <div className="mt-0.5 text-[12px] leading-[16px] text-slate-500">{subtitle}</div>
          )}
        </div>

        <div className="col-span-2">
          <span className="text-[14px] leading-[20px] text-slate-700">{legal?.issue || "—"}</span>
        </div>

        <div className="col-span-2">
          <span className="text-[14px] leading-[20px] text-[#09090B]">{tenant}</span>
        </div>

        <div className="col-span-2">
          <div className="text-[14px] leading-[20px] text-[#09090B]">{mail}</div>
          {/* {trackingLine && (
            <div className="text-[12px] leading-[16px] text-slate-500">{trackingLine}</div>
          )} */}
        </div>

        <div className="col-span-1">
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-[12px] leading-[16px] font-medium ${statusInfo.color}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <div className="col-span-2 flex items-center justify-between">
          <span className="text-[14px] leading-[20px] text-slate-700 whitespace-nowrap">{created}</span>
          <div onClick={stopRowClick}>
            <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
          </div>
        </div>
      </div>

      {/* ✅ Mobile View (<md) */}
      <div className="md:hidden p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] leading-[20px] font-medium text-[#09090B]">{title}</div>
            {subtitle && (
              <div className="truncate mt-0.5 text-[12px] leading-[16px] text-slate-500">{subtitle}</div>
            )}
          </div>

          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-[12px] leading-[16px] font-medium whitespace-nowrap ${statusInfo.color}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-[12px] leading-[16px] text-slate-500 mb-0.5">Issue</div>
            <div className="text-[14px] leading-[20px] text-[#09090B]">{legal?.issue || "—"}</div>
          </div>

          <div>
            <div className="text-[12px] leading-[16px] text-slate-500 mb-0.5">Tenant</div>
            <div className="text-[14px] leading-[20px] text-[#09090B] truncate">{tenant}</div>
          </div>

          <div>
            <div className="text-[12px] leading-[16px] text-slate-500 mb-0.5">Mail Type</div>
            <div className="text-[14px] leading-[20px] text-[#09090B]">{mail}</div>
            {/* {trackingLine && (
              <div className="text-[12px] leading-[16px] text-slate-500 mt-0.5 truncate">
                {trackingLine}
              </div>
            )} */}
          </div>

          <div>
            <div className="text-[12px] leading-[16px] text-slate-500 mb-0.5">Created</div>
            <div className="text-[14px] leading-[20px] text-slate-700">{created}</div>
          </div>
        </div>

        <div className="flex justify-end" onClick={stopRowClick}>
          <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
        </div>
      </div>
    </div>
  );
};
