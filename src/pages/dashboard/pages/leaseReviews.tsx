/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts";
import LeasesTable from "@/components/leasesReview/leaseTable";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";
import { getallUserLeasesAsync } from "@/services/lease/asyncThunk";
import {  mapLeaseListToUI, type UILeaseBriefRow } from "@/utils/mappers/leases";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

export default function LeasesPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const gate = useFeatureGate(FEATURE_IDS.REVIEW_LEASE ?? FEATURE_IDS.DRAFT_LEASE, {
    title: "Lease Review is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const { leaseList, isLoading } = useAppSelector(selectLease);
  // console.log("api item", leaseList)

  const showLoader = isLoading || leaseList === null;

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    dispatch(getallUserLeasesAsync({ page, limit }));
  }, [dispatch, page, limit]);

  const leases: UILeaseBriefRow[] = useMemo(
  () => mapLeaseListToUI(leaseList?.leases ?? []),
  [leaseList?.leases]
);

const apiEnvelope = leaseList?.pagination;

const totalItems = typeof apiEnvelope?.total_items === "number" ? apiEnvelope.total_items : 0;
const limitFromApi = typeof apiEnvelope?.limit === "number" ? apiEnvelope.limit : limit;
const pagesFromApi = typeof apiEnvelope?.total_pages === "number" ? apiEnvelope.total_pages : undefined;

const total = totalItems;
const effectiveLimit = limitFromApi;

const totalPages = pagesFromApi ?? Math.max(1, Math.ceil(total / effectiveLimit));
  const handlePageChange = (newPage: number) => setPage(newPage);
  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const onUploadLease = useCallback(() => {
    if (!gate.requireAccess()) return;
    router.push("/dashboard/pages/leaseByDocument");
  }, [gate, router]);

  const onRowClick = useCallback(
    (id: string) => {
      router.push(`/dashboard/pages/lease/view/${id}`);
    },
    [gate, router]
  );

  return (
    <DashboardLayout>
      {isLoading && <LoadingOverlay visible />}

      <div className="p-4 bg-white shadow-sm border border-gray-200 rounded mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-blue-100">
                <span className="text-blue-600 font-semibold text-lg">D</span>
              </div>
              <div>
                <h1 className="text-base font-medium text-gray-900">Leases</h1>
                <p className="text-xs text-gray-500">Review and manage lease agreements from tenants.</p>

                {!gate.allowed ? (
                  <p className="mt-1 text-xs text-amber-700">
                    Lease review is a paid feature. Upgrade to access leases.
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onUploadLease}
            className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#2D8EEF] text-white text-sm font-medium shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Lease</span>
          </button>
        </div>
      </div>

      <LeasesTable
        leases={leases}
        isLoading={showLoader}
        page={page}
        limit={effectiveLimit}
        total={total}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
        onRowClick={onRowClick}
      />
    </DashboardLayout>
  );
}