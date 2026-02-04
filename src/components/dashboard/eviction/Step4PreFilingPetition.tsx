/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/router";
import DOMPurify from "dompurify";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  submitEvictionStep4Async,
  updatePetitionTextAsync,
  downloadPetitionAsync,
} from "@/services/evicton/asyncthunk";
import { FilingMethod } from "@/services/evicton/endpoints";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { clearReceipt } from "@/redux/slices/evictionSlice";

interface Step4PreFilingPetitionProps {
  onNext: () => void;
  onBack?: () => void;
}

interface EvictionStep2Data {
  landlord_name?: string;
  tenant_name?: string;
  property_address?: string;
}

interface EvictionData {
  eviction_petition_html?: string;
  // ✅ optional: allow backend to send custom CSS for preview
  eviction_petition_css?: string;
}

interface CurrentEviction {
  step_2_data?: EvictionStep2Data;
  eviction_reason?: string;
  petition_url?: string;
  evictions?: EvictionData;
  eviction?: any;
  eviction_petition_html?: string;
  // ✅ optional: allow backend to send custom CSS for preview
  eviction_petition_css?: string;
}

interface Petition {
  petition_text?: string;
}

interface EvictionState {
  currentEviction: CurrentEviction | null;
  loading: {
    getEvictionById: boolean;
    submitStep4: boolean;
    updatePetitionText: boolean;
    downloadPetition: boolean;
  };
  error: {
    getEvictionById: string | null;
    submitStep4: string | null;
    updatePetitionText: string | null;
    downloadPetition: string | null;
  };
  petition: Petition | null;
}

const PLACEHOLDER_NAME = "[Name]";
const PLACEHOLDER_ADDRESS = "[Address]";
const PLACEHOLDER_REASON = "[Reason]";

/**
 * WHY iframe?
 * - petition HTML often includes <style> or body-level rules.
 * - Rendering via dangerouslySetInnerHTML can break the whole dashboard layout.
 * - sandboxed iframe isolates CSS + HTML.
 */

const escapeHtml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const plainTextToSafeHtml = (text: string): string => {
  return text
    .split("\n")
    .map((line) => `<p>${line ? escapeHtml(line) : "<br>"}</p>`)
    .join("");
};

const sanitizeHtmlForPreview = (raw: string): string => {
  return DOMPurify.sanitize(raw, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script"],
  });
};

