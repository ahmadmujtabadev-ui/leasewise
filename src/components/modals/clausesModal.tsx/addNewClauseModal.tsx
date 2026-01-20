/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: { section: string; clause_key: string; text: string }) => Promise<void> | void;
  loading?: boolean;

  defaultSection?: string;
  existingSections?: string[];
};

export default function AddNewClauseModal({
  isOpen,
  onClose,
  onSubmit,
  loading = false,
  defaultSection = "",
  existingSections = [],
}: Props) {
  const [section, setSection] = useState(defaultSection);
  const [clauseKey, setClauseKey] = useState("");
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSection(defaultSection || "");
    setClauseKey("");
    setText("");
    setTouched(false);
  }, [isOpen, defaultSection]);

  const sectionTrim = section.trim();
  const clauseKeyTrim = clauseKey.trim();
  const textTrim = text.trim();

  const canSubmit = useMemo(() => {
    return Boolean(sectionTrim && clauseKeyTrim && textTrim) && !loading;
  }, [sectionTrim, clauseKeyTrim, textTrim, loading]);

  const close = () => {
    if (loading) return;
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;

    await onSubmit({
      section: sectionTrim,
      clause_key: clauseKeyTrim,
      text: textTrim,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="relative w-full max-w-xl rounded-2xl bg-white shadow-xl border border-gray-200">
        {loading ? <LoadingOverlay visible /> : null}

        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h2 className="text-[16px] font-semibold text-gray-900">Add New Clause</h2>
            <p className="text-[12px] text-gray-500">
              Add a clause to an existing section or type a new section name.
            </p>
          </div>

          <button
            type="button"
            onClick={close}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="px-5 py-4 space-y-4">
          {/* Section */}
          <div>
            <label className="block text-[13px] font-medium text-gray-800 mb-1">
              Section <span className="text-red-500">*</span>
            </label>

            {existingSections.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  className="h-11 w-full rounded-xl border border-gray-300 px-3 text-[14px] outline-none focus:ring-2 focus:ring-blue-200"
                  value={existingSections.includes(section) ? section : ""}
                  onChange={(e) => setSection(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select existing section</option>
                  {existingSections.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <input
                  className="h-11 w-full rounded-xl border border-gray-300 px-3 text-[14px] outline-none focus:ring-2 focus:ring-blue-200"
                  placeholder="Or type a new section..."
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  disabled={loading}
                />
              </div>
            ) : (
              <input
                className="h-11 w-full rounded-xl border border-gray-300 px-3 text-[14px] outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="e.g. Tenant agrees to"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                disabled={loading}
              />
            )}

            {touched && !sectionTrim ? (
              <p className="mt-1 text-[12px] text-red-600">Section is required</p>
            ) : null}
          </div>

          {/* Clause key */}
          <div>
            <label className="block text-[13px] font-medium text-gray-800 mb-1">
              Clause key <span className="text-red-500">*</span>
            </label>
            <input
              className="h-11 w-full rounded-xl border border-gray-300 px-3 text-[14px] outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. New clause by me 2"
              value={clauseKey}
              onChange={(e) => setClauseKey(e.target.value)}
              disabled={loading}
            />
            {touched && !clauseKeyTrim ? (
              <p className="mt-1 text-[12px] text-red-600">Clause key is required</p>
            ) : null}
          </div>

          {/* Text */}
          <div>
            <label className="block text-[13px] font-medium text-gray-800 mb-1">
              Clause text <span className="text-red-500">*</span>
            </label>
            <textarea
              className="min-h-[120px] w-full rounded-xl border border-gray-300 px-3 py-2 text-[14px] outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="e.g. New clause text here"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={loading}
            />
            {touched && !textTrim ? (
              <p className="mt-1 text-[12px] text-red-600">Clause text is required</p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={close}
              className="h-11 px-4 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
              disabled={!canSubmit}
            >
              Add Clause
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
