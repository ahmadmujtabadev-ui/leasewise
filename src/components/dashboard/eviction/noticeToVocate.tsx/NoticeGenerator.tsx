/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch } from "@/hooks/hooks";
import { DeliveryMethod } from "@/services/evicton/endpoints";
import {
  generateNoticeAsync,
  updateLegalNoticeAsync,
  verifyNoticeAsync,
} from "@/services/evicton/asyncthunk";
import Toast from "@/components/Toast";

type GeneratorStep = "form" | "preview" | "proof";
type MonthRentRow = { month: string; rent: string };

interface NoticeFormValues {
  delivery_method: string[];
  Late_fee: string;
  Attorney_fee: string;
  default_type: string;
  other_reason_for_eviction: string;
  cure_notice_period: string;
  lease_date: string;
  county: string;
  Notice_Clause: string;
}

const DELIVERY_OPTIONS = [
  DeliveryMethod.EMAIL,
  DeliveryMethod.CERTIFIED_MAIL,
  DeliveryMethod.IN_PERSON,
  DeliveryMethod.POSTING_ON_DOOR,
];

const PROOF_HINTS: Record<string, string> = {
  [DeliveryMethod.EMAIL]: "Screenshot of sent email or forwarded confirmation",
  [DeliveryMethod.CERTIFIED_MAIL]: "USPS receipt / tracking number screenshot",
  [DeliveryMethod.IN_PERSON]: "Signed acknowledgment from tenant",
  [DeliveryMethod.POSTING_ON_DOOR]: "Photo of notice affixed to door",
};

const MONTH_OPTIONS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const STANDARD_REASONS = [
  "Non-payment of Rent",
  "Holdover Tenant",
  "Illegal Activity",
  "Other",
];

/** Extract eviction_notice_html/url from various response shapes */
function extractNoticeFields(payload: any): { html: string; url: string } {
  const eviction = payload?.evictions || payload?.eviction || payload;
  return {
    html: eviction?.eviction_notice_html || payload?.eviction_notice_html || "",
    url: eviction?.eviction_notice_url || payload?.eviction_notice_url || "",
  };
}

function firstPresent(...values: unknown[]): string {
  const found = values.find((value) => value !== undefined && value !== null && String(value).trim() !== "");
  return found === undefined ? "" : String(found);
}

function toDateInputValue(value: unknown): string {
  if (!value) return "";
  const raw = String(value).trim();

  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);

  const dmy = raw.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);

  return "";
}

function buildInitialValues(currentEviction: any): NoticeFormValues {
  const base = currentEviction?.evictions || currentEviction?.eviction || currentEviction;
  const lease = base?.leaseData || base?.lease_data || base?.Lease_data || {};

  const rawDelivery = lease?.delivery_method;
  let lockedMethods: string[] = [];
  if (Array.isArray(rawDelivery)) lockedMethods = rawDelivery;
  else if (typeof rawDelivery === "string" && rawDelivery) lockedMethods = [rawDelivery];

  return {
    delivery_method: lockedMethods,
    Late_fee: String(lease?.late_fee ?? ""),
    Attorney_fee: String(lease?.attorney_fee ?? ""),
    default_type: base?.reason_for_eviction || base?.eviction_reason || "",
    other_reason_for_eviction: "",
    cure_notice_period: firstPresent(
      lease?.cure_notice_period,
      lease?.Notice_days,
      lease?.notice_days,
      base?.cure_notice_period,
      base?.days
    ),
    lease_date: toDateInputValue(firstPresent(
      lease?.lease_start_date,
      lease?.lease_start,
      base?.lease_start_date
    )),
    county: base?.county ?? "",
    Notice_Clause: firstPresent(
      lease?.relevant_clauses,
      lease?.revelent_clauses,
      lease?.Notice_Clause,
      lease?.notice_clause,
      base?.relevant_clauses
    ),
  };
}

