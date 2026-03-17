/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useMemo, useEffect } from "react";
import { useRouter } from "next/router";
import { FileText, ChevronRight, Layers } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectLease } from "@/redux/slices/leaseSlice";
import { getLeaseDetailsById } from "@/services/lease/asyncThunk";
import { ALL_CLAUSES_SECTION } from "@/hooks/useSectionClauses";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useLeaseClausesData } from "@/hooks/useLeaseClausesData";

export default function LeaseDetailPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentLease } = useAppSelector(selectLease);
  const { isLoading } = useAppSelector(selectLease)

  // console.log("currentLease", currentLease)
  // console.log("isLoading", isLoading)

  const clausesData = useLeaseClausesData(currentLease);

  const id = useMemo(() => {
    const raw = router.query.id;
    const s = Array.isArray(raw) ? raw[0] : raw || "";
    return s.trim().replace(/[{}]/g, "");
  }, [router.query.id]);

  useEffect(() => {
    if (!router.isReady || !id) return;
    if (currentLease?._id === id || currentLease?.id === id) return;
    dispatch(getLeaseDetailsById(id));
  }, [dispatch, router.isReady, id, currentLease?._id, currentLease?.id]);

  // const leaseInfo = useMemo(() => {
  //   if (!currentLease) return null;
  //   const basic = currentLease?.lease_data?.BASIC_INFORMATION;
  //   const prem = currentLease?.lease_data?.PREMISES_PROPERTY_DETAILS;
  //   const tpl = currentLease?.lease_data?.template_data;

  //   return {
  //     title: basic?.title || "Untitled Lease",
  //     leaseType: basic?.lease_type || "N/A",
  //     propertyAddress:
  //       `${prem?.property_address_line1 || ""}, ${prem?.property_city || ""}, ${prem?.property_state || ""} ${prem?.property_zip || ""}`.trim() ||
  //       "—",
  //     landlordName: tpl?.header?.landlord_name || basic?.landlord_legal_name || "N/A",
  //     tenantName: tpl?.header?.tenant_name || basic?.tenant_legal_name || "N/A",
  //   };
  // }, [currentLease]);

  const handleSectionClick = (categoryName: string) => {
    const encodedCategory = encodeURIComponent(categoryName);
    router.push(`/dashboard/pages/lease/${id}/section/${encodedCategory}`);
  };

  const handleViewAllClauses = () => {
    router.push(`/dashboard/pages/lease/${id}/section/${ALL_CLAUSES_SECTION}`);
  };

  const handleBack = () => router.push(`/dashboard/pages/lease/view${id}`);

  if (isLoading) {
    return (
      <LoadingOverlay visible />
    );
  } else if (!currentLease) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-md">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Lease Not Found</h2>
            <p className="text-gray-600 mb-6">
              The lease you are looking for does not exist or you do not have access to it.
            </p>
            <button
              onClick={handleBack}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back to Leases
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const categories = clausesData?.allCategories ?? [];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Leases</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Review and manage lease agreements from tenants
                </p>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <button
              onClick={handleViewAllClauses}
              className="w-full flex items-center justify-between px-6 py-4 bg-[#2D8EEF] text-white rounded-lg transition-all shadow-md hover:opacity-95"
            >
              <div className="flex items-center gap-3">
                <Layers className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-semibold">View All Clauses</div>
                  <div className="text-xs text-blue-100">
                    Review all {clausesData.totalClausesCount} clauses across {categories.length} categories
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-6 bg-white rounded-lg border border-gray-200 overflow-hidden">
            {categories.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="px-6 py-3 text-left">Clause Category</th>
                      <th className="px-6 py-3 text-left">Total Clauses</th>
                      <th className="px-6 py-3 text-right">Open</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {categories.map((categoryKey) => {
                      const count = clausesData.categories?.[categoryKey]?.length ?? 0;

                      return (
                        <tr
                          key={categoryKey}
                          onClick={() => handleSectionClick(categoryKey)}
                          className="cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-3 align-middle">
                            <div className="font-medium text-gray-900">{categoryKey}</div>
                            <div className="text-xs text-gray-500">Click to review clauses</div>
                          </td>

                          <td className="px-6 py-3 align-middle text-gray-700">{count}</td>

                          <td className="px-6 py-3 align-middle text-right">
                            <div className="inline-flex items-center text-xs font-medium text-blue-600">
                              View details
                              <ChevronRight className="w-4 h-4 ml-1" />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <LoadingOverlay visible />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}