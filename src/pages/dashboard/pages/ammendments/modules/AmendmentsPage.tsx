/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { DashboardLayout } from "@/components/layouts";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { useAmendmentsPage } from "@/hooks/useAmendmentsPage";
import { AmendmentsStats } from "../../../../../components/dashboard/amendments/components/AmendmentsStats";
import { AmendmentsToolbar } from "../../../../../components/dashboard/amendments/components/AmendmentsToolbar";
import { AmendmentsTable } from "../../../../../components/dashboard/amendments/components/AmendmentsTable";
import { CreateAmendmentModal } from "../../../../../components/modals/ammendmentModal.tsx/createAmendment";


export default function AmendmentsPage() {
  const page = useAmendmentsPage();

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Lease Amendments</h1>
            <p className="text-gray-600">
              Manage and track all lease amendments across your properties
            </p>
          </div>

          <AmendmentsStats
            total={page.stats.total}
            inProgress={page.stats.inProgress}
            executed={page.stats.executed}
          />

          <div className="bg-white rounded-lg border border-gray-200">
            <AmendmentsToolbar
              searchTerm={page.searchTerm}
              onSearchChange={page.setSearchTerm}
              onNewAmendment={() => page.setIsCreateModalOpen(true)}
            />

            <AmendmentsTable
              rows={page.filteredAmendments}
              onRowClick={page.onRowClick}
              onDelete={page.onDeleteClick}
            />
          </div>
        </div>

        <CreateAmendmentModal
          isOpen={page.isCreateModalOpen}
          onClose={() => page.setIsCreateModalOpen(false)}
          onSubmit={() => {}}
          onSuccess={page.onSuccessCreate}
        />

        <DeleteConfirmationModal
          isOpen={page.deleteModalOpen}
          onConfirm={page.onDeleteConfirm}
          onCancel={page.onDeleteCancel}
          itemType="amendment"
          isDeleting={page.deleteLoading}
        />
      </div>
    </DashboardLayout>
  );
}
