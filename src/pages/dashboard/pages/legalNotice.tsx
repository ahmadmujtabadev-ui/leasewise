/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { getLegalNoticesAsync, deleteLegalNoticeAsync } from "@/services/legalNotice/asyncThunk";
import { clearSelectedNotice, selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
import { LeaseItem } from "@/types/legal-notice";
import { useWizardState } from "@/hooks/useWizardState";
import { useDeleteModal } from "@/hooks/userDeleteModal";
import { useLegalNoticeHandlers } from "@/hooks/useLegalNoticeHandler";
import { NoticeTable } from "@/components/dashboard/legalNotice/components/NoticeTable";
import { LegalNoticeModals } from "@/components/dashboard/legalNotice/components/LegalNoticeModals";
import { LegalNoticeHeader } from "@/components/dashboard/legalNotice/components/LegalNoticeHeader";

import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const toNum = (v: any, fallback: number) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const LegalNotice: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const wizard = useWizardState();
  const deleteModal = useDeleteModal();

  const gate = useFeatureGate(FEATURE_IDS.LEGAL_NOTICE, {
    title: "Legal notice is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const legalNoticeState = useAppSelector(selectLegalNotice);
  const { leaseList: leases = [] } = useAppSelector((s: any) => s.lease || { leaseList: [] });

  const {
    isCreating = false,
    isSending = false,
    lastCreatedId,
    list: legalNoticeItems,
    listLoading = false,
    selectedLoading = false,
    deleteLoading = false,
  } = legalNoticeState;

  const page = useMemo(() => toNum(router.query.page, 1), [router.query.page]);
  const limit = useMemo(() => toNum(router.query.limit, 10), [router.query.limit]);
  const notices: any = legalNoticeItems?.results ?? [];
  const total: any = Number(legalNoticeItems?.total ?? 0);
  const currentPage: any = Number(legalNoticeItems?.page ?? page);
  const currentLimit: any = Number(legalNoticeItems?.limit ?? limit);

  const totalPages = Math.max(1, Math.ceil((total || 0) / (currentLimit || 10)));

  const handlers = useLegalNoticeHandlers(wizard, dispatch, lastCreatedId);

  const fetchList = (p = page, l = limit) => {
    dispatch(getLegalNoticesAsync({ page: p, limit: l }));
  };

  useEffect(() => {
    if (!router.isReady) return;
    fetchList(page, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, page, limit]);

  useEffect(() => {
    if (wizard.wizardStep === "idle") {
      fetchList(page, limit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wizard.wizardStep]);

  const goToPage = (nextPage: number) => {
    const safe = Math.min(Math.max(1, nextPage), totalPages);
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, page: safe, limit: currentLimit },
      },
      undefined,
      { shallow: true }
    );
  };

  const resetWizard = () => {
    wizard.reset();
    dispatch(clearSelectedNotice());
    fetchList(page, limit);
  };

  const handleOpenCreate = () => {
    if (!gate.requireAccess()) return;

    dispatch(clearSelectedNotice());
    wizard.setLegalData(null);
    wizard.setTrackingData(null);
    wizard.setMailText("");
    wizard.setCurrentNoticeId(undefined);

    dispatch(getUserLeasesAsync());
    wizard.setWizardStep("create");
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.selectedNoticeId) {
      await dispatch(deleteLegalNoticeAsync(deleteModal.selectedNoticeId));
      deleteModal.closeDelete();

      // ✅ refresh current page after delete
      fetchList(page, limit);
    }
  };

  const showingFrom = total === 0 ? 0 : (currentPage - 1) * currentLimit + 1;
  const showingTo = total === 0 ? 0 : Math.min(currentPage * currentLimit, total);

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
        <div className="w-full mx-auto">
          <LegalNoticeHeader onCreateClick={handleOpenCreate} />

          <NoticeTable
            notices={notices}
            loading={listLoading}
            onRowClick={handlers.handleRowClick}
            onDelete={deleteModal.openDelete}
          />

          {/* ✅ Pagination Bar */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-gray-600">
              Showing {showingFrom}–{showingTo} of {total}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={listLoading || currentPage <= 1}
                className="px-3 py-1.5 rounded-md border bg-white text-sm disabled:opacity-50"
              >
                Prev
              </button>

              <div className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={listLoading || currentPage >= totalPages}
                className="px-3 py-1.5 rounded-md border bg-white text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          <LegalNoticeModals
            wizard={wizard}
            deleteModal={deleteModal}
            leases={leases as LeaseItem[]}
            isCreating={isCreating}
            isSending={isSending}
            selectedLoading={selectedLoading}
            deleteLoading={deleteLoading}
            onGenerateSubmit={handlers.handleGenerateSubmit}
            onMailTypeSubmit={handlers.handleMailTypeSubmit}
            onContinueToPreview={handlers.handleContinueToPreview}
            onSendMail={handlers.sendMailForCurrentNotice}
            onDeleteConfirm={handleDeleteConfirm}
            onResetWizard={resetWizard}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LegalNotice;
