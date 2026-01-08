"use client";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useRouter } from "next/router";
import React, { useState } from "react";

interface EmailModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (email: string, message: string) => void;
    loading?: boolean;
    estoppelId: string;
}

export default function EmailModal({ isOpen, onClose, onSubmit, loading = false , estoppelId, }: EmailModalProps) {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const router = useRouter()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email.trim()) {
            onSubmit(email.trim(), message.trim());
            // R-eset form
            setEmail("");
            setMessage("");
        }
    };

    const handleClose = () => {
        setEmail("");
        setMessage("");
        onClose();
    };

    if (!isOpen) return null;

    return (
            <div
                className="fixed inset-0 z-40 flex items-center justify-center  bg-black/20 backdrop-blur-[1px]"
            >

            <div className="relative   bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 pb-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Submit to Tenant for review
                    </h2>
                    <button
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                        disabled={loading}
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 pt-2">
                    <div className="space-y-4">
                        {/* Email Input */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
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

                        {/* Message Input */}
                        <div>
                            <label
                                htmlFor="message"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Message (Optional)
                            </label>
                            <textarea
                                id="message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Add an optional message..."
                                rows={5}
                                disabled={loading}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-6">
                        <button
                            type="submit"
                            disabled={!email.trim() || loading}
                            className="w-full py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {loading ? <LoadingOverlay visible /> : "Submit"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
