"use client";

import React from "react";
import { cardTitle, label } from "@/constants/subLeaseHelper/constants";

export default function VariablesCard({
  localVars,
  setLocalVars,
  onUpdate,
}: {
  localVars: Record<string, string>;
  setLocalVars: (updater: (prev: Record<string, string>) => Record<string, string>) => void;
  onUpdate: () => void | Promise<void>;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className={cardTitle}>Variables</div>

      <div className="mt-3 space-y-3">
        {Object.keys(localVars).length === 0 ? (
          <div className="text-sm text-slate-500">No variables yet.</div>
        ) : (
          Object.entries(localVars).map(([k, v]) => (
            <div key={k}>
              <div className={label}>{k}</div>
              <input
                value={v}
                onChange={(e) =>
                  setLocalVars((p) => ({
                    ...p,
                    [k]: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          ))
        )}
      </div>

      <button
        className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        onClick={onUpdate}
        type="button"
      >
        Update Variables
      </button>

      <div className="mt-3 text-xs text-slate-500">
        Later: connect editable variables to a real templating pipeline via API.
      </div>
    </div>
  );
}
