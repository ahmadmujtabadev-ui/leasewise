// "use client";

// import React from "react";
// import type { SubLeaseEntity } from "@/types/subLease";
// import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
// import StatusBadge from "./StatusBadge";
// import RowActions from "./RowActions";
// import { formatDateTime, getViewRoute } from "./utils";

// export default function SubLeaseTable({
//   rows,
//   isLoading,
//   openId,
//   setOpenId,
//   onView,
//   onEdit,
//   onDelete,
// }: {
//   rows: SubLeaseEntity[];
//   isLoading: boolean;
//   openId: string | null;
//   setOpenId: (id: string | null) => void;
//   onView: (row: SubLeaseEntity) => void;
//   onEdit: (row: SubLeaseEntity) => void;
//   onDelete: (row: SubLeaseEntity) => Promise<void> | void;
// }) {
//   return (
//     <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
//       {/* IMPORTANT: min width prevents md/lg squeezing; scrolls instead */}
//       <table className="w-full min-w-[980px] table-fixed text-sm">
//         <colgroup>
//           <col className="w-[220px] lg:w-[260px]" /> {/* Title */}
//           <col className="w-[220px]" /> {/* Base lease */}
//           <col className="w-[260px] lg:w-[300px]" /> {/* Requester */}
//           <col className="w-[150px]" /> {/* Status */}
//           <col className="w-[170px]" /> {/* Updated */}
//           <col className="w-[90px]" />  {/* Actions */}
//         </colgroup>

//         <thead className="bg-slate-50 text-slate-600">
//           <tr>
//             <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Title</th>
//             <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Base lease</th>
//             <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Requester</th>
//             <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Status</th>
//             <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Updated</th>
//             <th className="px-4 py-3 text-right font-medium whitespace-nowrap">Actions</th>
//           </tr>
//         </thead>

//         <tbody>
//           {rows.map((x) => (
//             <tr key={x.id} className="border-t border-slate-200">
//               {/* Title */}
//               <td className="px-4 py-3 align-top">
//                 <button
//                   onClick={() => onView(x)}
//                   className="text-left font-medium text-slate-900 hover:underline break-words"
//                 >
//                   {x.title}
//                 </button>
//               </td>

//               {/* Base lease */}
//               <td className="px-4 py-3 align-top">
//                 <div className="text-slate-700 break-words">
//                   {x.details?.propertyAddress || "—"}
//                 </div>
//                 <div className="mt-1 inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600 whitespace-nowrap">
//                   {x.details?.baseLeaseId ? `Lease #${x.details.baseLeaseId}` : "Lease —"}
//                 </div>
//               </td>

//               {/* Requester */}
//               <td className="px-4 py-3 align-top">
//                 <div className="font-medium text-slate-900 break-words">
//                   {x.requester?.name || x.details?.subLeaseLegalEntity || "—"}
//                 </div>
//                 <div className="text-xs text-slate-500 truncate">
//                   {x.requester?.email || x.details?.contactEmail || "—"}
//                 </div>
//               </td>

//               {/* Status */}
//               <td className="px-4 py-3 align-top whitespace-nowrap">
//                 <StatusBadge status={x.status} />
//               </td>

//               {/* Updated */}
//               <td className="px-4 py-3 text-slate-600 align-top whitespace-nowrap">
//                 {x.updatedAt ? formatDateTime(x.updatedAt) : "—"}
//               </td>

//               {/* Actions */}
//               <td className="px-4 py-3 text-right align-top whitespace-nowrap">
//                 <RowActions
//                   row={x}
//                   isOpen={openId === x.id}
//                   setOpenId={setOpenId}
//                   onView={() => onView(x)}
//                   onEdit={() => onEdit(x)}
//                   onDelete={() => onDelete(x)}
//                 />
//               </td>
//             </tr>
//           ))}

//           {!isLoading && rows.length === 0 && (
//             <tr>
//               <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
//                 No sub-leases found
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export { getViewRoute, subLeaseRoutes };
"use client";

import React from "react";
import type { SubLeaseEntity } from "@/types/subLease";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import StatusBadge from "./StatusBadge";
import RowActions from "./RowActions";
import { formatDateTime, getViewRoute } from "./utils";

