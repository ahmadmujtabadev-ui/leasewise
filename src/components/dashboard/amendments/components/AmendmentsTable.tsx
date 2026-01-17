/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { StatusBadge } from "./StatusBadge";

export function AmendmentsTable({
  rows,
  onRowClick,
  onDelete,
}: {
  rows: any[];
  onRowClick: (row: any) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
              Amendment ID
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
              Title
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
              Effective Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200">
          {rows.map((amendment: any) => (
            <tr
              key={amendment._id}
              onClick={() => onRowClick(amendment)}
              className="hover:bg-gray-50 cursor-pointer"
            >
              <td className="px-6 py-4 text-sm">{amendment._id}</td>
              <td className="px-6 py-4 text-sm">{amendment.title}</td>
              <td className="px-6 py-4">
                <StatusBadge status={amendment.status} />
              </td>
              <td className="px-6 py-4 text-sm">
                {amendment.amendment_details?.effective_date
                  ? new Date(amendment.amendment_details.effective_date).toLocaleDateString()
                  : "-"}
              </td>

              <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                <ActionsDropdown onDelete={() => onDelete(amendment._id)} showEdit={false} />
              </td>
            </tr>
          ))}

          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-6 text-center text-sm text-gray-500">
                No amendments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
