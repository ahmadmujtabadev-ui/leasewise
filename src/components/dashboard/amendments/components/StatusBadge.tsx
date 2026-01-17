import React from "react";
import { AmendmentRow } from "@/services/ammendment/endpoint";
import { getStatusColor } from "../../../../utils/amendments/utils/amendmentStatus";

export function StatusBadge({ status }: { status: AmendmentRow["status"] }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
        status
      )}`}
    >
      {status}
    </span>
  );
}