export default function SubLeaseTable({
  rows,
  isLoading,
  openId,
  setOpenId,
  onView,
  onEdit,
  onDelete,
}: {
  rows: SubLeaseEntity[];
  isLoading: boolean;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onView: (row: SubLeaseEntity) => void;
  onEdit: (row: SubLeaseEntity) => void;
  onDelete: (row: SubLeaseEntity) => Promise<void> | void;
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
      {/* =========================
          Desktop / Tablet Table (md+)
          ========================= */}
      <table className="hidden w-full min-w-[980px] table-fixed text-sm md:table">
        <colgroup>
          <col className="w-[220px] lg:w-[260px]" /> {/* Title */}
          <col className="w-[220px]" /> {/* Base lease */}
          <col className="w-[260px] lg:w-[300px]" /> {/* Requester */}
          <col className="w-[150px]" /> {/* Status */}
          <col className="w-[170px]" /> {/* Updated */}
          <col className="w-[90px]" /> {/* Actions */}
        </colgroup>

        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Title</th>
            <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Base lease</th>
            <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Requester</th>
            <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Status</th>
            <th className="px-4 py-3 text-left font-medium whitespace-nowrap">Updated</th>
            <th className="px-4 py-3 text-right font-medium whitespace-nowrap">Actions</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((x) => (
            <tr key={x.id} className="border-t border-slate-200">
              {/* Title */}
              <td className="px-4 py-3 align-top">
                <button
                  onClick={() => onView(x)}
                  className="text-left font-medium text-slate-900 hover:underline break-words"
                >
                  {x.title}
                </button>
              </td>

              {/* Base lease */}
              <td className="px-4 py-3 align-top">
                <div className="text-slate-700 break-words">
                  {x.details?.propertyAddress || "—"}
                </div>
                <div className="mt-1 inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600 whitespace-nowrap">
                  {x.details?.baseLeaseId ? `Lease #${x.details.baseLeaseId}` : "Lease —"}
                </div>
              </td>

              {/* Requester */}
              <td className="px-4 py-3 align-top">
                <div className="font-medium text-slate-900 break-words">
                  {x.requester?.name || x.details?.subLeaseLegalEntity || "—"}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {x.requester?.email || x.details?.contactEmail || "—"}
                </div>
              </td>

              {/* Status */}
              <td className="px-4 py-3 align-top whitespace-nowrap">
                <StatusBadge status={x.status} />
              </td>

              {/* Updated */}
              <td className="px-4 py-3 text-slate-600 align-top whitespace-nowrap">
                {x.updatedAt ? formatDateTime(x.updatedAt) : "—"}
              </td>

              {/* Actions */}
              <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                <RowActions
                  row={x}
                  isOpen={openId === x.id}
                  setOpenId={setOpenId}
                  onView={() => onView(x)}
                  onEdit={() => onEdit(x)}
                  onDelete={() => onDelete(x)}
                />
              </td>
            </tr>
          ))}

          {!isLoading && rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                No sub-leases found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* =========================
          Mobile Cards (<md)
          ========================= */}
      <div className="block space-y-3 p-2 md:hidden">
        {rows.map((x) => (
          <div
            key={x.id}
            className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  onClick={() => onView(x)}
                  className="block text-left text-sm font-semibold text-slate-900 hover:underline break-words"
                >
                  {x.title}
                </button>

                <p className="mt-0.5 text-xs text-slate-500 break-words">
                  {x.details?.propertyAddress || "—"}
                </p>

                <div className="mt-2 inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600">
                  {x.details?.baseLeaseId ? `Lease #${x.details.baseLeaseId}` : "Lease —"}
                </div>
              </div>

              <RowActions
                row={x}
                isOpen={openId === x.id}
                setOpenId={setOpenId}
                onView={() => onView(x)}
                onEdit={() => onEdit(x)}
                onDelete={() => onDelete(x)}
              />
            </div>

            <div className="mt-3 space-y-1 text-xs">
              <div className="text-slate-600">
                <span className="font-medium text-slate-700">Requester: </span>
                <span className="break-words">
                  {x.requester?.name || x.details?.subLeaseLegalEntity || "—"}
                </span>
              </div>

              <div className="text-slate-500 break-words">
                {x.requester?.email || x.details?.contactEmail || "—"}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <StatusBadge status={x.status} />
              <span className="text-xs text-slate-500 whitespace-nowrap">
                {x.updatedAt ? formatDateTime(x.updatedAt) : "—"}
              </span>
            </div>
          </div>
        ))}

        {!isLoading && rows.length === 0 && (
          <div className="py-10 text-center text-slate-500 text-sm">
            No sub-leases found
          </div>
        )}
      </div>
    </div>
  );
}

export { getViewRoute, subLeaseRoutes };
