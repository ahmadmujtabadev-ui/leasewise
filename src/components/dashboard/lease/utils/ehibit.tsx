/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback } from "react";
import { Field, FieldArray, useFormikContext } from "formik";
import { ImageIcon, Plus, Trash2 } from "lucide-react";
import Image from "next/image";

function nextExhibitTitle(currentCount: number) {
  const n = currentCount;
  let s = "";
  let x = n;
  while (true) {
    s = String.fromCharCode(65 + (x % 26)) + s;
    if (x < 26) break;
    x = Math.floor(x / 26) - 1;
  }
  return `Exhibit ${s} — `;
}

function revokeIfBlobUrl(url?: string) {
  if (!url) return;
  if (url.startsWith("blob:")) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}

export function ExhibitsRepeater() {
  const { values, setFieldValue } = useFormikContext<any>();

  const handleFileChange = useCallback(
    (idx: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.currentTarget.files?.[0] || null;

      const prevLocal: string | undefined = values?.exhibits?.[idx]?.localPreviewUrl;
      revokeIfBlobUrl(prevLocal);

      setFieldValue(`exhibits.${idx}.file`, file);

      if (file) {
        const blobUrl = URL.createObjectURL(file);
        setFieldValue(`exhibits.${idx}.localPreviewUrl`, blobUrl);

        // ✅ server preview_url is NOT a user input; keep empty unless backend provides it
        setFieldValue(`exhibits.${idx}.preview_url`, "");
      } else {
        setFieldValue(`exhibits.${idx}.localPreviewUrl`, "");
      }

      e.currentTarget.value = "";
    },
    [setFieldValue, values?.exhibits]
  );

  return (
    <div className="border border-gray-300 rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold">Exhibits to Collect / Attach</h4>

        <FieldArray
          name="exhibits"
          render={(arrayHelpers) => (
            <button
              type="button"
              onClick={() =>
                arrayHelpers.push({
                  title: nextExhibitTitle(values.exhibits?.length || 0),
                  notes: "",
                  file: null,
                  preview_url: "",
                  localPreviewUrl: "",
                })
              }
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
            >
              <Plus className="w-4 h-4" /> Add Exhibit
            </button>
          )}
        />
      </div>

      <FieldArray
        name="exhibits"
        render={(arrayHelpers) => (
          <div className="space-y-6">
            {(values.exhibits || []).map((ex: any, idx: number) => (
              <div key={idx} className="rounded-lg border border-gray-200 p-4 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <label className="block text-sm font-medium">Title</label>
                    <Field
                      name={`exhibits.${idx}.title`}
                      placeholder="Exhibit A — Floor/Site Plan (Premises outline)"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      revokeIfBlobUrl(ex?.localPreviewUrl);
                      arrayHelpers.remove(idx);
                    }}
                    className="shrink-0 mt-6 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    aria-label="Remove exhibit"
                    title="Remove exhibit"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium mb-2">Notes (optional)</label>
                    <Field
                      as="textarea"
                      rows={3}
                      name={`exhibits.${idx}.notes`}
                      placeholder="Any details: version, date, constraints, cross-reference"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Attach Image / File</label>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer hover:bg-gray-50">
                        <ImageIcon className="w-4 h-4" />
                        <span>Choose file</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={handleFileChange(idx)}
                        />
                      </label>

                      {ex.file && (
                        <span className="text-xs text-gray-600 truncate max-w-[180px]">
                          {ex.file.name}
                        </span>
                      )}
                    </div>

                    {/* ✅ local-only image preview */}
                    {ex.localPreviewUrl && ex.file?.type?.startsWith("image/") && (
                      <div className="mt-3">
                        <Image
                          unoptimized
                          width={220}
                          height={140}
                          src={ex.localPreviewUrl}
                          alt="Exhibit preview"
                          className="w-full max-w-[220px] h-auto object-contain border rounded-md"
                        />
                      </div>
                    )}

                    {!!ex.preview_url && !ex.localPreviewUrl && (
                      <div className="mt-3 text-xs text-gray-600 break-all">
                        Server preview: {ex.preview_url}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      />
    </div>
  );
}
