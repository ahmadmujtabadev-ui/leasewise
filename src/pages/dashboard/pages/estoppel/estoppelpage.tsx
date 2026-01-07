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
    <div className="p-6 space-y-4">
      <EstoppelsHeader />

      <EstoppelsFilters
        value={filters.value}
        onChange={filters.setValue}
        statusOptions={filters.statusOptions}
      />

      <EstoppelsTable
        rows={filters.filtered}
        loading={loading.getEstoppels}
        onDelete={(id) => dispatch(deleteEstoppelAsync(id))}
        onDownload={(id) => dispatch(downloadEstoppelAsync({ estoppel_id: id }))}
      />
    </div>
    </DashboardLayout>
  );
}
