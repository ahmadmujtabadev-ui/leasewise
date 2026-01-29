/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { ArrowLeft, Upload } from "lucide-react";
import { useRouter } from "next/navigation";

import { DashboardLayout } from "@/components/layouts";
import LeasesTable from "@/components/leasesReview/leaseTable";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";
import { getallUserLeasesAsync } from "@/services/lease/asyncThunk";

import { ApiLeaseItem, mapLeaseListToUI, type UILeaseBriefRow } from "@/utils/mappers/leases";

import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

function hasArrayField<K extends string>(obj: unknown, key: K): obj is Record<K, ApiLeaseItem[]> {
  return !!obj && typeof obj === "object" && Array.isArray((obj as any)[key]);
}

export default function LeasesPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // ✅ Gate for Lease Review page
  // NOTE: Replace FEATURE_IDS.REVIEW_LEASE with your exact feature id if different.
  const gate = useFeatureGate(FEATURE_IDS.REVIEW_LEASE ?? FEATURE_IDS.DRAFT_LEASE, {
    title: "Lease Review is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const { leaseList, isLoading } = useAppSelector(selectLease);
  const showLoader = isLoading || leaseList === null;

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // // ✅ Direct-route protection (Sub-Lease style)
  // useEffect(() => {
  //   if (!gate.ready) return;

  //   if (!gate.allowed) {
  //     gate.requireAccess();
  //     router.replace("/dashboard/pages/leaseReviews"); // change if you want a different safe page
  //   }
  // }, [gate.ready, gate.allowed, gate.requireAccess, router]);

  // ✅ Only fetch list if allowed (avoid calling API when locked)
  useEffect(() => {
    // if (!gate.ready) return;
    if (!gate.allowed) return;

    void dispatch(getallUserLeasesAsync({ page, limit }));
  }, [dispatch, page, limit, gate.ready, gate.allowed]);

  const apiItems: ApiLeaseItem[] = useMemo(() => {
    const src = leaseList as unknown;
    if (!src) return [];

    if (Array.isArray(src)) return src as ApiLeaseItem[];

    if (hasArrayField(src, "my_lease")) return src.my_lease;
    if (hasArrayField(src, "leases")) return src.leases;
    if (hasArrayField(src, "results")) return src.results;
    if (hasArrayField(src, "items")) return src.items;
    if (hasArrayField(src, "data")) return src.data;

    const inner = (src as any)?.data;
    if (inner && Array.isArray(inner.data)) return inner.data as ApiLeaseItem[];

    if (typeof src === "object" && (src as any)?._id) return [src as ApiLeaseItem];
    if (typeof src === "object" && (src as any)?.id) return [src as ApiLeaseItem];

    return [];
  }, [leaseList]);

  const leases: UILeaseBriefRow[] = useMemo(() => mapLeaseListToUI(apiItems), [apiItems]);

  const apiEnvelope = (leaseList as any)?.data;
  const totalFromApi = typeof apiEnvelope?.total === "number" ? apiEnvelope.total : undefined;
  const limitFromApi = typeof apiEnvelope?.limit === "number" ? apiEnvelope.limit : undefined;

  const total = totalFromApi ?? leases.length;
  const effectiveLimit = limitFromApi ?? limit;
  const totalPages = Math.max(1, Math.ceil(total / effectiveLimit));

  const handlePageChange = (newPage: number) => setPage(newPage);
  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const onUploadLease = useCallback(() => {
    if (!gate.requireAccess()) return;
    router.push("/dashboard/pages/leaseByDocument");
  }, [gate, router]);

  const onViewCategories = useCallback(() => {
    // if (!gate.requireAccess()) return;
    router.push("/dashboard/pages/lease/categories");
  }, [gate, router]);

  const onRowClick = useCallback(
    (id: string) => {
      // if (!gate.requireAccess()) return;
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
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
              type="button"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="text-sm">Back to Review</span>
            </button>

            <button
              onClick={onViewCategories}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
              type="button"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="text-sm">View lease categories</span>
            </button>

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