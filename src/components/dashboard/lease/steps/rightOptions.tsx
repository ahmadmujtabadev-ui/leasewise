/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

// components/dashboard/lease/steps/rightsOptions.tsx
import React, { useEffect, useMemo, useState } from "react";
import { ErrorMessage, Field, FieldArray, useFormikContext } from "formik";
import { Briefcase, Info, Plus, Trash2 } from "lucide-react";

import { useAppDispatch } from "@/hooks/hooks";
import Toast from "@/components/Toast";

import { uploadExhibitsAsync } from "@/services/lease/asyncThunk";
import { ExhibitsRepeater } from "../utils/ehibit";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

// ---------- FormData Builder (same keys as Postman) ----------
type ExhibitItem = {
  title: string;
  notes: string;
  file: File | null;
  preview_url?: string; // server url, if any
  localPreviewUrl?: string; // UI only
};

type MiscItem = {
  id: string;
  label: string;
  value: string;
};

function uid() {
  // works in modern browsers
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function indexToLetters(idx: number): string {
  let n = idx;
  let s = "";
  while (true) {
    s = String.fromCharCode(65 + (n % 26)) + s;
    if (n < 26) break;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function buildExhibitsFormData(exhibits: ExhibitItem[]): FormData {
  const fd = new FormData();

  (exhibits ?? []).forEach((ex, idx) => {
    const letter = indexToLetters(idx);

    fd.append(`Exhibit-${letter}-title`, ex?.title ?? "");
    fd.append(`Exhibit-${letter}-notes`, ex?.notes ?? "");

    if (ex?.file) {
      fd.append(`Exhibit-${letter}-binary`, ex.file);
    }

    fd.append(`Exhibit-${letter}-preview_url`, ex?.preview_url ?? "");
  });

  return fd;
}

function normalizeMiscellaneous(input: any): MiscItem[] {
  if (Array.isArray(input)) {
    return input.map((x: any) => ({
      id: String(x?.id ?? uid()),
      label: String(x?.label ?? ""),
      value: String(x?.value ?? ""),
    }));
  }

  if (input && typeof input === "object") {
    const entries = Object.entries(input);
    if (entries.length) {
      return entries.map(([k, v]) => ({
        id: uid(),
        label: String(k ?? ""),
        value: String(v ?? ""),
      }));
    }
  }

  return [];
}
export const UseHoursExclusivesSection = () => {
  const dispatch = useAppDispatch();
  const { values, setFieldValue, setFieldTouched } = useFormikContext<any>();

  const [isUploadingExhibits, setIsUploadingExhibits] = useState(false);
  const [isExhibitsEnabled, setIsExhibitsEnabled] = useState<boolean>(
    Boolean(values?.exhibits_enabled)
  );

  const exhibits = useMemo(
    () => (values?.exhibits ?? []) as ExhibitItem[],
    [values?.exhibits]
  );

  const hasAnyFile = useMemo(() => exhibits.some((e) => !!e?.file), [exhibits]);

  useEffect(() => {
    setFieldValue("exhibits_enabled", isExhibitsEnabled, false);
    if (!isExhibitsEnabled) {
      setFieldValue("exhibit_data_id", "", false);
    }
  }, [isExhibitsEnabled, setFieldValue]);

  useEffect(() => {
    const normalized = normalizeMiscellaneous(values?.miscellaneous);

    const isValidArray =
      Array.isArray(values?.miscellaneous) &&
      values.miscellaneous.every(
        (x: any) => x && typeof x === "object" && "label" in x && "value" in x
      );

    if (!isValidArray) {
      setFieldValue("miscellaneous", normalized, false);
    }
  }, []);

  useEffect(() => {
    if (!values.cotenancy_applicable) {
      setFieldValue("cotenancy_opening", "");
      setFieldValue("cotenancy_ongoing", "");
      setFieldValue("cotenancy_remedies", "");
    }
  }, [values.cotenancy_applicable, setFieldValue]);

  useEffect(() => {
    if (!values.prohibited_custom) setFieldValue("prohibited_uses", "");
  }, [values.prohibited_custom, setFieldValue]);

  useEffect(() => {
    if (values.rofr_yes !== "Yes") {
      setFieldValue("rofr_whole_duration", "Yes"); 
      setFieldValue("rofr_scope", "");
    } else {
      if (values.rofr_whole_duration === "Yes") {
        setFieldValue("rofr_scope", "");
      }
      if (!values.rofr_whole_duration) {
        setFieldValue("rofr_whole_duration", "Yes");
      }
    }

    if (values.ltp_yes !== "Yes") setFieldValue("ltp_terms_window_days", "");
  }, [values.rofr_yes, values.rofr_whole_duration, values.ltp_yes, setFieldValue]);

  const handleToggleExhibits = (checked: boolean) => {
    setIsExhibitsEnabled(checked);

    if (checked) {
      Toast.fire({ icon: "success", title: "You enabled exhibits." });
      if (!Array.isArray(values?.exhibits) || values.exhibits.length === 0) {
        setFieldValue(
          "exhibits",
          [
            {
              title: "Exhibit A — ",
              notes: "",
              file: null,
              preview_url: "",
              localPreviewUrl: "",
            },
          ],
          false
        );
      }
    } else {
      Toast.fire({ icon: "info", title: "Exhibits disabled." });
    }
  };

  const submitExhibits = async () => {
    if (!isExhibitsEnabled) {
      Toast.fire({ icon: "info", title: "Please enable exhibits first." });
      return;
    }

    setFieldTouched("exhibits", true, true);

    if (!exhibits.length) {
      Toast.fire({ icon: "error", title: "Please add at least one exhibit." });
      return;
    }

    if (!hasAnyFile) {
      Toast.fire({ icon: "error", title: "Please attach at least one exhibit file." });
      return;
    }

    const fd = buildExhibitsFormData(exhibits);

    try {
      setIsUploadingExhibits(true);

      const res = await dispatch(uploadExhibitsAsync(fd)).unwrap();
      // console.log(res, "res of exhibits");

      const exhibitId =
        res?.data?.exhibit_data_id ||
        res?.exhibit_data_id ||
        res?.data?.id ||
        res?.id ||
        "";

      if (exhibitId) {
        setFieldValue("exhibit_data_id", exhibitId);
        Toast.fire({ icon: "success", title: "Exhibits uploaded and linked ✅" });
      } else {
        Toast.fire({ icon: "info", title: "Uploaded, but exhibit id not returned." });
      }
    } catch (err: any) {
      Toast.fire({ icon: "error", title: err?.message || "Failed to upload exhibits" });
    } finally {
      setIsUploadingExhibits(false);
    }
  };

  const exhibitsSubmitDisabled = !isExhibitsEnabled || isUploadingExhibits;

  return (
    <>
      <div className="space-y-6">
        <h3 className="text-lg font-semibold mb-4">Rights, Options & Conditions</h3>
        <p className="text-gray-600">
          Use rights, exclusives, co-tenancy, special rights, and lender items.
        </p>

        <div className="border border-gray-300 rounded-lg p-6 space-y-6">
          <h4 className="font-semibold flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-600" />
            Use, Hours & Exclusives
          </h4>

          <div>
            <label className="block text-sm font-medium mb-2">
              Permitted Use * <span className="text-xs text-gray-500">(plain language)</span>
            </label>
            <Field
              as="textarea"
              rows={3}
              name="permitted_use"
              placeholder="e.g., Gas station / Grocery / Medical office"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <ErrorMessage name="permitted_use" component="div" className="text-red-500 text-sm mt-1" />
            <p className="text-xs text-gray-500 mt-1">
              This will drive the correct lease template (e.g., Gas Station, Grazing Animal, Ground Lease,
              Shopping Center, Medical Office). Leave the mapping to the template engine/AI.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="prohibited_custom"
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">
                Provide custom prohibited uses (otherwise the standard list applies)
              </span>
            </label>

            {values.prohibited_custom && (
              <div>
                <label className="block text-sm font-medium mb-2">Prohibited Uses (custom)</label>
                <Field
                  as="textarea"
                  rows={3}
                  name="prohibited_uses"
                  placeholder="List any specific prohibited uses…"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Operating Hours (Retail)</label>
            <Field
              name="operating_hours"
              placeholder="e.g., Mon–Sun 10am–9pm (leave blank if not required)"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium">Exclusive Use Protection?</label>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <Field type="radio" name="exclusive_requested" value="No" />
                <span className="text-sm">No</span>
              </label>
              <label className="flex items-center gap-2">
                <Field type="radio" name="exclusive_requested" value="Yes" />
                <span className="text-sm">Yes</span>
              </label>
            </div>

            {values.exclusive_requested === "Yes" && (
              <div>
                <label className="block text-sm font-medium mb-2">Exclusive Description</label>
                <Field
                  as="textarea"
                  rows={2}
                  name="exclusive_description"
                  placeholder="e.g., Exclusive for primary sale of specialty coffee within the center (reasonable carve-outs allowed)…"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="cotenancy_applicable"
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Co-tenancy Applies (Retail)</span>
            </label>

            {values.cotenancy_applicable && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Opening Co-tenancy</label>
                  <Field
                    as="textarea"
                    rows={2}
                    name="cotenancy_opening"
                    placeholder="e.g., LL to maintain 70% GLA open incl. anchors"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Ongoing Co-tenancy</label>
                  <Field
                    as="textarea"
                    rows={2}
                    name="cotenancy_ongoing"
                    placeholder="e.g., 60% GLA open; replacement anchor rules"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Remedies</label>
                  <Field
                    as="textarea"
                    rows={2}
                    name="cotenancy_remedies"
                    placeholder="e.g., Rent abatement to % rent only; termination after 12 months"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border border-gray-300 rounded-lg p-6 space-y-6">
          <h4 className="font-semibold">Options & Special Rights</h4>

          {/* ROFR only */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Right of First Refusal (ROFR)?</label>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <Field
                  type="radio"
                  name="rofr_yes"
                  value="No"
                  onChange={() => {
                    setFieldValue("rofr_yes", "No");
                    setFieldValue("rofr_whole_duration", "Yes");
                    setFieldValue("rofr_scope", "");
                  }}
                />
                <span>No</span>
              </label>
              <label className="flex items-center gap-2">
                <Field
                  type="radio"
                  name="rofr_yes"
                  value="Yes"
                  onChange={() => {
                    setFieldValue("rofr_yes", "Yes");
                    if (!values.rofr_whole_duration) setFieldValue("rofr_whole_duration", "Yes");
                  }}
                />
                <span>Yes</span>
              </label>
            </div>

            {values.rofr_yes === "Yes" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Term window should be whole duration?
                  </label>

                  <div className="flex flex-wrap gap-6">
                    <label className="flex items-center gap-2">
                      <Field
                        type="radio"
                        name="rofr_whole_duration"
                        value="Yes"
                        onChange={() => {
                          setFieldValue("rofr_whole_duration", "Yes");
                          setFieldValue("rofr_scope", "");
                        }}
                      />
                      <span>Yes</span>
                    </label>

                    <label className="flex items-center gap-2">
                      <Field
                        type="radio"
                        name="rofr_whole_duration"
                        value="No"
                        onChange={() => {
                          setFieldValue("rofr_whole_duration", "No");
                        }}
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                {values.rofr_whole_duration === "No" && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Term window (Months)</label>
                    <Field
                      name="rofr_scope"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="e.g., 30"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <ErrorMessage name="rofr_scope" component="div" className="text-red-500 text-sm mt-1" />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium">Lease-to-Purchase?</label>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2">
                <Field type="radio" name="ltp_yes" value="No" />
                <span>No</span>
              </label>
              <label className="flex items-center gap-2">
                <Field type="radio" name="ltp_yes" value="Yes" />
                <span>Yes</span>
              </label>
            </div>

            {values.ltp_yes === "Yes" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Lease-to-Purchase Exercise Window (Months)
                  </label>
                  <Field
                    name="ltp_terms_window_days"
                    type="number"
                    placeholder="12"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/*         
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Field
                type="checkbox"
                name="includeRenewalOption"
                id="includeRenewalOption"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const checked = e.target.checked;
                  setFieldValue("includeRenewalOption", checked);
                  if (!checked) {
                    setFieldValue("renewalOptionsCount", "");
                    setFieldValue("renewalYears", "");
                    setFieldTouched("renewalOptionsCount", false, false);
                    setFieldTouched("renewalYears", false, false);
                  }
                }}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="includeRenewalOption" className="text-sm text-gray-800">
                Include renewal option(s)
              </label>
            </div>

            {values?.includeRenewalOption && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3 border p-1 border-gray-300 rounded-lg pl-10">
                  <Field
                    name="renewalOptionsCount"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    placeholder="__"
                    className="w-20 rounded-lg border-0 ring-1 ring-inset ring-gray-300 p-3 text-center"
                  />
                  <span className="text-gray-700">Options for</span>
                  <Field
                    name="renewalYears"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    placeholder="__"
                    className="w-20 rounded-lg border-0 ring-1 ring-inset ring-gray-300 p-3 text-center"
                  />
                  <span className="text-gray-700">Years</span>
                </div>

                <div className="flex gap-6">
                  <ErrorMessage name="renewalOptionsCount" component="div" className="text-sm text-red-500" />
                  <ErrorMessage name="renewalYears" component="div" className="text-sm text-red-500" />
                </div>
              </div>
            )}
          </div> */}
        </div>
        <div className="border border-gray-300 rounded-lg p-6 space-y-4">
          <h4 className="font-semibold">Eviction Cure Period</h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Eviction Cure Period (Days)</label>
              <Field
                name="cure_period_days"
                type="number"
                min="0"
                step="1"
                placeholder="10"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <ErrorMessage name="cure_period_days" component="div" className="text-red-500 text-sm mt-1" />
            </div>
          </div>
        </div>

        <div className="border border-gray-300 rounded-lg p-6 space-y-4">
          <FieldArray name="miscellaneous">
            {({ push, remove }) => {
              const items: MiscItem[] = Array.isArray(values?.miscellaneous)
                ? values.miscellaneous
                : normalizeMiscellaneous(values?.miscellaneous);

              const addItem = () => {
                push({ id: uid(), label: "", value: "" });
              };

              return (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold">Miscellaneous</h4>
                      <p className="text-sm text-gray-500 mt-1">
                        Add any extra label/value notes you want included in the lease.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addItem}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Plus className="h-4 w-4" />
                      Add item
                    </button>
                  </div>

                  {/* ✅ Empty state (no default items) */}
                  {!items.length ? (
                    <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
                      <p className="text-sm font-medium text-gray-800">No miscellaneous items yet</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Click <span className="font-semibold">Add item</span> to create one.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {items.map((it, idx) => (
                        <div key={it.id ?? idx} className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                          <div className="lg:col-span-4">
                            <label className="block text-sm font-medium mb-2">Label</label>
                            <Field
                              name={`miscellaneous[${idx}].label`}
                              placeholder={`e.g., Item ${idx + 1}`}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <ErrorMessage
                              name={`miscellaneous[${idx}].label`}
                              component="div"
                              className="text-red-500 text-sm mt-1"
                            />
                          </div>

                          <div className="lg:col-span-7">
                            <label className="block text-sm font-medium mb-2">Value</label>
                            <Field
                              name={`miscellaneous[${idx}].value`}
                              placeholder="e.g., Any extra notes..."
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <ErrorMessage
                              name={`miscellaneous[${idx}].value`}
                              component="div"
                              className="text-red-500 text-sm mt-1"
                            />
                          </div>

                          <div className="lg:col-span-1 flex lg:justify-end">
                            <button
                              type="button"
                              onClick={() => remove(idx)}
                              className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-3 text-gray-700 hover:bg-gray-50"
                              title="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              );
            }}
          </FieldArray>
        </div>

        {/* SNDA */}
        <div className="border border-gray-300 rounded-lg p-6 space-y-6">
          <h4 className="font-semibold">SNDA</h4>

          <label className="flex items-center gap-3">
            <Field
              type="checkbox"
              name="snda_required"
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm font-medium">Subordination Non Disturbance Agreement</span>
          </label>
        </div>

        <div className="space-y-3 border border-gray-300 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isExhibitsEnabled}
                onChange={(e) => handleToggleExhibits(e.target.checked)}
                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium">Enable Exhibits</span>
            </label>

            <Field type="hidden" name="exhibits_enabled" />
            <Field type="hidden" name="exhibit_data_id" />

            <div className="text-xs text-gray-500">{isExhibitsEnabled ? "Enabled" : "Disabled"}</div>
          </div>

          {!isExhibitsEnabled ? (
            <div className="mt-3 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
              Exhibits are disabled. Enable them to attach files.
            </div>
          ) : (
            <div className="mt-4">
              <ExhibitsRepeater />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (!isExhibitsEnabled) {
                  Toast.fire({ icon: "info", title: "Enable exhibits first." });
                  return;
                }
                submitExhibits();
              }}
              disabled={exhibitsSubmitDisabled}
              className={[
                "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white",
                exhibitsSubmitDisabled
                  ? "bg-blue-600/60 blur-[0.3px] cursor-not-allowed"
                  : "bg-blue-600",
              ].join(" ")}
            >
              {isUploadingExhibits ? "Uploading..." : "Submit Exhibits"}
            </button>
          </div>
        </div>

        {/* ✅ Overlay loader while uploading exhibits */}
        {isUploadingExhibits ? <LoadingOverlay visible /> : null}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Heads-up</h4>
              <p className="text-sm text-blue-700 mt-1">
                Many downstream defaults (cure days, late fees, signage specifics, etc.) will be auto-inserted by
                your clause engine based on posture (LL-favored vs Tenant-favored) and template selection, so
                they’re intentionally omitted here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