function buildInitialMonthRows(currentEviction: any): MonthRentRow[] {
  const base = currentEviction?.evictions || currentEviction?.eviction || currentEviction;
  const reason = base?.reason_for_eviction || base?.eviction_reason || "";
  const needsMonths = reason === "Non-payment of Rent" || reason === "Holdover Tenant";
  if (!needsMonths) return [];

  const raw = base?.months_in_defected;
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const rows = Object.entries(raw).map(([month, rent]) => ({
      month,
      rent: String(rent ?? ""),
    }));
    return rows.length ? rows : [{ month: "", rent: "" }];
  }
  return [{ month: "", rent: "" }];
}

function buildLockedMethods(currentEviction: any): string[] {
  const base = currentEviction?.evictions || currentEviction?.eviction || currentEviction;
  const lease = base?.leaseData || base?.lease_data || base?.Lease_data || {};
  const rawDelivery = lease?.delivery_method;
  if (Array.isArray(rawDelivery)) return rawDelivery;
  if (typeof rawDelivery === "string" && rawDelivery) return [rawDelivery];
  return [];
}

// ─── Visual HTML Editor using iframe ─────────────────────────────────────────
function NoticeHtmlEditor({
  initialHtml,
  onSave,
  onCancel,
  isSaving,
  error,
}: {
  initialHtml: string;
  onSave: (html: string) => void;
  onCancel: () => void;
  isSaving: boolean;
  error?: string | null;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const setupEditing = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument || iframe?.contentWindow?.document;
    if (!doc?.body) return;

    const body = doc.body;
    body.contentEditable = "true";
    body.style.outline = "none";
    body.style.cursor = "text";

    // Lock first direct child — company letterhead / header
    const firstEl = body.firstElementChild as HTMLElement | null;
    if (firstEl) {
      firstEl.contentEditable = "false";
      firstEl.style.opacity = "0.65";
      firstEl.style.cursor = "default";
      firstEl.style.borderBottom = "2px dashed #93c5fd";
      firstEl.style.paddingBottom = "10px";
      firstEl.style.marginBottom = "6px";
      firstEl.title = "Header — locked";
    }

    // Lock last direct child — footer / closing
    const children = Array.from(body.children) as HTMLElement[];
    const lastEl = children[children.length - 1] ?? null;
    if (lastEl && lastEl !== firstEl) {
      lastEl.contentEditable = "false";
      lastEl.style.opacity = "0.65";
      lastEl.style.cursor = "default";
      lastEl.style.borderTop = "2px dashed #93c5fd";
      lastEl.style.paddingTop = "10px";
      lastEl.style.marginTop = "6px";
      lastEl.title = "Footer — locked";
    }
  }, []);

  const handleSave = useCallback(() => {
    const doc =
      iframeRef.current?.contentDocument ||
      iframeRef.current?.contentWindow?.document;
    if (!doc) { onSave(initialHtml); return; }

    // Strip all editor-injected styles before capturing so they don't appear in the PDF
    const body = doc.body;
    if (body) {
      body.removeAttribute("contenteditable");
      body.style.outline = "";
      body.style.cursor = "";

      const firstEl = body.firstElementChild as HTMLElement | null;
      if (firstEl) {
        firstEl.removeAttribute("contenteditable");
        firstEl.removeAttribute("title");
        firstEl.style.opacity = "";
        firstEl.style.cursor = "";
        firstEl.style.borderBottom = "";
        firstEl.style.paddingBottom = "";
        firstEl.style.marginBottom = "";
      }

      const children = Array.from(body.children) as HTMLElement[];
      const lastEl = children[children.length - 1] as HTMLElement | undefined;
      if (lastEl && lastEl !== firstEl) {
        lastEl.removeAttribute("contenteditable");
        lastEl.removeAttribute("title");
        lastEl.style.opacity = "";
        lastEl.style.cursor = "";
        lastEl.style.borderTop = "";
        lastEl.style.paddingTop = "";
        lastEl.style.marginTop = "";
      }
    }

    const html = `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
    onSave(html);
  }, [onSave, initialHtml]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Edit Notice</span>
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <span className="inline-block w-6 border-t-2 border-dashed border-blue-300" />
          Header &amp; footer are locked
        </span>
      </div>

      <div className="rounded-md border border-gray-200 overflow-hidden" style={{ height: 500 }}>
        <iframe
          ref={iframeRef}
          srcDoc={initialHtml}
          onLoad={setupEditing}
          className="w-full h-full border-0 bg-white"
          title="Notice editor"
        />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2 bg-blue-700 text-white text-sm rounded hover:bg-blue-800 disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 bg-white text-sm rounded hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function NoticeGenerator({
  evictionId,
  currentEviction,
  onNoticeVerified,
}: {
  evictionId: string;
  currentEviction: any;
  onNoticeVerified?: () => void;
}) {
  const dispatch = useAppDispatch();

  const lockedMethods = useMemo(() => buildLockedMethods(currentEviction), [currentEviction]);
  const [values, setValues] = useState<NoticeFormValues>(() => buildInitialValues(currentEviction));
  const [monthRows, setMonthRows] = useState<MonthRentRow[]>(() => buildInitialMonthRows(currentEviction));

  const [step, setStep] = useState<GeneratorStep>("form");
  const [noticeHtml, setNoticeHtml] = useState<string>("");
  const [noticeUrl, setNoticeUrl] = useState<string>("");
  const [editingHtml, setEditingHtml] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [proofOfServiceValid, setProofOfServiceValid] = useState<boolean | null>(null);
  const [proofFiles, setProofFiles] = useState<Record<string, File[]>>({});

  const needsMonths =
    values.default_type === "Non-payment of Rent" ||
    values.default_type === "Holdover Tenant";

  useEffect(() => {
    if (step !== "form") return;
    setValues(buildInitialValues(currentEviction));
    setMonthRows(buildInitialMonthRows(currentEviction));
  }, [currentEviction, step]);

  const setField = useCallback(<K extends keyof NoticeFormValues>(key: K, val: NoticeFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  }, []);

  const toggleDelivery = useCallback((method: string) => {
    if (lockedMethods.includes(method)) return;
    setValues((prev) => {
      const has = prev.delivery_method.includes(method);
      return {
        ...prev,
        delivery_method: has
          ? prev.delivery_method.filter((m) => m !== method)
          : [...prev.delivery_method, method],
      };
    });
  }, [lockedMethods]);

  const addMonthRow = useCallback(() => setMonthRows((p) => [...p, { month: "", rent: "" }]), []);
  const removeMonthRow = useCallback((idx: number) => setMonthRows((p) => p.filter((_, i) => i !== idx)), []);
  const updateMonthRow = useCallback((idx: number, key: keyof MonthRentRow, val: string) => {
    setMonthRows((p) => p.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  }, []);

  // ─── Generate ─────────────────────────────────────────────────────────────
  const handleGenerate = useCallback(async () => {
    if (!evictionId) { Toast.fire("Eviction ID missing."); return; }
    setGenerateError(null);
    setIsGenerating(true);

    const months_in_defected: Record<string, number> = {};
    if (needsMonths) {
      monthRows.forEach(({ month, rent }) => {
        if (month && rent) months_in_defected[month] = parseFloat(rent) || 0;
      });
    }

    const payload: any = {
      lease_date: values.lease_date,
      Late_fee: values.Late_fee,
      Attorney_fee: values.Attorney_fee,
      default_type: values.default_type,
      other_reason_for_eviction:
        values.default_type === "Other" ? values.other_reason_for_eviction : null,
      cure_notice_period: values.cure_notice_period ? Number(values.cure_notice_period) : undefined,
      delivery_method: values.delivery_method,
      county: values.county,
      Notice_Clause: values.Notice_Clause || undefined,
    };

    if (needsMonths && Object.keys(months_in_defected).length > 0) {
      payload.months_in_defected = months_in_defected;
    }

    const result = await dispatch(generateNoticeAsync({ evictionId, payload }));
    setIsGenerating(false);

    if (generateNoticeAsync.fulfilled.match(result)) {
      const { html, url } = extractNoticeFields(result.payload);
      setNoticeHtml(html);
      setNoticeUrl(url);
      setStep("preview");
    } else {
      setGenerateError((result as any)?.payload || "Failed to generate notice.");
    }
  }, [dispatch, evictionId, values, needsMonths, monthRows]);

  // ─── Update HTML (called by editor's Save) ────────────────────────────────
  const handleUpdateHtml = useCallback(async (htmlContent: string) => {
    if (!evictionId) return;
    setUpdateError(null);
    setIsUpdating(true);

    const result = await dispatch(updateLegalNoticeAsync({ evictionId, html_notice: htmlContent }));
    setIsUpdating(false);

    if (updateLegalNoticeAsync.fulfilled.match(result)) {
      const { html, url } = extractNoticeFields(result.payload);
      setNoticeHtml(html || htmlContent);
      setNoticeUrl(url || noticeUrl);
      setEditingHtml(false);
      Toast.fire("Notice updated successfully.");
    } else {
      setUpdateError((result as any)?.payload || "Failed to update notice.");
    }
  }, [dispatch, evictionId, noticeUrl]);

  // ─── Verify ────────────────────────────────────────────────────────────────
  const handleVerify = useCallback(async () => {
    if (!evictionId) return;
    setVerifyError(null);
    setIsVerifying(true);

    const result = await dispatch(verifyNoticeAsync(evictionId));
    setIsVerifying(false);

    if (verifyNoticeAsync.fulfilled.match(result)) {
      const valid = (result.payload as any)?.proof_of_service_valid ?? true;
      setProofOfServiceValid(valid);
      if (valid) {
        Toast.fire("Notice verified successfully.");
        onNoticeVerified?.();
      } else {
        setVerifyError("Proof of service could not be verified.");
      }
    } else {
      setVerifyError((result as any)?.payload || "Failed to verify notice.");
    }
  }, [dispatch, evictionId, onNoticeVerified]);

  const handleProofFile = useCallback((method: string, files: FileList | null) => {
    if (!files) return;
    setProofFiles((prev) => ({
      ...prev,
      [method]: [...(prev[method] ?? []), ...Array.from(files)],
    }));
  }, []);

  const removeProofFile = useCallback((method: string, idx: number) => {
    setProofFiles((prev) => ({
      ...prev,
      [method]: (prev[method] ?? []).filter((_, i) => i !== idx),
    }));
  }, []);

  // ─── STEP: FORM ─────────────────────────────────────────────────────────────
  if (step === "form") {
    return (
      <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-5">
        <h3 className="text-base font-semibold text-blue-900">Generate Notice to Vacate</h3>

        {/* Delivery Methods */}
        <div className="rounded-md border border-gray-200 bg-white p-4 space-y-3">
          <div className="text-sm font-medium text-gray-800">Select Delivery Methods</div>
          {lockedMethods.length > 0 && (
            <div className="text-xs text-blue-700 bg-blue-50 rounded px-2 py-1">
              Lease clause requires: {lockedMethods.join(", ")}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            {DELIVERY_OPTIONS.map((method) => {
              const locked = lockedMethods.includes(method);
              const checked = values.delivery_method.includes(method);
              return (
                <label key={method} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleDelivery(method)}
                    disabled={locked}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span>{method}</span>
                  {locked && (
                    <span className="px-1.5 py-0.5 text-xs bg-blue-800 text-white rounded font-medium">LEASE</span>
                  )}
                </label>
              );
            })}
          </div>
          <p className="text-xs text-gray-500">Selected methods will appear in the generated notice header.</p>
        </div>

        {/* Form Fields */}
        <div className="rounded-md border border-gray-200 bg-white p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Lease Date</label>
              <input type="date" value={values.lease_date} onChange={(e) => setField("lease_date", e.target.value)}
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">County</label>
              <input type="text" value={values.county} onChange={(e) => setField("county", e.target.value)}
                placeholder="e.g. Harris county"
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Late Fee ($)</label>
              <input type="text" value={values.Late_fee} onChange={(e) => setField("Late_fee", e.target.value)}
                placeholder="e.g. 50"
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Attorney Fee ($)</label>
              <input type="text" value={values.Attorney_fee} onChange={(e) => setField("Attorney_fee", e.target.value)}
                placeholder="e.g. 200"
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Default Type</label>
              <select value={values.default_type}
                onChange={(e) => {
                  const v = e.target.value;
                  setField("default_type", v);
                  if (v !== "Other") setField("other_reason_for_eviction", "");
                  if (v !== "Non-payment of Rent" && v !== "Holdover Tenant") setMonthRows([]);
                  else if (monthRows.length === 0) setMonthRows([{ month: "", rent: "" }]);
                }}
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select reason</option>
                {STANDARD_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Notice Days <span className="text-gray-400 font-normal">(cure_notice_period)</span>
              </label>
              <input type="number" value={values.cure_notice_period}
                onChange={(e) => setField("cure_notice_period", e.target.value)} placeholder="e.g. 10"
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {values.default_type === "Other" && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Other Reason for Eviction</label>
              <input type="text" value={values.other_reason_for_eviction}
                onChange={(e) => setField("other_reason_for_eviction", e.target.value)}
                placeholder="Describe the reason"
                className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          )}

          {/* Months & Rent — dynamic rows */}
          {needsMonths && (
            <div className="rounded-md border border-gray-200 p-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-800">Months &amp; Rent</p>
                <p className="text-xs text-blue-600 mt-0.5">Add each month and the rent amount in which the default occurred.</p>
              </div>

              {monthRows.map((row, idx) => (
                <div key={idx}>
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-3 items-end">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Month <span className="text-red-500">*</span></label>
                      <select value={row.month} onChange={(e) => updateMonthRow(idx, "month", e.target.value)}
                        className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Select month</option>
                        {MONTH_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Rent Amount <span className="text-red-500">*</span></label>
                      <input type="number" step="0.01" value={row.rent}
                        onChange={(e) => updateMonthRow(idx, "rent", e.target.value)} placeholder="e.g. 1300"
                        className="h-[38px] w-full rounded border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <button type="button" onClick={() => removeMonthRow(idx)}
                      className="h-[38px] flex items-center justify-center text-red-500 hover:text-red-700" title="Remove">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                  {idx === monthRows.length - 1 && (
                    <div className="mt-3 flex justify-center">
                      <button type="button" onClick={addMonthRow} className="text-sm text-blue-600 hover:text-blue-700">
                        + Add month
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {monthRows.length === 0 && (
                <button type="button" onClick={addMonthRow} className="text-sm text-blue-600 hover:text-blue-700">
                  + Add month
                </button>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Lease Notice Clause <span className="text-gray-400 font-normal">(AI Read)</span>
            </label>
            <textarea value={values.Notice_Clause} onChange={(e) => setField("Notice_Clause", e.target.value)}
              rows={2} placeholder="Relevant lease clause text..."
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
        </div>

        {generateError && <div className="text-sm text-red-600">{generateError}</div>}

        <div className="flex items-center gap-3 flex-wrap">
          <button type="button" onClick={handleGenerate}
            disabled={isGenerating || !values.delivery_method.length}
            className="px-5 py-2 bg-blue-900 text-white text-sm font-medium rounded-md hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed">
            {isGenerating ? "Generating…" : "Generate Notice to Vacate"}
          </button>
          <div className="flex-1 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
            ✓ Delivery methods + case data → one PDF
          </div>
        </div>
      </div>
    );
  }

  // ─── STEP: PREVIEW ──────────────────────────────────────────────────────────
  if (step === "preview") {
    return (
      <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 space-y-4">
        <div className="flex items-center gap-2 text-green-800 font-medium text-sm">
          ✓ Notice to Vacate generated successfully
        </div>

        {editingHtml ? (
          <NoticeHtmlEditor
            initialHtml={noticeHtml}
            onSave={handleUpdateHtml}
            onCancel={() => setEditingHtml(false)}
            isSaving={isUpdating}
            error={updateError}
          />
        ) : (
          <>
            {/* Rendered preview */}
            <div className="rounded-md border border-gray-200 bg-white overflow-hidden">
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 font-medium tracking-wide">
                NOTICE PREVIEW
              </div>
              <div
                className="p-4 text-sm max-h-96 overflow-y-auto"
                dangerouslySetInnerHTML={{
                  __html: noticeHtml || "<p style='color:#9ca3af'>No preview available.</p>",
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              {noticeUrl && (
                <a href={noticeUrl} target="_blank" rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-900 text-white text-sm rounded hover:bg-blue-800">
                  Download PDF
                </a>
              )}
              <button type="button" onClick={() => setEditingHtml(true)}
                className="px-4 py-2 border border-gray-300 bg-white text-sm rounded hover:bg-gray-50">
                Edit
              </button>
              <button type="button"
                onClick={() => { if (noticeHtml) navigator.clipboard?.writeText(noticeHtml); }}
                className="px-4 py-2 border border-gray-300 bg-white text-sm rounded hover:bg-gray-50">
                Copy Text
              </button>
              <button type="button" onClick={() => setStep("proof")}
                className="px-4 py-2 bg-green-700 text-white text-sm rounded hover:bg-green-800 ml-auto">
                Continue to Proof Upload →
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ─── STEP: PROOF UPLOAD ─────────────────────────────────────────────────────
  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4 space-y-5">
      <div>
        <h3 className="text-base font-semibold text-gray-800">Proof of Service</h3>
        <p className="text-xs text-gray-500 mt-0.5">Upload proof for each delivery method you selected.</p>
      </div>

      {values.delivery_method.map((method) => (
        <div key={method} className="rounded-md border border-gray-200 p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-800">{method}</span>
            {lockedMethods.includes(method) && (
              <span className="px-1.5 py-0.5 text-xs bg-blue-800 text-white rounded font-medium">LEASE</span>
            )}
            <span className="px-1.5 py-0.5 text-xs bg-red-600 text-white rounded">Proof required</span>
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-blue-200 rounded-md p-6 cursor-pointer hover:bg-blue-50 transition-colors">
            <span className="text-2xl text-blue-400 mb-1">↑</span>
            <span className="text-xs text-blue-600">{PROOF_HINTS[method] ?? "Upload proof file"}</span>
            <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.docx" className="hidden"
              onChange={(e) => handleProofFile(method, e.target.files)} />
          </label>

          {(proofFiles[method] ?? []).map((file, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs bg-gray-50 rounded px-2 py-1">
              <span className="truncate max-w-[260px] text-gray-700">{file.name}</span>
              <button type="button" onClick={() => removeProofFile(method, idx)}
                className="text-red-500 hover:text-red-700 ml-2 flex-shrink-0">✕</button>
            </div>
          ))}
        </div>
      ))}

      {verifyError && <div className="text-sm text-red-600">{verifyError}</div>}

      {proofOfServiceValid === true && (
        <div className="rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          ✓ Proof of service verified successfully.
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button type="button" onClick={() => setStep("preview")}
          className="px-4 py-2 border border-gray-300 text-sm rounded hover:bg-gray-50">
          ← Back
        </button>
        <button type="button" onClick={handleVerify}
          disabled={isVerifying || proofOfServiceValid === true}
          className="px-5 py-2 bg-blue-900 text-white text-sm font-medium rounded hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed">
          {isVerifying ? "Verifying…" : proofOfServiceValid ? "Verified ✓" : "Save & Verify →"}
        </button>
      </div>
    </div>
  );
}
