/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { useRouter } from "next/router";
import EstoppelStatusBadge from "./EstoppelStatusBadge";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { getEstoppelRoute } from "@/utils/estoppels/estoppelRouting";
import { clampText } from "@/utils/text";

type Row = any;

type Props = {
  rows: Row[];
  loading: boolean;
  onDelete: (id: string) => void;
  onDownload: (id: string) => void;
};

function formatUpdated(v?: string) {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";

  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");

  return `${dd}/${mm}/${yyyy}, ${hh}:${min}:${ss}`;
}

export default function EstoppelsTable({ rows, loading, onDelete }: Props) {
  const router = useRouter();

  const goToEstoppel = (id: string, status?: string) => {
    const route = getEstoppelRoute(id, status);
    router.push(route);
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-slate-100/80">
          <tr className="text-left">
            <th className="px-6 py-3 text-[13px] font-medium text-slate-600">Title</th>
            <th className="px-6 py-3 text-[13px] font-medium text-slate-600">Base lease</th>
            <th className="px-6 py-3 text-[13px] font-medium text-slate-600">Requester</th>
            <th className="px-6 py-3 text-[13px] font-medium text-slate-600">Status</th>
            <th className="px-6 py-3 text-[13px] font-medium text-slate-600">Updated</th>
            <th className="px-6 py-3 text-right text-[13px] font-medium text-slate-600">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200/70">
          {loading ? (
            <tr>
              <td colSpan={7} className="relative h-[160px]">
                <LoadingOverlay visible />
              </td>
            </tr>
          ) : rows?.length ? (
            rows.map((r: any) => {
              const id = r?.id ?? r?._id;
              const status = r?.status;

              return (
                <tr
                  key={id}
                  className="cursor-pointer hover:bg-slate-50/60"
                  onClick={() => goToEstoppel(id, status)}
                >
                  {/* Title */}
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {r?.title ?? r?.TitleEstoppel ?? "—"}
                    </div>
                  </td>

                  {/* Base lease */}
                  <td className="px-6 py-4">
                    <div
                      className="font-medium text-slate-900"
                      title={String(r?.baseLease?.name ?? r?.leaseData?.lease_title ?? "")}
                    >
                      {clampText(r?.baseLease?.name ?? r?.leaseData?.lease_title, 20)}
                    </div>

                    <div className="mt-0.5 text-xs text-slate-500">
                      {r?.baseLease?.address ?? r?.leaseData?.Property ?? ""}
                    </div>
                  </td>

                  {/* Requester */}
                  <td className="px-6 py-4 capitalize text-slate-900">
                    {r?.Requested_by ?? r?.requested_by ?? "—"}
                  </td>

                  {/* Status */}
                  <td
                    className="px-6 py-4"
                  >
                    <EstoppelStatusBadge status={status} estoppelId={id} />
                  </td>

                  {/* Due */}
                  {/* <td className="px-6 py-4 text-slate-600">{r?.due ?? "—"}</td>
 */}
                  {/* Updated */}
                  <td className="px-6 py-4 text-slate-600">{formatUpdated(r?.updated_at)}</td>

                  {/* Actions */}
                  <td
                    className="px-6 py-4 text-right"
                    onClick={(e) => {
                      // IMPORTANT: stop row navigation when interacting with actions
                      e.stopPropagation();
                    }}
                  >
                    <ActionsDropdown
                      onDelete={() => onDelete(id)}
                    />
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td className="px-6 py-10 text-center text-slate-500" colSpan={7}>
                No estoppels found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
