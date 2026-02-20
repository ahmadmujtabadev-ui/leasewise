"use client";

import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { AppDispatch, RootState } from "@/redux/store";
import { RenewalReminder } from "@/services/reminder/endpoints";
import { createRenewalAsync, updateRenewalTermsAsync } from "@/services/reminder/asyncthunk";
import { DashboardLayout } from "@/components/layouts";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SetupFormState {
  leaseId: string;
  start_term: string;
  end_term: string;
  Current_rent: string;
  Escalation: string;
}

// ─── Current Lease Context Panel ──────────────────────────────────────────────

interface LeaseContextPanelProps {
  renewal: RenewalReminder | null;
}

const LeaseContextPanel: React.FC<LeaseContextPanelProps> = ({ renewal }) => {
  const parseTermDates = (term?: string): { from: string; to: string } => {
    if (!term) return { from: "—", to: "—" };
    const [from, to] = term.split(" to ");
    return { from: from?.trim() ?? "—", to: to?.trim() ?? "—" };
  };

  const { from, to } = parseTermDates(renewal?.Current_term);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
      <div>
        <p className="text-sm font-semibold text-gray-900">
          Current Lease Context
        </p>
        <p className="text-xs text-gray-400 mt-0.5">
          Based on your selected base lease.
        </p>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-base">📅</span>
          <span className="text-gray-500">Current Term:</span>
          <span className="font-medium">
            {from} → {to}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-base">💰</span>
          <span className="text-gray-500">Current Rent:</span>
          <span className="font-medium">
            {renewal?.Current_rent
              ? `$${Number(renewal.Current_rent).toLocaleString()}`
              : "—"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-base">📈</span>
          <span className="text-gray-500">Escalation:</span>
          <span className="font-medium">
            {renewal?.Escalation ? `${renewal.Escalation}% annually` : "—"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-400 text-base">🔔</span>
          <span className="text-gray-500">Option Window:</span>
          <span className="font-medium">{renewal?.Option_window ?? "—"}</span>
        </div>
      </div>
    </div>
  );
};

// ─── Setup Renewal Panel ───────────────────────────────────────────────────────

interface SetupRenewalPanelProps {
  form: SetupFormState;
  onChange: (key: keyof SetupFormState, value: string) => void;
  onUploadLease: () => void;
}

const SetupRenewalPanel: React.FC<SetupRenewalPanelProps> = ({
  form,
  onChange,
  onUploadLease,
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
      <div>
        <p className="text-sm font-semibold text-gray-900">Setup Renewal</p>
        <p className="text-xs text-gray-400 mt-0.5">
          Choose the base lease and enter your proposed terms.
        </p>
      </div>

      {/* Base lease dropdown */}
      <div>
        <label className="block text-xs text-gray-500 mb-1.5">
          Base lease (executed)
        </label>
        <div className="relative">
          <select
            value={form.leaseId}
            onChange={(e) => onChange("leaseId", e.target.value)}
            className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="">Select a lease…</option>
            <option value="L-2024-001">Lease #L-2024-001 (Acme Retail LLC)</option>
            <option value="L-2021-014">Lease #L-2021-014 (Northstar Properties LLC)</option>
            <option value="L-2019-007">Lease #L-2019-007 (Acme Retail LLC)</option>
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            ▾
          </span>
        </div>
      </div>

      {/* Term dates */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1.5">
            New term start
          </label>
          <input
            type="date"
            value={form.start_term}
            onChange={(e) => onChange("start_term", e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1.5">
            New term end
          </label>
          <input
            type="date"
            value={form.end_term}
            onChange={(e) => onChange("end_term", e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Rent & escalation */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1.5">
            Base rent (monthly, USD)
          </label>
          <input
            type="number"
            value={form.Current_rent}
            onChange={(e) => onChange("Current_rent", e.target.value)}
            placeholder=""
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1.5">
            Escalation (% annually)
          </label>
          <input
            type="number"
            value={form.Escalation}
            onChange={(e) => onChange("Escalation", e.target.value)}
            placeholder=""
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* OR divider + Upload Lease */}
      <div className="flex items-center gap-3">
        <div className="flex-1 border-t border-gray-200" />
        <span className="text-xs text-gray-400">OR</span>
        <div className="flex-1 border-t border-gray-200" />
      </div>

      <button
        type="button"
        onClick={onUploadLease}
        className="w-full py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Upload Lease
      </button>
    </div>
  );
};

// ─── Preview Section ───────────────────────────────────────────────────────────

interface PreviewSectionProps {
  docUrl?: string;
  updatedAt?: string;
}

const PreviewSection: React.FC<PreviewSectionProps> = ({
  docUrl,
  updatedAt,
}) => {
  const formatTime = (iso?: string): string => {
    if (!iso) return "just now";
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (mins < 1) return "just now";
    if (mins === 1) return "1 minute ago";
    return `${mins} minutes ago`;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-1">
        <p className="text-sm font-semibold text-gray-900">Preview</p>
        <p className="text-xs text-gray-400">
          Last auto-saved {formatTime(updatedAt)}
        </p>
      </div>

      {docUrl ? (
        <iframe
          src={docUrl}
          className="w-full h-64 rounded-lg border border-gray-100 mt-3"
          title="Lease document preview"
        />
      ) : (
        <div className="mt-3 h-64 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
          <p className="text-sm text-gray-400">No document available</p>
        </div>
      )}
    </div>
  );
};

// ─── Upload Lease (inline, within new renewal flow) ────────────────────────────

interface UploadLeaseInlineProps {
  onUploaded: (renewal: RenewalReminder) => void;
  onBack: () => void;
}

const UploadLeaseInline: React.FC<UploadLeaseInlineProps> = ({
  onUploaded,
  onBack,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((s: RootState) => s.renewal);
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async () => {
    if (!file) return;
    const result = await dispatch(createRenewalAsync({ file }));
    if (createRenewalAsync.fulfilled.match(result)) {
      onUploaded(result.payload);
    }
  };

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      >
        ← Back
      </button>

      <div
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          file
            ? "border-blue-400 bg-blue-50"
            : "border-gray-200 hover:border-gray-300 bg-gray-50"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <p className="text-sm font-medium text-blue-700">{file.name}</p>
        ) : (
          <>
            <p className="text-sm text-gray-500">Click to select a lease PDF</p>
            <p className="text-xs text-gray-400 mt-1">PDF only</p>
          </>
        )}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleUpload}
          disabled={!file || loading.create}
          className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading.create ? "Uploading…" : "Upload Lease"}
        </button>
      </div>
    </div>
  );
};

// ─── Main Page ─────────────────────────────────────────────────────────────────

type PageView = "setup" | "upload";

const StartRenewal: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { currentRenewal, loading } = useSelector(
    (s: RootState) => s.renewal
  );

  const [view, setView] = useState<PageView>("setup");
  const [form, setForm] = useState<SetupFormState>({
    leaseId: "",
    start_term: "",
    end_term: "",
    Current_rent: "",
    Escalation: "",
  });

  const handleFormChange = (key: keyof SetupFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSendNotice = async () => {
    const renewalId =
      (currentRenewal as Record<string, unknown>)?.id as string ??
      (currentRenewal as Record<string, unknown>)?._id as string;

    if (!renewalId) return;

    const result = await dispatch(
      updateRenewalTermsAsync({
        reminderId: renewalId,
        start_term: form.start_term,
        end_term: form.end_term,
        Current_rent: form.Current_rent,
        Escalation: form.Escalation,
      })
    );

    if (updateRenewalTermsAsync.fulfilled.match(result)) {
      router.push("/dashboard/renewal");
    }
  };

  const handleCancel = () => router.push("/dashboard/renewal");

  const handleUploaded = (renewal: RenewalReminder) => {
    const id =
      (renewal as Record<string, unknown>)?.id as string ??
      (renewal as Record<string, unknown>)?._id as string;
    router.push(`/dashboard/pages/renewal/${id}/StartRenewal`);
  };

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-full mx-auto px-6 py-8">
        {/* Page title */}
        <h1 className="text-xl font-semibold text-gray-900 mb-6">
          Start Renewal
        </h1>

        {view === "upload" ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <UploadLeaseInline
              onUploaded={handleUploaded}
              onBack={() => setView("setup")}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Two-column top section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <LeaseContextPanel renewal={currentRenewal} />
              <SetupRenewalPanel
                form={form}
                onChange={handleFormChange}
                onUploadLease={() => setView("upload")}
              />
            </div>

            {/* Preview */}
            <PreviewSection
              docUrl={currentRenewal?.Doc_url}
              updatedAt={currentRenewal?.updated_at}
            />

            {/* Action buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={handleCancel}
                className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSendNotice}
                disabled={loading.updateTerms || !form.leaseId}
                className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading.updateTerms ? "Sending…" : "Send Notice"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    </DashboardLayout>
  );
};

export default StartRenewal;