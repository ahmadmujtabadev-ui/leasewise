import React, { useRef, useState } from "react";
import { MessageSquare, Paperclip, Send, X } from "lucide-react";

import Toast from "@/components/Toast";
import { useAppDispatch } from "@/hooks/hooks";
import { submitFeedbackAsync } from "@/services/evicton/asyncthunk";

const Spinner: React.FC = () => (
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
);

export function FeedbackSection() {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const workflow = "All";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feedbackTitle, setFeedbackTitle] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackFile, setFeedbackFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedbackFile(e.target.files?.[0] ?? null);
  };

  const handleRemoveFile = () => {
    setFeedbackFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setFeedbackTitle("");
    setFeedbackText("");
    setFeedbackFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Toast.fire("Please enter your name.");
      return;
    }

    if (!email.trim()) {
      Toast.fire("Please enter your email.");
      return;
    }

    if (!feedbackTitle.trim()) {
      Toast.fire("Please enter a feedback title.");
      return;
    }

    if (!feedbackText.trim()) {
      Toast.fire("Please enter feedback details.");
      return;
    }

    setLoading(true);

    try {
      await dispatch(
        submitFeedbackAsync({
          name: name.trim(),
          email: email.trim(),
          feedback_title: feedbackTitle.trim(),
          feedback_text: feedbackText.trim(),
          workflow,
          feedback_file: feedbackFile ?? undefined,
        })
      ).unwrap();

      setSubmitted(true);
      resetForm();
    } catch (err: unknown) {
      const message = typeof err === "string" ? err : "Failed to submit feedback";
      Toast.fire(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#EAF4FF] to-transparent" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[32px] border border-slate-200 bg-gradient-to-br from-white via-[#F7FBFF] to-[#EDF5FF] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:p-10">
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-white px-4 py-2 text-sm font-medium text-[#1D4ED8]">
                <MessageSquare className="h-4 w-4" />
                Share feedback
              </div>

              <h2 className="max-w-md text-3xl font-semibold tracking-[-0.03em] text-slate-900 sm:text-4xl">
                Tell us what would make this eviction workflow better
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                Report an issue, suggest an improvement, or share what felt confusing. Your feedback goes directly to our team.
              </p>
            </div>

            <div className="mt-8 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
                Fast issue reporting with optional screenshot upload
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
                Helpful for bugs, unclear steps, or missing guidance
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            {submitted ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-[24px] border border-emerald-200 bg-emerald-50 px-6 text-center">
                <div className="rounded-full bg-emerald-100 p-3 text-emerald-700">
                  <Send className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-900">Thanks for sharing</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                  Your feedback has been submitted successfully. We appreciate you helping us improve the experience.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-full border border-emerald-300 bg-white px-5 py-2.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
                >
                  Submit another response
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2d8eef] focus:ring-4 focus:ring-[#2d8eef]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2d8eef] focus:ring-4 focus:ring-[#2d8eef]/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Feedback title
                  </label>
                  <input
                    type="text"
                    value={feedbackTitle}
                    onChange={(e) => setFeedbackTitle(e.target.value)}
                    placeholder="Example: Upload button is not working on mobile"
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2d8eef] focus:ring-4 focus:ring-[#2d8eef]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Feedback details
                  </label>
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    rows={6}
                    placeholder="Tell us what happened, what you expected, or what would help."
                    className="w-full resize-none rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#2d8eef] focus:ring-4 focus:ring-[#2d8eef]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Attachment
                    <span className="ml-2 text-xs font-normal text-slate-400">optional</span>
                  </label>
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        {feedbackFile ? (
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <Paperclip className="h-4 w-4 shrink-0 text-[#2d8eef]" />
                            <span className="truncate">{feedbackFile.name}</span>
                            <span className="shrink-0 text-xs text-slate-400">
                              ({(feedbackFile.size / 1024).toFixed(0)} KB)
                            </span>
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500">
                            Attach a screenshot or document if it helps explain the issue.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
                          Choose file
                          <input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf,.doc,.docx"
                            onChange={handleFileChange}
                          />
                        </label>

                        {feedbackFile && (
                          <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="rounded-full border border-red-200 bg-white p-2 text-red-600 transition hover:bg-red-50"
                            aria-label="Remove attachment"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1C232B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2d3748] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Spinner />
                      Sending feedback...
                    </>
                  ) : (
                    <>
                      Submit feedback
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
