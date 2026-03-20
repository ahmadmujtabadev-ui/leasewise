/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/router";
import DOMPurify from "dompurify";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  getEvictionByIdAsync,
  submitEvictionStep4Async,
  downloadPetitionAsync,
} from "@/services/evicton/asyncthunk";
import { filingMethodOptions } from "@/services/evicton/endpoints";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { clearReceipt } from "@/redux/slices/evictionSlice";

interface Step4PreFilingPetitionProps {
  onNext: () => void;
  onBack?: () => void;
}

interface Petition {
  petition_text?: string;
}

interface EvictionState {
  currentEviction: any | null;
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

// const escapeHtml = (s: string) =>
//   s
//     .replaceAll("&", "&amp;")
//     .replaceAll("<", "&lt;")
//     .replaceAll(">", "&gt;")
//     .replaceAll('"', "&quot;")
//     .replaceAll("'", "&#039;");

// const plainTextToSafeHtml = (text: string): string => {
//   return text
//     .split("\n")
//     .map((line) => `<p>${line ? escapeHtml(line) : "<br>"}</p>`)
//     .join("");
// };

const sanitizeHtmlForPreview = (raw: string): string => {
  return DOMPurify.sanitize(raw, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script"],
  });
};

const sanitizeCss = (css: string): string => {
  if (!css) return "";

  let safe = css.replace(/\/\*[\s\S]*?\*\//g, "");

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
  const [selectedFilingMethod, setSelectedFilingMethod] = useState("In-person Filing");
  const [editedPetitionHtml, setEditedPetitionHtml] = useState<string>("");
  const [hasPetition, setHasPetition] = useState(false);

  useEffect(() => {
    if (evictionId) dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch]);

  const petitionHtmlFromApi = useMemo(() => {
    return (
      currentEviction?.eviction_petition_html ||
      ""
    );
  }, [currentEviction]);

  useEffect(() => {
    if (petitionHtmlFromApi) {
      setHasPetition(true);
      setEditedPetitionHtml(petitionHtmlFromApi);
      return;
    }

    if (petition?.petition_text) {
      setHasPetition(true);
    }
  }, [petitionHtmlFromApi, petition]);

  const evictionDetails = useMemo(
    () => ({
      landlordName:
        currentEviction?.landlord_name,
      tenantName: currentEviction?.tenant_name,
      propertyAddress:
        currentEviction?.property_address,
      evictionReason: currentEviction?.property_address,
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

    dispatch(clearReceipt());

    if (submitEvictionStep4Async.fulfilled.match(result)) {
      await dispatch(getEvictionByIdAsync(evictionId));
      setHasPetition(true);
      onNext();
    }
  }, [selectedFilingMethod, evictionId, dispatch, onNext]);


  // const handleSavePetition = useCallback(async () => {
  //   if (!evictionId || !plainTextForEdit.trim()) return;

  //   // Convert plain text -> SAFE HTML (escaped)
  //   const htmlContent = plainTextToSafeHtml(plainTextForEdit);

  //   const result = await dispatch(
  //     updatePetitionTextAsync({
  //       eviction_id: evictionId,
  //       updated_petition_text: htmlContent,
  //     })
  //   );

  //   if (updatePetitionTextAsync.fulfilled.match(result)) {
  //     await dispatch(getEvictionByIdAsync(evictionId));
  //     setEditedPetitionHtml(htmlContent);
  //     setIsEditing(false);
  //   }
  // }, [evictionId, plainTextForEdit, dispatch]);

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

            <div className="space-y-3 border-gray-200">
              {filingMethodOptions.map((option) => {
                const isDisabled = option.disabled;

                return (
                  <label
                    key={option.value}
                    className={`flex items-center justify-between rounded-md border-gray-200 border p-3 transition ${isDisabled
                      ? "cursor-not-allowed opacity-70"
                      : "cursor-pointer hover:bg-gray-50"
                      }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="filing_method"
                        value={option.value}
                        checked={selectedFilingMethod === option.value}
                        onChange={(e) => setSelectedFilingMethod(e.target.value)}
                        disabled={isDisabled}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 disabled:cursor-not-allowed"
                      />

                      <span
                        className={`ml-2 text-sm ${isDisabled ? "text-gray-400 blur-[0.6px] select-none" : "text-gray-700"
                          }`}
                      >
                        {option.value}
                      </span>
                    </div>

                    {option.badge && (
                      <span className="ml-3 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-500">
                        {option.badge}
                      </span>
                    )}
                  </label>
                );
              })}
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
                <>
                  <button
                    onClick={handleDownloadPetition}
                    disabled={loading.downloadPetition || !hasPetition}
                    className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loading.downloadPetition ? <LoadingOverlay visible /> : "Download"}
                  </button>
                </>
              </div>
            </div>

            <>
              {editedPetitionHtml ? (
                <PetitionPreviewIframe
                  html={editedPetitionHtml}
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
          {loading.submitStep4 ? <LoadingOverlay visible /> : "Next"}
        </button>
      </div>
    </div>
  );
};