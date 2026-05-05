/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";

type Recipient = {
  email: string;
  message?: string;
};

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;

  onContinue: (r: Recipient) => Promise<any> | any;

  loading?: boolean;

  defaultEmail?: string;
  target?: "landlord" | "tenant";
  title?: string;
}

export default function EmailModal({
  isOpen,
  onClose,
  onContinue,
  loading ,
  defaultEmail = "",
  target = "tenant",
  title,
}: EmailModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState("");
  // console.log("loader",loading)

  const modalTitle = useMemo(() => {
    if (title) return title;
    return target === "landlord"
      ? "Submit to Landlord for review"
      : "Submit to Tenant for review";
  }, [title, target]);
  const submitLabel = target === "landlord" ? "Submit to Landlord" : "Submit to Tenant";

  useEffect(() => {
    if (!isOpen) return;
    setEmail(defaultEmail || "");
    setMessage("");
  }, [isOpen, defaultEmail]);

  const handleClose = () => {
    if (loading) return;
    setEmail(defaultEmail || "");
    setMessage("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedEmail) return;

    try {
      await onContinue({ email: trimmedEmail, message: trimmedMsg });

      setEmail(defaultEmail || "");
      setMessage("");
      onClose();
    } catch {
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-xl font-semibold text-gray-900">{modalTitle}</h2>

          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
            type="button"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-2">
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="xyz@gmail.com"
                required
                disabled={loading}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              disabled={!email.trim() || loading}
              className="w-full py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Sending..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
