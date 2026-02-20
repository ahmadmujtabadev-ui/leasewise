"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { AppDispatch, RootState } from "@/redux/store";
import { RenewalReminder } from "@/services/reminder/endpoints";
import { getRenewalByIdAsync, getRenewalsAsync } from "@/services/reminder/asyncthunk";
import { setCurrentRenewal } from "@/redux/slices/reminderSlice";
import { StatusBadge } from "@/components/dashboard/lease/utils/StatusBage";
import { DashboardLayout } from "@/components/layouts";
// ─── Helpers ──────────────────────────────────────────────────────────────────

const getId = (r: RenewalReminder): string =>
  (r as Record<string, unknown>)?.id as string ??
  (r as Record<string, unknown>)?._id as string ?? "";

const formatDate = (iso?: string): string => {
  if (!iso) return "—";
  return iso.split("T")[0];
};

// ─── Component ────────────────────────────────────────────────────────────────

const RenewalList: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { renewals, loading, error } = useSelector((s: RootState) => s.renewal);

  useEffect(() => {
    dispatch(getRenewalsAsync());
  }, [dispatch]);

  const handleOpen = async (renewal: RenewalReminder) => {
    const id = getId(renewal);
    const result = await dispatch(getRenewalByIdAsync(id));
    if (getRenewalByIdAsync.fulfilled.match(result)) {
      const fetched = result.payload;
      dispatch(setCurrentRenewal(fetched));
      const status = fetched?.status ?? renewal.status;
      if (status === "Executed") {
        router.push(`/dashboard/renewal/${id}/executed`);
      } else {
        router.push(`/dashboard/renewal/${id}/start`);
      }
    }
  };

  const handleNewRenewal = () => router.push("/dashboard/pages/renewal/StartRenewal");
  const handleUploadLease = () => router.push("/dashboard/renewal/upload");

  return (
    <DashboardLayout>
    <div className="p-6">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-gray-800"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <h1 className="text-base font-semibold text-gray-900">Renewal</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleUploadLease}
              className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Upload Lease
            </button>
            <button
              onClick={handleNewRenewal}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span className="text-base leading-none font-light">+</span>
              New Renewal
            </button>
          </div>
        </div>

        {/* ── Table ───────────────────────────────────────────────────────── */}
        <div className="px-6 py-4">
          <p className="text-sm font-medium text-gray-900 mb-4">All Renewals</p>

          {error.getAll && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">
              {error.getAll}
            </div>
          )}

          {loading.getAll ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  {["Title", "Base lease", "Status", "Updated", "Actions"].map(
                    (col) => (
                      <th
                        key={col}
                        className={`pb-3 text-xs font-medium text-gray-500 ${
                          col === "Actions" ? "text-right" : "text-left"
                        }`}
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {renewals.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-16 text-center text-sm text-gray-400"
                    >
                      No renewals yet. Click{" "}
                      <span className="font-medium text-gray-600">
                        New Renewal
                      </span>{" "}
                      to get started.
                    </td>
                  </tr>
                ) : (
                  renewals.map((renewal) => (
                    <tr
                      key={getId(renewal)}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 pr-6 text-sm text-gray-800">
                        {renewal.Doc_title ?? "Untitled"}
                      </td>
                      <td className="py-4 pr-6 text-sm text-gray-600">
                        {renewal.lease_doc_id ?? "—"}
                      </td>
                      <td className="py-4 pr-6">
                        <StatusBadge status={renewal.status} />
                      </td>
                      <td className="py-4 pr-6 text-sm text-gray-600">
                        {formatDate(renewal.updated_at)}
                      </td>
                      <td className="py-4 text-right">
                        <button
                          onClick={() => handleOpen(renewal)}
                          disabled={loading.getById}
                          className="px-4 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                          {loading.getById ? "…" : "Open"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default RenewalList;