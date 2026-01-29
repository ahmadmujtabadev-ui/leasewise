/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect } from "react";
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

// ✅ gating (same entitlement as assignments)
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const LegalNotice: React.FC = () => {
  const dispatch = useAppDispatch();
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
    list: legalNoticeItems = [],
    listLoading = false,
    selectedLoading = false,
    deleteLoading = false,
  } = legalNoticeState;

  const notices = (legalNoticeItems as any)?.results || legalNoticeItems || [];

  const handlers = useLegalNoticeHandlers(wizard, dispatch, lastCreatedId);

  useEffect(() => {
    dispatch(getLegalNoticesAsync());
  }, [dispatch]);

  useEffect(() => {
    if (wizard.wizardStep === "idle") {
      dispatch(getLegalNoticesAsync());
    }
  }, [wizard.wizardStep, dispatch]);

  const resetWizard = () => {
    wizard.reset();
    dispatch(clearSelectedNotice());
    dispatch(getLegalNoticesAsync());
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
    }
  };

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


// /* eslint-disable @typescript-eslint/no-explicit-any */

// import React, { useEffect } from "react";
// import { DashboardLayout } from "@/components/layouts";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

// import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
// import {
//   getLegalNoticesAsync,
//   deleteLegalNoticeAsync,
// } from "@/services/legalNotice/asyncThunk";
// import { clearSelectedNotice, selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
// import { LeaseItem } from "@/types/legal-notice";
// import { useWizardState } from "@/hooks/useWizardState";
// import { useDeleteModal } from "@/hooks/userDeleteModal";
// import { useLegalNoticeHandlers } from "@/hooks/useLegalNoticeHandler";
// import { NoticeTable } from "@/components/dashboard/legalNotice/components/NoticeTable";
// import { LegalNoticeModals } from "@/components/dashboard/legalNotice/components/LegalNoticeModals";
// import { LegalNoticeHeader } from "@/components/dashboard/legalNotice/components/LegalNoticeHeader";


// const LegalNotice: React.FC = () => {
//   const dispatch = useAppDispatch();
//   const wizard = useWizardState();
//   const deleteModal = useDeleteModal();

//   const legalNoticeState = useAppSelector(selectLegalNotice);
//   const { leaseList: leases = [] } = useAppSelector(
//     (s: any) => s.lease || { leaseList: [] }
//   );

//   const {
//     isCreating = false,
//     isSending = false,
//     lastCreatedId,
//     list: legalNoticeItems = [],
//     listLoading = false,
//     selectedLoading = false,
//     deleteLoading = false,
//   } = legalNoticeState;

//   const notices = (legalNoticeItems as any)?.results || legalNoticeItems || [];

//   const handlers = useLegalNoticeHandlers(wizard, dispatch, lastCreatedId);

//   useEffect(() => {
//     dispatch(getLegalNoticesAsync());
//   }, [dispatch]);

//   useEffect(() => {
//     if (wizard.wizardStep === "idle") {
//       dispatch(getLegalNoticesAsync());
//     }
//   }, [wizard.wizardStep, dispatch]);

//   const resetWizard = () => {
//     wizard.reset();
//     dispatch(clearSelectedNotice());
//     dispatch(getLegalNoticesAsync());
//   };

//   const handleOpenCreate = () => {
//     dispatch(clearSelectedNotice());
//     wizard.setLegalData(null);
//     wizard.setTrackingData(null);
//     wizard.setMailText("");
//     wizard.setCurrentNoticeId(undefined);
//     dispatch(getUserLeasesAsync());
//     wizard.setWizardStep("create");
//   };


//   const handleDeleteConfirm = async () => {
//     if (deleteModal.selectedNoticeId) {
//       await dispatch(deleteLegalNoticeAsync(deleteModal.selectedNoticeId));
//       deleteModal.closeDelete();
//     }
//   };

//   return (
//     <DashboardLayout>
//       <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
//         <div className="w-full mx-auto">
//           <LegalNoticeHeader onCreateClick={handleOpenCreate} />

//           <NoticeTable
//             notices={notices}
//             loading={listLoading}
//             onRowClick={handlers.handleRowClick}
//             onDelete={deleteModal.openDelete}
//           />

//           <LegalNoticeModals
//             wizard={wizard}
//             deleteModal={deleteModal}
//             leases={leases as LeaseItem[]}
//             isCreating={isCreating}
//             isSending={isSending}
//             selectedLoading={selectedLoading}
//             deleteLoading={deleteLoading}
//             onGenerateSubmit={handlers.handleGenerateSubmit}
//             onMailTypeSubmit={handlers.handleMailTypeSubmit}
//             onContinueToPreview={handlers.handleContinueToPreview}
//             onSendMail={handlers.sendMailForCurrentNotice}
//             onDeleteConfirm={handleDeleteConfirm}
//             onResetWizard={resetWizard}
//           />
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default LegalNotice;