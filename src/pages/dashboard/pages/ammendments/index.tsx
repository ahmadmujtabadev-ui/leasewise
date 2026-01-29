/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { FileText, TrendingUp, CheckCircle, Search } from "lucide-react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { AmendmentRow } from "@/services/ammendment/endpoint";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAmendmentsAsync, deleteAmendmentAsync } from "@/services/ammendment/asyncThunk";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { CreateAmendmentModal } from "../../../../components/modals/ammendmentModal.tsx/createAmendment";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

type AmendmentStatus = AmendmentRow["status"];
type AmendmentFormValues = Record<string, unknown>;

const statusColorMap: Partial<Record<AmendmentStatus, string>> = {
  Draft: "bg-gray-100 text-gray-800",
  "In Review": "bg-blue-100 text-blue-800",
  Signature: "bg-purple-100 text-purple-800",
  Executed: "bg-green-100 text-green-800",
};

const statusRouteMap: Partial<Record<AmendmentStatus, (id: string) => string>> = {
  Draft: (id) => `/dashboard/pages/ammendments/${id}`,
  "In Review": (id) => `/dashboard/pages/ammendments/${id}`,
  Signature: (id) => `/dashboard/pages/ammendments/review/${id}`,
  Executed: (id) => `/dashboard/pages/ammendments/execute/${id}`,
};

const getStatusColor = (status: AmendmentStatus) =>
  statusColorMap[status] ?? "bg-gray-100 text-gray-800";

const getRouteForStatus = (id: string, status: AmendmentStatus) =>
  statusRouteMap[status]?.(id) ?? `/dashboard/pages/ammendments/${id}`;

const LeaseAmendmentsApp: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const gate = useFeatureGate(FEATURE_IDS.ASSIGNMENT, {
    title: "Amendments is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedAmendmentId, setSelectedAmendmentId] = useState<string | null>(null);

  const { rows: amendmentsResponse, deleteLoading } = useAppSelector((state) => state.ammendment);
  const amendments = amendmentsResponse ?? [];

  useEffect(() => {
    dispatch(getAmendmentsAsync());
  }, [dispatch, router.isReady, gate.ready, gate.allowed]);

  const handleSubmit = (values: AmendmentFormValues) => {
    console.log("Amendment submitted:", values);
  };

  const handleRowClick = useCallback(
    (amendment: any) => {
      const route = getRouteForStatus(amendment._id, amendment.status);
      router.push(route);
    },
    [, router]
  );

  const handleDeleteClick = useCallback(
    (amendmentId: string) => {
      setSelectedAmendmentId(amendmentId);
      setDeleteModalOpen(true);
    },
    []
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (selectedAmendmentId) {
      await dispatch(deleteAmendmentAsync(selectedAmendmentId) as any);
      setDeleteModalOpen(false);
      setSelectedAmendmentId(null);
    }
  }, [ selectedAmendmentId, dispatch]);

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setSelectedAmendmentId(null);
  };

  const filteredAmendments = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return amendments;

    return amendments.filter((amendment: any) => {
      const idMatch = amendment?._id?.toString().toLowerCase().includes(term);
      const titleMatch = amendment?.title?.toString().toLowerCase().includes(term);
      const propertyMatch = amendment?.property?.toString().toLowerCase().includes(term);
      return idMatch || titleMatch || propertyMatch;
    });
  }, [amendments, searchTerm]);

  const totalAmendments = amendments.length;
  const executedCount = amendments.filter((a: any) => a.status === "Executed").length;
  const inProgressCount = amendments.filter(
    (a: any) => a.status === "In Review" || a.status === "Signature"
  ).length;

  const handleAmendmentSuccess = () => {
    if (!gate.requireAccess()) return;
    dispatch(getAmendmentsAsync());
  };

  const openCreateModal = () => {
    if (!gate.requireAccess()) return;
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Lease Amendments</h1>
            <p className="text-gray-600">Manage and track all lease amendments across your properties</p>

            {!gate.allowed ? (
              <p className="mt-2 text-xs text-amber-700">
                This module is a paid feature. Upgrade to access amendments.
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Total Amendments</span>
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold">{totalAmendments}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">In Progress</span>
                <TrendingUp className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold">{inProgressCount}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Executed</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{executedCount}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 mr-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search notices, matters, or recipients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <select className="border border-gray-300 rounded-lg px-4 py-2 mr-2">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Recent Amendments</h2>
                  <p className="text-sm text-gray-600">Track the status and progress of all lease amendments</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={openCreateModal}
                    className="px-4 py-2 bg-[#2D8EEF] text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    type="button"
                  >
                    <span className="text-lg">+</span>
                    New Amendment
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Amendment ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Effective Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAmendments.map((amendment: any) => (
                    <tr
                      key={amendment._id}
                      onClick={() => handleRowClick(amendment)}
                      className="hover:bg-gray-50 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm">{amendment._id}</td>
                      <td className="px-6 py-4 text-sm">{amendment.title}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            amendment.status
                          )}`}
                        >
                          {amendment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {amendment.amendment_details?.effective_date
                          ? new Date(amendment.amendment_details.effective_date).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <ActionsDropdown onDelete={() => handleDeleteClick(amendment._id)} showEdit={false} />
                      </td>
                    </tr>
                  ))}

                  {filteredAmendments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-6 text-center text-sm text-gray-500">
                        No amendments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <CreateAmendmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          onSuccess={handleAmendmentSuccess}
        />

        <DeleteConfirmationModal
          isOpen={deleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          itemType="amendment"
          isDeleting={deleteLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default LeaseAmendmentsApp;