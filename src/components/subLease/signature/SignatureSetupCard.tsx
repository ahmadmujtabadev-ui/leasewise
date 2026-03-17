"use client";

import React from "react";
import type { SubLeaseSigner, SubLeaseEntity } from "@/types/subLease";
import AddSignerRow from "./AddSignerRow";
import SignersList from "./SignersList";
import RemindersActionsBar from "./RemindersActionsBar";
import SignatureFooterBar from "./signatureFooter";

export default function SignatureSetupCard({
  entity,
  signers,
  isSaving,
  onDraftEnvelope,
  onAddSigner,
  onRemoveSigner,
  onToggleReminders,
  onSendForSignature,
  onMarkExecuted,
  onBackToDraft,
  onViewExecuted,
}: {
  entity: SubLeaseEntity;
  signers: SubLeaseSigner[];
  isSaving: boolean;

  onDraftEnvelope: () => void;
  onAddSigner: (payload: { name: string; email: string; role: SubLeaseSigner["role"] }) => Promise<void> | void;
  onRemoveSigner: (id: string) => Promise<void> | void;

  onToggleReminders: (enabled: boolean) => Promise<void> | void;
  onSendForSignature: () => Promise<void> | void;
  onMarkExecuted: () => Promise<void> | void;

  onBackToDraft: () => void;
  onViewExecuted: () => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900">Signature Setup</div>
          <div className="mt-1 text-xs text-slate-500">
            Configure signers, enforce order, and send the sub-lease for execution.
          </div>
        </div>

        <button
          type="button"
          className="w-full sm:w-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          onClick={onDraftEnvelope}
        >
          Draft Envelope
        </button>
      </div>


      <AddSignerRow onAdd={onAddSigner} />

      <SignersList signers={signers} onRemove={onRemoveSigner} />

      <RemindersActionsBar
        remindersEnabled={entity.signature.remindersEnabled}
        reminderEveryDays={entity.signature.reminderEveryDays}
        canSend={signers.length > 0}
        onToggleReminders={onToggleReminders}
        onSendForSignature={onSendForSignature}
        onMarkExecuted={onMarkExecuted}
      />

      <SignatureFooterBar onBack={onBackToDraft} onViewExecuted={onViewExecuted} />

      {isSaving && <div className="mt-3 text-sm text-slate-500">Saving...</div>}
    </div>
  );
}
