import React from "react";
import EstoppelStatusBadge from "./EstoppelStatusBadge";
import EstoppelRowActions from "./EstoppelRowActions";

type Row = any;

type Props = {
  rows: Row[];
  loading: boolean;
  onDelete: (id: string) => void;
  onDownload: (id: string) => void;
};

export default function EstoppelsTable({ rows, loading, onDelete, onDownload }: Props) {
  return (
    <div className="border rounded-lg bg-white overflow-hidden">
      <div className="w-full overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr className="text-left">
              <th className="p-3">Title</th>
              <th className="p-3">Base lease</th>
              <th className="p-3">Requester</th>
              <th className="p-3">Status</th>
              <th className="p-3">Due</th>
              <th className="p-3">Updated</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="p-4 text-muted-foreground" colSpan={7}>
                  Loading...
                </td>
              </tr>
            ) : rows?.length ? (
              rows.map((r: any) => {
                const id = r?.id ?? r?._id;
                return (
                  <tr key={id} className="border-t">
                    <td className="p-3">
                      <div className="font-medium">{r?.title ?? "—"}</div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium">{r?.baseLease?.name ?? r?.base_lease_title ?? "—"}</div>
                      <div className="text-xs text-muted-foreground">{r?.baseLease?.address ?? r?.base_lease_address ?? ""}</div>
                    </td>
                    <td className="p-3">{r?.requested_by ?? "—"}</td>
                    <td className="p-3">
                      <EstoppelStatusBadge status={r?.status} />
                    </td>
                    <td className="p-3">{r?.due ?? "—"}</td>
                    <td className="p-3">{r?.updated_at ?? r?.updated ?? "—"}</td>
                    <td className="p-3 text-right">
                      <EstoppelRowActions
                        estoppelId={id}
                        onDelete={() => onDelete(id)}
                        onDownload={() => onDownload(id)}
                      />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="p-4 text-muted-foreground" colSpan={7}>
                  No estoppels found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
