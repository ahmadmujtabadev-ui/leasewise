"use client";

import React from "react";

export default function RemindersActionsBar({
  remindersEnabled,
  reminderEveryDays,
  canSend,
  onToggleReminders,
  onSendForSignature,
  onMarkExecuted,
}: {
  remindersEnabled: boolean;
  reminderEveryDays: number;
  canSend: boolean;
  onToggleReminders: (enabled: boolean) => Promise<void> | void;
  onSendForSignature: () => Promise<void> | void;
  onMarkExecuted: () => Promise<void> | void;
}) {
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 md:flex-row md:items-center md:justify-between">
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={remindersEnabled}
          onChange={(e) => onToggleReminders(e.target.checked)}
        />
        Automatic reminders every {reminderEveryDays} days
      </label>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          className="w-full sm:w-auto rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
          disabled={!canSend}
          onClick={onSendForSignature}
        >
          Send for Signature
        </button>

        <button
          type="button"
          className="w-full sm:w-auto rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          onClick={onMarkExecuted}
        >
          Mark Executed
        </button>
      </div>
    </div>
  );
}