// ✅ Optional: basic CSS sanitizer if backend CSS can be user-controlled.
// If only admin controls backend CSS, you can simplify this.
const sanitizeCss = (css: string): string => {
  if (!css) return "";

  // remove comments
  let safe = css.replace(/\/\*[\s\S]*?\*\//g, "");

  // block common layout hijack / remote loads
  const blocked = [
    /@import/gi,
    /url\(/gi,
    /position\s*:\s*fixed/gi,
    /position\s*:\s*sticky/gi,
    /z-index\s*:/gi,
    /behavior\s*:/gi,
    /expression\s*\(/gi,
  ];

  blocked.forEach((re) => (safe = safe.replace(re, "")));

  // hard cap
  if (safe.length > 30_000) safe = safe.slice(0, 30_000);

  return safe;
};

const BASE_CSS = `
  /* Safe defaults so it looks like a document */
  html, body { padding: 0; margin: 0; }
  body { padding: 24px; font-family: ui-serif, Georgia, "Times New Roman", Times, serif; color: #111827; }
  img, table { max-width: 100%; }
  table { width: 100%; border-collapse: collapse; }
  p { margin: 0 0 10px 0; }
`;

const buildIframeSrcDoc = (rawHtml: string, backendCss?: string): string => {
  const cleanHtml = sanitizeHtmlForPreview(rawHtml);
  const safeBackendCss = sanitizeCss(backendCss ?? "");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    ${BASE_CSS}
    ${safeBackendCss}
  </style>
</head>
<body>
  ${cleanHtml}
</body>
</html>`;
};

function PetitionPreviewIframe({
  html,
  css,
  height = 800,
}: {
  html: string;
  css?: string;
  height?: number;
}) {
  const srcDoc = useMemo(() => buildIframeSrcDoc(html, css), [html, css]);

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
      <iframe
        title="Petition Preview"
        sandbox=""
        srcDoc={srcDoc}
        className="w-full bg-white rounded-md"
        style={{ height }}
      />
    </div>
  );
}

export const Step4PreFilingPetition: React.FC<Step4PreFilingPetitionProps> = ({
  onNext,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { currentEviction, loading, error, petition } = useAppSelector(
    (state) => state.eviction as unknown as EvictionState
  );

  const evictionId = router.query.eviction_id as string;

  const [selectedFilingMethod, setSelectedFilingMethod] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);

  // ✅ HTML used for preview
  const [editedPetitionHtml, setEditedPetitionHtml] = useState<string>("");

  // ✅ optional: CSS used for preview (from backend)
  const [editedPetitionCss, setEditedPetitionCss] = useState<string>("");

  // Plain-text editor state
  const [plainTextForEdit, setPlainTextForEdit] = useState<string>("");

  const [hasPetition, setHasPetition] = useState(false);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  // ✅ pick petition html + css from multiple possible shapes
  const petitionHtmlFromApi = useMemo(() => {
    return (
      currentEviction?.evictions?.eviction_petition_html ||
      currentEviction?.eviction?.eviction_petition_html ||
      currentEviction?.eviction_petition_html ||
      ""
    );
  }, [currentEviction]);

  const petitionCssFromApi = useMemo(() => {
    return (
      currentEviction?.evictions?.eviction_petition_css ||
      currentEviction?.eviction?.eviction_petition_css ||
      currentEviction?.eviction_petition_css ||
      ""
    );
  }, [currentEviction]);

  useEffect(() => {
    // If backend returns HTML petition, use it
    if (petitionHtmlFromApi) {
      setHasPetition(true);
      setEditedPetitionHtml(petitionHtmlFromApi);
      setEditedPetitionCss(petitionCssFromApi || "");
      return;
    }

    // fallback: petition_text (if your api returns it)
    if (petition?.petition_text) {
      setHasPetition(true);
      setEditedPetitionHtml(petition.petition_text);
      setEditedPetitionCss(petitionCssFromApi || "");
    }
  }, [petitionHtmlFromApi, petitionCssFromApi, petition]);

  const evictionDetails = useMemo(
    () => ({
      landlordName:
        currentEviction?.step_2_data?.landlord_name || PLACEHOLDER_NAME,
      tenantName: currentEviction?.step_2_data?.tenant_name || PLACEHOLDER_NAME,
      propertyAddress:
        currentEviction?.step_2_data?.property_address || PLACEHOLDER_ADDRESS,
      evictionReason: currentEviction?.eviction_reason || PLACEHOLDER_REASON,
    }),
    [currentEviction]
  );

  const handleNextGeneratePetition = useCallback(async () => {
    if (!selectedFilingMethod || !evictionId) return;

    const result = await dispatch(
      submitEvictionStep4Async({
        eviction_id: evictionId,
        filling_method: selectedFilingMethod,
      })
    );

    // ✅ must dispatch slice action
    dispatch(clearReceipt());

    if (submitEvictionStep4Async.fulfilled.match(result)) {
      await dispatch(getEvictionByIdAsync(evictionId));
      setHasPetition(true);
      onNext();
    }
  }, [selectedFilingMethod, evictionId, dispatch, onNext]);

  // const handleStartEdit = useCallback(() => {
  //   setIsEditing(true);
  //   setPlainTextForEdit("");
  // }, []);

  const handleSavePetition = useCallback(async () => {
    if (!evictionId || !plainTextForEdit.trim()) return;

    // Convert plain text -> SAFE HTML (escaped)
    const htmlContent = plainTextToSafeHtml(plainTextForEdit);

    const result = await dispatch(
      updatePetitionTextAsync({
        eviction_id: evictionId,
        updated_petition_text: htmlContent,
      })
    );

    if (updatePetitionTextAsync.fulfilled.match(result)) {
      await dispatch(getEvictionByIdAsync(evictionId));
      setEditedPetitionHtml(htmlContent);
      // keep css same
      setIsEditing(false);
    }
  }, [evictionId, plainTextForEdit, dispatch]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setPlainTextForEdit("");
  }, []);

  const handleDownloadPetition = useCallback(async () => {
    if (!evictionId) return;

    const result = await dispatch(downloadPetitionAsync({ eviction_id: evictionId }));

    if (downloadPetitionAsync.fulfilled.match(result)) {
      const petitionUrl =
        (result.payload as any)?.petition_url || currentEviction?.petition_url;
      if (petitionUrl) window.open(petitionUrl, "_blank");
    }
  }, [evictionId, dispatch, currentEviction]);

  if (loading.getEvictionById) return <LoadingOverlay visible />;

  return (
    <div className="w-full mx-auto p-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Eviction Petition
        </h2>
        <p className="text-sm text-gray-600 mb-6">
          {hasPetition
            ? "Review and manage your petition"
            : "Generate petition by selecting filing method"}
        </p>

        <div className="space-y-8">
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Filing Methods
            </h3>

            <div className="space-y-3">
              {Object.values(FilingMethod).map((method) => (
                <label key={method} className="flex items-center">
                  <input
                    type="radio"
                    name="filing_method"
                    value={method}
                    checked={selectedFilingMethod === method}
                    onChange={(e) => setSelectedFilingMethod(e.target.value)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>

            {error.submitStep4 && (
              <div className="mt-4 text-sm text-red-600">{error.submitStep4}</div>
            )}
          </div>

          <div className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Eviction Petition Preview
              </h3>

              <div className="flex space-x-3">
                {!isEditing ? (
                  <>
                    {/* <button
                      onClick={handleStartEdit}
                      disabled={!hasPetition && !selectedFilingMethod}
                      className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      Edit
                    </button> */}

                    <button
                      onClick={handleDownloadPetition}
                      disabled={loading.downloadPetition || !hasPetition}
                      className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {loading.downloadPetition ? "Downloading..." : "Download"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePetition}
                      disabled={loading.updatePetitionText}
                      className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {loading.updatePetitionText ? "Saving..." : "Save"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {isEditing ? (
              <div>
                <textarea
                  value={plainTextForEdit}
                  onChange={(e) => setPlainTextForEdit(e.target.value)}
                  rows={20}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder="Edit your petition text here..."
                />
                {error.updatePetitionText && (
                  <div className="mt-2 text-sm text-red-600">
                    {error.updatePetitionText}
                  </div>
                )}
              </div>
            ) : (
              <>
                {editedPetitionHtml ? (
                  <PetitionPreviewIframe
                    html={editedPetitionHtml}
                    css={editedPetitionCss}
                    height={800}
                  />
                ) : (
                  <div className="bg-white border border-gray-300 rounded p-6 space-y-4">
                    <h4 className="text-lg font-bold text-gray-900">
                      PETITION FOR EVICTION
                    </h4>

                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-medium">Landlord:</span>{" "}
                        {evictionDetails.landlordName}
                      </p>
                      <p>
                        <span className="font-medium">Tenant:</span>{" "}
                        {evictionDetails.tenantName}
                      </p>
                      <p>
                        <span className="font-medium">Property:</span>{" "}
                        {evictionDetails.propertyAddress}
                      </p>
                      <p>
                        <span className="font-medium">Reason:</span>{" "}
                        {evictionDetails.evictionReason}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-200 text-sm text-gray-600">
                      <p>Generate petition to see preview</p>
                    </div>
                  </div>
                )}
              </>
            )}

            {error.downloadPetition && (
              <div className="mt-4 text-sm text-red-600">{error.downloadPetition}</div>
            )}
          </div>
        </div>

        {error.getEvictionById && (
          <div className="mt-6 text-sm text-red-600">{error.getEvictionById}</div>
        )}
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={handleNextGeneratePetition}
          disabled={!selectedFilingMethod || loading.submitStep4}
          className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading.submitStep4 ? "Generating..." : "Next"}
        </button>
      </div>
    </div>
  );
};

/**
 * INSTALL REQUIRED:
 *   npm i dompurify
 *   // If you get TS issues:
 *   npm i -D @types/dompurify
 *
 * BACKEND OPTIONAL:
 *   return eviction_petition_css in eviction object (or nested under evictions)
 */
