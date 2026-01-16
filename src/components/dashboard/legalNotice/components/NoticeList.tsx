// src/components/legalNotice/NoticeTable/NoticeList.tsx

import React from "react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { NoticeItem } from "@/types/legal-notice";
import { NoticeRow } from "./NoticeRow";

interface NoticeListProps {
  items: NoticeItem[];
  loading: boolean;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}


export const NoticeList: React.FC<NoticeListProps> = ({ 
  items, 
  loading, 
  onRowClick, 
  onDelete 
}) => {
  if (loading) {
    return <LoadingOverlay visible />;
  }

  if (!items || items.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-sm text-gray-500">
        No legal notices found.
      </div>
    );
  }

  return (
    <>
      {items.map((item: NoticeItem, index: number) => {
        const noticeId = item.legal?._id || item.legal?.id || index;
        return (
          <NoticeRow
            key={noticeId}
            item={item}
            onRowClick={onRowClick}
            onDelete={onDelete}
          />
        );
      })}
    </>
  );
};