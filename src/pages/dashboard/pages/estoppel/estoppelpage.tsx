import React, { useEffect } from "react";
import { getEstoppelsAsync, deleteEstoppelAsync, downloadEstoppelAsync } from "@/services/estoppel/asyncthunk";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import EstoppelsHeader from "@/components/dashboard/estoppels/components/EstoppelsHeader";
import EstoppelsFilters from "@/components/dashboard/estoppels/components/EstoppelsFilters";
import EstoppelsTable from "@/components/dashboard/estoppels/components/EstoppelsTable";
import { useEstoppelFilters } from "@/hooks/useEstoppelFilters";
import { DashboardLayout } from "@/components/layouts";

export default function EstoppelsPage() {
  const dispatch = useAppDispatch();
  const { estoppels, loading } = useAppSelector((s) => s.estoppel);
  const filters = useEstoppelFilters(estoppels);

  useEffect(() => {
    dispatch(getEstoppelsAsync());
  }, [dispatch]);

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
          <div className="overflow-hidden border border-slate-200 bg-white">
            <EstoppelsHeader />

            <div className="border-b border-slate-200/70 px-6 py-4">
              <EstoppelsFilters
                value={filters.value}
                onChange={filters.setValue}
                statusOptions={filters.statusOptions}
              />
            </div>

            <EstoppelsTable
              rows={filters.filtered}
              loading={loading.getEstoppels}
              onDelete={(id) => dispatch(deleteEstoppelAsync(id))}
              onDownload={(id) => dispatch(downloadEstoppelAsync({ estoppel_id: id }))}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
