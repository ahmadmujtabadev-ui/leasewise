/* eslint-disable @typescript-eslint/no-explicit-any */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

import React, { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import {
  createLegalNoticeAsync,
  sendLegalNoticeMailAsync,
  getLegalNoticesAsync,
  getLegalNoticeSingleAsync,
  deleteLegalNoticeAsync,
} from "@/services/legalNotice/asyncThunk";
import {
  GenerateNoticeFormValues,
  LeaseItem,
  MailType,
  WizardStep,
} from "@/types/legal-notice";
import { clearSelectedNotice, selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
import DeliveryTrackingModal from "@/components/modals/legalNoticeModal.tsx/DeliveryTrackingModal";
import PreviewModal from "@/components/modals/legalNoticeModal.tsx/PreviewModal";
import CertifiedMailModal from "@/components/modals/legalNoticeModal.tsx/CertifiedMailModal";
import GenerateNoticeModal from "@/components/modals/legalNoticeModal.tsx/GenerateNoticeModal";
import MailTypeSelectorModal from "@/components/modals/legalNoticeModal.tsx/MailSelectorModal";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import SendEmailModal from "@/components/modals/legalNoticeModal.tsx/SendEmailModal";
import ExecutedAssignmentModal from "@/components/modals/legalNoticeModal.tsx/ExecutedModal";
import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";

interface NoticeItem {
  legal: any;
  tracking: any;
}

interface StatusInfo {
  label: string;
  color: string;
  rawStatus: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const mapMailTypeFromApi = (raw?: string | null): MailType => {
  if (!raw) return "Other";
  const v = raw.toLowerCase();
  if (v.includes("certified")) return "Certified Mail";
  if (v.includes("return")) return "Return Receipt Request";
  if (v.includes("email")) return "Email";
  return "Other";
};

const extractLegalPayload = (payload: any) => {
  const api = payload ?? {};
  const data = api.data ?? api ?? {};

  const ld =
    data.Legal_notice ||
    data.legal_notice ||
    data.Legal_data ||
    data.legal_data ||
    null;

  const lad =
    data.Legal_additional_data ||
    data.legal_additional_data ||
    data.Legal_notice_additional ||
    data.legal_notice_additional ||
    data.additional_details ||
    null;

  const id =
    data.Legal_notice_id ||
    data.legal_notice_id ||
    data["legal_id "] ||
    data.legal_id ||
    data.legalNoticeId ||
    data._id ||
    api.legal_notice_id ||
    null;

  return { id, legalData: ld, trackingData: lad, full: data };
};

const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString();
};

const deriveStatus = (legal: any, tracking: any): StatusInfo => {
  if (legal?.status) {
    const status = legal.status.toLowerCase();

    if (status === "delivered") {
      return { label: "Delivered", color: "bg-green-100 text-green-700", rawStatus: "delivered" };
    }

    if (status === "open" || status === "opened") {
      return { label: "Mail Opened", color: "bg-green-100 text-green-700", rawStatus: "opened" };
    }

    if (status === "processed") {
      return { label: "Processed", color: "bg-blue-100 text-blue-700", rawStatus: "processed" };
    }

    if (status === "not sent") {
      return { label: "Not Sent", color: "bg-gray-100 text-gray-700", rawStatus: "not_sent" };
    }
  }

  if (tracking?.deliver) {
    return { label: "Delivered", color: "bg-green-100 text-green-700", rawStatus: "delivered" };
  }

  if (tracking?.process) {
    return { label: "In Transit", color: "bg-yellow-100 text-yellow-700", rawStatus: "in_transit" };
  }

  if (legal?.mail_type) {
    return { label: "Sent", color: "bg-blue-100 text-blue-700", rawStatus: "sent" };
  }

  return { label: "Draft", color: "bg-gray-100 text-gray-700", rawStatus: "draft" };
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

const TableHeader: React.FC = () => (
  <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 rounded-t-lg text-xs font-medium text-gray-600 uppercase tracking-wider">
    <div className="col-span-3">Notice / Premises</div>
    <div className="col-span-2">Issue</div>
    <div className="col-span-2">Tenant</div>
    <div className="col-span-2">Mail Type</div>
    <div className="col-span-1">Status</div>
    <div className="col-span-2">Created / Actions</div>
  </div>
);

interface NoticeRowProps {
  item: NoticeItem;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}

const NoticeRow: React.FC<NoticeRowProps> = ({ item, onRowClick, onDelete }) => {
  const legal = item.legal || {};
  const tracking = item.tracking || null;

  const title = legal.issue || "Legal Notice";
  const subtitle = legal.premises_address || "";
  const tenant = legal.name_tenant || legal.tenant_email || "—";
  const mail = legal.mail_type || "—";
  const statusInfo = deriveStatus(legal, tracking);
  const created = formatDate(legal.created_at);
  const noticeId = legal._id || legal.id;

  return (
    <div
      onClick={() => onRowClick(item)}
      className="hover:bg-gray-50 cursor-pointer transition-colors"
    >
      {/* Desktop View */}
      <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-4 items-center">
        <div className="col-span-3">
          <div className="font-medium text-gray-900 text-sm">{title}</div>
          {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-700">{legal.issue || "—"}</span>
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-900">{tenant}</span>
        </div>

        <div className="col-span-2">
          <span className="text-sm text-gray-900">{mail}</span>
        </div>

        <div className="col-span-1">
          <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="col-span-2 flex items-center justify-between">
          <span className="text-sm text-gray-700">{created}</span>
          <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
        </div>
      </div>

      {/* Mobile View */}
      <div className="lg:hidden p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900 text-sm truncate">{title}</div>
            {subtitle && <div className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</div>}
          </div>
          <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ml-2 whitespace-nowrap ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Issue</div>
            <div className="text-gray-900">{legal.issue || "—"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Tenant</div>
            <div className="text-gray-900 truncate">{tenant}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Mail Type</div>
            <div className="text-gray-900">{mail}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-0.5">Created</div>
            <div className="text-gray-900">{created}</div>
          </div>
        </div>
        <div className="flex justify-end">
          <ActionsDropdown onDelete={() => onDelete(noticeId)} showEdit={false} />
        </div>
      </div>
    </div>
  );
};

interface NoticeListProps {
  items: NoticeItem[];
  loading: boolean;
  onRowClick: (item: NoticeItem) => void;
  onDelete: (noticeId: string) => void;
}

const NoticeList: React.FC<NoticeListProps> = ({ items, loading, onRowClick, onDelete }) => {
  if (loading) {
    return <LoadingOverlay visible />;
  }

  if (!items || items.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-sm text-gray-500">
        No legal notices found.
      </div>
    );
  }

  return (
    <>
      {items.map((item: NoticeItem, index: number) => {
        const noticeId = item.legal?._id || item.legal?.id || index;
        return (
          <NoticeRow
            key={noticeId}
            item={item}
            onRowClick={onRowClick}
            onDelete={onDelete}
          />
        );
      })}
    </>
  );
};

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

const useWizardState = () => {
  const [wizardStep, setWizardStep] = useState<WizardStep>("idle");
  const [currentNoticeId, setCurrentNoticeId] = useState<string | undefined>();
  const [selectedEmail, setSelectedEmail] = useState<string>("");
  const [legalData, setLegalData] = useState<any | null>(null);
  const [trackingData, setTrackingData] = useState<any | null>(null);
  const [mailText, setMailText] = useState<string>("");
  const [mailType, setMailType] = useState<MailType>("Other");

  const reset = () => {
    setWizardStep("idle");
    setCurrentNoticeId(undefined);
    setMailText("");
    setMailType("Other");
    setLegalData(null);
    setTrackingData(null);
    setSelectedEmail("");
  };

  return {
    wizardStep,
    setWizardStep,
    currentNoticeId,
    setCurrentNoticeId,
    selectedEmail,
    setSelectedEmail,
    legalData,
    setLegalData,
    trackingData,
    setTrackingData,
    mailText,
    setMailText,
    mailType,
    setMailType,
    reset,
  };
};

const useDeleteModal = () => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);

  const openDelete = (noticeId: string) => {
    setSelectedNoticeId(noticeId);
    setDeleteModalOpen(true);
  };

  const closeDelete = () => {
    setDeleteModalOpen(false);
    setSelectedNoticeId(null);
  };

  return {
    deleteModalOpen,
    selectedNoticeId,
    openDelete,
    closeDelete,
  };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const LegalNotice: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"sent" | "draft">("sent");
  const dispatch = useAppDispatch();
  const wizard = useWizardState();
  const deleteModal = useDeleteModal();
  const legalNoticeState = useAppSelector(selectLegalNotice);
  const {
    isCreating = false,
    isSending = false,
    lastCreatedId,
    list: legalNoticeItems = [],
    listLoading = false,
    selectedLoading = false,
    deleteLoading = false,
  } = legalNoticeState;

  const { leaseList: leases = [] } = useAppSelector(
    (s: any) => s.lease || { leaseList: [] }
  );

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    dispatch(getLegalNoticesAsync());
  }, [dispatch]);

  useEffect(() => {
    if (wizard.wizardStep === "idle") {
      dispatch(getLegalNoticesAsync());
    }
  }, [wizard.wizardStep, dispatch]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const resetWizard = () => {
    wizard.reset();
    dispatch(clearSelectedNotice());
    dispatch(getLegalNoticesAsync());
  };

  const handleGenerateSubmit = async (values: GenerateNoticeFormValues) => {
    const body = {
      issue: values.issue,
      base_lease_id: values.baseLeaseId,
      lease_file: values.leaseFile || undefined,
      tenant_email: values.tenantEmail,
      landlord_email: values.landlordEmail,
    };

    const res = await dispatch(createLegalNoticeAsync(body as any));

    if (createLegalNoticeAsync.fulfilled.match(res)) {
      const { id, legalData: ld, trackingData: lad, full } = extractLegalPayload(res.payload);

      if (id) wizard.setCurrentNoticeId(id);
      if (ld) wizard.setLegalData(ld);
      if (lad) wizard.setTrackingData(lad);

      const text = ld?.mail_text || ld?.mailText || "";
      wizard.setMailText(text);

      const rawMailType =
        ld?.mail_type ||
        ld?.mailType ||
        full?.mail_type ||
        full?.mailType ||
        (res.payload as any)?.data?.mail_type;

      const detectedMailType = mapMailTypeFromApi(rawMailType);
      wizard.setMailType(detectedMailType);

      dispatch(getLegalNoticesAsync());
      wizard.setWizardStep("mailTypeSelector");
    }
  };

  const handleMailTypeSubmit = (selectedType: MailType) => {
    wizard.setMailType(selectedType);

    if (selectedType === "Email") {
      wizard.setWizardStep("email");
    } else if (selectedType === "Certified Mail") {
      wizard.setWizardStep("certified");
    } else {
      wizard.setWizardStep("preview");
    }
  };

  const handleContinueToPreview = (email: string) => {
    wizard.setSelectedEmail(email);
    wizard.setWizardStep("preview");
  };

  const sendMailForCurrentNotice = async (updatedMailText: string) => {
    const id = wizard.currentNoticeId || lastCreatedId;
    if (!id) return;

    const res = await dispatch(
      sendLegalNoticeMailAsync({
        legal_notice_id: id,
        email: wizard.selectedEmail,
        mail_text: updatedMailText,
        mail_type: wizard.mailType,
      } as any)
    );

    if (sendLegalNoticeMailAsync.fulfilled.match(res)) {
      const { legalData: ld, trackingData: lad } = extractLegalPayload(res.payload);
      if (ld) wizard.setLegalData(ld);
      if (lad) wizard.setTrackingData(lad);

      wizard.setWizardStep("tracking");
      dispatch(getLegalNoticesAsync());
    }
  };

  const handleOpenCreate = () => {
    dispatch(clearSelectedNotice());
    wizard.setLegalData(null);
    wizard.setTrackingData(null);
    wizard.setMailText("");
    wizard.setCurrentNoticeId(undefined);
    dispatch(getUserLeasesAsync());
    wizard.setWizardStep("create");
  };

  const handleRowClick = async (item: NoticeItem) => {
    const legal = item.legal || {};
    const tracking = item.tracking || null;
    const noticeId = legal._id || legal.id;

    if (!noticeId) return;

    const res = await dispatch(getLegalNoticeSingleAsync({ legal_notice_id: noticeId }));

    if (getLegalNoticeSingleAsync.fulfilled.match(res)) {
      const { legalData: ld, trackingData: lad } = extractLegalPayload(res.payload);

      const trackingInfo = Array.isArray(lad) && lad.length > 0 ? lad[0] : lad;

      if (ld) wizard.setLegalData(ld);
      if (trackingInfo) wizard.setTrackingData(trackingInfo);

      const text = ld?.mail_text || ld?.mailText || "";
      wizard.setMailText(text);

      const rawMailType = ld?.mail_type || ld?.mailType;
      const detectedMailType = mapMailTypeFromApi(rawMailType);
      wizard.setMailType(detectedMailType);
    }

    wizard.setCurrentNoticeId(noticeId);

    const statusInfo = deriveStatus(legal, tracking);

    if (statusInfo.rawStatus === "opened") {
      wizard.setWizardStep("executed");
    } else if (statusInfo.rawStatus === "delivered" || statusInfo.rawStatus === "processed") {
      wizard.setWizardStep("tracking");
    } else if (statusInfo.rawStatus === "not_sent") {
      wizard.setWizardStep("email");
    } else {
      wizard.setWizardStep("tracking");
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.selectedNoticeId) {
      await dispatch(deleteLegalNoticeAsync(deleteModal.selectedNoticeId));
      deleteModal.closeDelete();
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  const notices = (legalNoticeItems as any)?.results || legalNoticeItems || [];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
        <div className="w-full mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
                  Legal Notices
                </h1>
                <p className="text-xs sm:text-sm text-gray-500">
                  Generate and manage legal notices for your tenants with AI assistance and delivery tracking
                </p>
              </div>
              <button
                onClick={handleOpenCreate}
                className="px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Generate New Notice</span>
                <span className="sm:hidden">New Notice</span>
              </button>
            </div>
          </div>

          {/* Notices Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setActiveTab("sent")}
                  className={`px-4 sm:px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "sent"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  Sent Notices
                </button>
              </div>
            </div>

            <div className="p-3 sm:p-6">
              <p className="text-xs sm:text-sm text-gray-600 mb-4">
                Track and manage legal notices sent to tenants
              </p>

              <TableHeader />

              <div className="divide-y divide-gray-200">
                <NoticeList
                  items={notices}
                  loading={listLoading}
                  onRowClick={handleRowClick}
                  onDelete={deleteModal.openDelete}
                />
              </div>
            </div>
          </div>

          {/* Modals */}
          <GenerateNoticeModal
            isOpen={wizard.wizardStep === "create"}
            onClose={resetWizard}
            onSubmit={handleGenerateSubmit}
            isSubmitting={isCreating}
            leases={leases as LeaseItem[]}
          />

          <MailTypeSelectorModal
            isOpen={wizard.wizardStep === "mailTypeSelector"}
            onClose={resetWizard}
            onSubmit={handleMailTypeSubmit}
            initialMailType={wizard.mailType}
          />

          <SendEmailModal
            isOpen={wizard.wizardStep === "email"}
            onClose={resetWizard}
            onContinue={handleContinueToPreview}
            mailData={wizard.legalData}
          />

          <CertifiedMailModal
            isOpen={wizard.wizardStep === "certified"}
            onClose={resetWizard}
            onContinue={handleContinueToPreview}
            mailData={wizard.legalData}
          />

          <PreviewModal
            isOpen={wizard.wizardStep === "preview"}
            onClose={resetWizard}
            onSend={sendMailForCurrentNotice}
            isSending={isSending}
            mailText={wizard.mailText}
            mailType={wizard.mailType}
          />

          <DeliveryTrackingModal
            isOpen={wizard.wizardStep === "tracking"}
            onClose={resetWizard}
            trackingData={wizard.trackingData}
            legalData={wizard.legalData}
            isLoading={selectedLoading}
          />

          <ExecutedAssignmentModal
            isOpen={wizard.wizardStep === "executed"}
            onClose={resetWizard}
            legalData={wizard.legalData}
            trackingData={wizard.trackingData}
          />

          <DeleteConfirmationModal
            isOpen={deleteModal.deleteModalOpen}
            onConfirm={handleDeleteConfirm}
            onCancel={deleteModal.closeDelete}
            itemType="legal notice"
            isDeleting={deleteLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LegalNotice;


// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useState, useEffect } from "react";
// import { Plus } from "lucide-react";
// import { DashboardLayout } from "@/components/layouts";
// import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
// import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
// import {
//   createLegalNoticeAsync,
//   sendLegalNoticeMailAsync,
//   getLegalNoticesAsync,
//   getLegalNoticeSingleAsync,
//   deleteLegalNoticeAsync,
// } from "@/services/legalNotice/asyncThunk";
// import {
//   GenerateNoticeFormValues,
//   LeaseItem,
//   MailType,
//   WizardStep,
// } from "@/types/legal-notice";
// import { clearSelectedNotice, selectLegalNotice } from "@/redux/slices/legalNoticeSlice";
// import DeliveryTrackingModal from "@/components/models/legalNoticeModal.tsx/DeliveryTrackingModal";
// import PreviewModal from "@/components/models/legalNoticeModal.tsx/PreviewModal";
// import CertifiedMailModal from "@/components/models/legalNoticeModal.tsx/CertifiedMailModal";
// import GenerateNoticeModal from "@/components/models/legalNoticeModal.tsx/GenerateNoticeModal";
// import MailTypeSelectorModal from "@/components/models/legalNoticeModal.tsx/MailSelectorModal";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import SendEmailModal from "@/components/models/legalNoticeModal.tsx/SendEmailModal";
// import ExecutedAssignmentModal from "@/components/models/legalNoticeModal.tsx/ExecutedModal";
// import { ActionsDropdown } from "@/components/ui/ActionsDropdown";
// import { DeleteConfirmationModal } from "@/components/models/DeleteConfirmationModal";

// const mapMailTypeFromApi = (raw?: string | null): MailType => {
//   if (!raw) return "Other";
//   const v = raw.toLowerCase();
//   if (v.includes("certified")) return "Certified Mail";
//   if (v.includes("return")) return "Return Receipt Request";
//   if (v.includes("email")) return "Email";
//   return "Other";
// };

// const extractLegalPayload = (payload: any) => {
//   const api = payload ?? {};
//   const data = api.data ?? api ?? {};

//   const ld =
//     (data as any).Legal_notice ||
//     (data as any).legal_notice ||
//     (data as any).Legal_data ||
//     (data as any).legal_data ||
//     null;

//   const lad =
//     (data as any).Legal_additional_data ||
//     (data as any).legal_additional_data ||
//     (data as any).Legal_notice_additional ||
//     (data as any).legal_notice_additional ||
//     (data as any).additional_details ||
//     null;

//   const id =
//     (data as any).Legal_notice_id ||
//     (data as any).legal_notice_id ||
//     (data as any)["legal_id "] ||
//     (data as any).legal_id ||
//     (data as any).legalNoticeId ||
//     (data as any)._id ||
//     (api as any).legal_notice_id ||
//     null;

//   return { id, legalData: ld, trackingData: lad, full: data };
// };

// const formatDate = (value?: string | null) => {
//   if (!value) return "—";
//   const d = new Date(value);
//   if (Number.isNaN(d.getTime())) return value;
//   return d.toLocaleDateString();
// };

// const deriveStatus = (legal: any, tracking: any) => {
//   if (legal?.status) {
//     const status = legal.status.toLowerCase();

//     if (status === "delivered") {
//       return { label: "Delivered", color: "bg-green-100 text-green-700", rawStatus: "delivered" };
//     }

//     if(status === "open" || status === "opened"){
//       return { label: "Mail Opened", color: "bg-green-100 text-green-700", rawStatus: "opened" };
//     }
    
//     if (status === "processed") {
//       return { label: "Processed", color: "bg-blue-100 text-blue-700", rawStatus: "processed" };
//     }
    
//     if (status === "not sent") {
//       return { label: "Not Sent", color: "bg-gray-100 text-gray-700", rawStatus: "not_sent" };
//     }
//   }
  
//   if (tracking?.deliver) {
//     return { label: "Delivered", color: "bg-green-100 text-green-700", rawStatus: "delivered" };
//   }
  
//   if (tracking?.process) {
//     return { label: "In Transit", color: "bg-yellow-100 text-yellow-700", rawStatus: "in_transit" };
//   }
  
//   if (legal?.mail_type) {
//     return { label: "Sent", color: "bg-blue-100 text-blue-700", rawStatus: "sent" };
//   }
  
//   return { label: "Draft", color: "bg-gray-100 text-gray-700", rawStatus: "draft" };
// };

// const LegalNotice: React.FC = () => {
//   const [activeTab, setActiveTab] = useState<"sent" | "draft">("sent");
//   const [wizardStep, setWizardStep] = useState<WizardStep>("idle");
//   const [currentNoticeId, setCurrentNoticeId] = useState<string | undefined>();
//   const [selectedEmail, setSelectedEmail] = useState<string>("");
//   const [legalData, setLegalData] = useState<any | null>(null);
//   const [trackingData, setTrackingData] = useState<any | null>(null);
//   const [mailText, setMailText] = useState<string>("");
//   const [mailType, setMailType] = useState<MailType>("Other");
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);

//   const dispatch = useAppDispatch();

//   const legalNoticeState = useAppSelector(selectLegalNotice);
//   const {
//     isCreating = false,
//     isSending = false,
//     lastCreatedId,
//     list: legalNoticeItems = [],
//     listLoading = false,
//     selectedLoading = false,
//     deleteLoading = false,
//   } = legalNoticeState;

//   const { leaseList: leases = [] } = useAppSelector(
//     (s: any) => s.lease || { leaseList: [] }
//   );

//   useEffect(() => {
//     dispatch(getLegalNoticesAsync());
//   }, [dispatch]);

//   useEffect(() => {
//     if (wizardStep === "idle") {
//       dispatch(getLegalNoticesAsync());
//     }
//   }, [wizardStep, dispatch]);

//   const resetWizard = () => {
//     setWizardStep("idle");
//     setCurrentNoticeId(undefined);
//     setMailText("");
//     setMailType("Other");
//     setLegalData(null);
//     setTrackingData(null);
//     setSelectedEmail("");
//     dispatch(clearSelectedNotice());
//     dispatch(getLegalNoticesAsync());
//   };

//   const handleGenerateSubmit = async (values: GenerateNoticeFormValues) => {
//     const body = {
//       issue: values.issue,
//       base_lease_id: values.baseLeaseId,
//       lease_file: values.leaseFile || undefined,
//       tenant_email: values.tenantEmail,
//       landlord_email: values.landlordEmail,
//     };

//     const res = await dispatch(createLegalNoticeAsync(body as any));

//     if (createLegalNoticeAsync.fulfilled.match(res)) {
//       const { id, legalData: ld, trackingData: lad, full } =
//         extractLegalPayload(res.payload);

//       if (id) setCurrentNoticeId(id);
//       if (ld) setLegalData(ld);
//       if (lad) setTrackingData(lad);

//       const text = ld?.mail_text || ld?.mailText || "";
//       setMailText(text);

//       const rawMailType =
//         ld?.mail_type ||
//         ld?.mailType ||
//         (full as any)?.mail_type ||
//         (full as any)?.mailType ||
//         (res.payload as any)?.data?.mail_type;

//       const detectedMailType = mapMailTypeFromApi(rawMailType);
//       setMailType(detectedMailType);

//       dispatch(getLegalNoticesAsync());
//       setWizardStep("mailTypeSelector");
//     }
//   };

//   const handleMailTypeSubmit = (selectedType: MailType) => {
//     setMailType(selectedType);

//     if (selectedType === "Email") {
//       setWizardStep("email");
//     } else if (selectedType === "Certified Mail") {
//       setWizardStep("certified");
//     } else {
//       setWizardStep("preview");
//     }
//   };

//   const handleContinueToPreview = (email: string) => {
//     setSelectedEmail(email);
//     setWizardStep("preview");
//   };

//   const sendMailForCurrentNotice = async (updatedMailText: string) => {
//     const id = currentNoticeId || lastCreatedId;
//     if (!id) return;

//     const res = await dispatch(
//       sendLegalNoticeMailAsync({
//         legal_notice_id: id,
//         email: selectedEmail,
//         mail_text: updatedMailText,
//         mail_type: mailType
//       } as any)
//     );

//     if (sendLegalNoticeMailAsync.fulfilled.match(res)) {
//       const { legalData: ld, trackingData: lad } = extractLegalPayload(
//         res.payload
//       );
//       if (ld) setLegalData(ld);
//       if (lad) setTrackingData(lad);

//       setWizardStep("tracking");
//       dispatch(getLegalNoticesAsync());
//     }
//   };

//   const handleOpenCreate = () => {
//     dispatch(clearSelectedNotice());
//     setLegalData(null);
//     setTrackingData(null);
//     setMailText("");
//     setCurrentNoticeId(undefined);
//     dispatch(getUserLeasesAsync());
//     setWizardStep("create");
//   };

//   const handleRowClick = async (item: any) => {
//     const legal = item.legal || {};
//     const tracking = item.tracking || null;
//     const noticeId = legal._id || legal.id;

//     if (!noticeId) return;

//     const res = await dispatch(
//       getLegalNoticeSingleAsync({ legal_notice_id: noticeId })
//     );

//     if (getLegalNoticeSingleAsync.fulfilled.match(res)) {
//       const { legalData: ld, trackingData: lad } = extractLegalPayload(
//         res.payload
//       );

//       const trackingInfo = Array.isArray(lad) && lad.length > 0 ? lad[0] : lad;

//       if (ld) setLegalData(ld);
//       if (trackingInfo) setTrackingData(trackingInfo);

//       const text = ld?.mail_text || ld?.mailText || "";
//       setMailText(text);

//       const rawMailType = ld?.mail_type || ld?.mailType;
//       const detectedMailType = mapMailTypeFromApi(rawMailType);
//       setMailType(detectedMailType);
//     }

//     setCurrentNoticeId(noticeId);

//     const statusInfo = deriveStatus(legal, tracking);

//     if (statusInfo.rawStatus === "opened") {
//       setWizardStep("executed");
//     } else if (statusInfo.rawStatus === "delivered" || statusInfo.rawStatus === "processed") {
//       setWizardStep("tracking");
//     } else if (statusInfo.rawStatus === "not_sent") {
//       setWizardStep("email");
//     } else {
//       setWizardStep("tracking");
//     }
//   };

//   const handleDeleteClick = (noticeId: string) => {
//     setSelectedNoticeId(noticeId);
//     setDeleteModalOpen(true);
//   };

//   const handleDeleteConfirm = async () => {
//     if (selectedNoticeId) {
//       await dispatch(deleteLegalNoticeAsync(selectedNoticeId));
//       setDeleteModalOpen(false);
//       setSelectedNoticeId(null);
//     }
//   };

//   const handleDeleteCancel = () => {
//     setDeleteModalOpen(false);
//     setSelectedNoticeId(null);
//   };

//   return (
//     <DashboardLayout>
//       <div className="min-h-screen bg-gray-50 p-3 sm:p-6">
//         <div className="w-full mx-auto">
//           <div className="mb-4 sm:mb-6">
//             <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4">
//               <div>
//                 <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
//                   Legal Notices
//                 </h1>
//                 <p className="text-xs sm:text-sm text-gray-500">
//                   Generate and manage legal notices for your tenants with AI
//                   assistance and delivery tracking
//                 </p>
//               </div>
//               <button
//                 onClick={handleOpenCreate}
//                 className="px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center justify-center gap-2 whitespace-nowrap"
//               >
//                 <Plus size={16} />
//                 <span className="hidden sm:inline">Generate New Notice</span>
//                 <span className="sm:hidden">New Notice</span>
//               </button>
//             </div>
//           </div>

//           <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//             <div className="border-b border-gray-200">
//               <div className="flex">
//                 <button
//                   onClick={() => setActiveTab("sent")}
//                   className={`px-4 sm:px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
//                     activeTab === "sent"
//                       ? "border-blue-600 text-blue-600"
//                       : "border-transparent text-gray-600 hover:text-gray-900"
//                   }`}
//                 >
//                   Sent Notices
//                 </button>
//               </div>
//             </div>

//             <div className="p-3 sm:p-6">
//               <p className="text-xs sm:text-sm text-gray-600 mb-4">
//                 Track and manage legal notices sent to tenants
//               </p>

//               <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 rounded-t-lg text-xs font-medium text-gray-600 uppercase tracking-wider">
//                 <div className="col-span-3">Notice / Premises</div>
//                 <div className="col-span-2">Issue</div>
//                 <div className="col-span-2">Tenant</div>
//                 <div className="col-span-2">Mail Type</div>
//                 <div className="col-span-1">Status</div>
//                 <div className="col-span-2">Created / Actions</div>
//               </div>

//               <div className="divide-y divide-gray-200">
//                 {listLoading && <LoadingOverlay visible />}

//                 {!listLoading &&
//                   ((legalNoticeItems as any)?.results || legalNoticeItems || []).map(
//                     (item: any, index: number) => {
//                       const legal = item.legal || {};
//                       const tracking = item.tracking || null;

//                       const title = legal.issue || "Legal Notice";
//                       const subtitle = legal.premises_address || "";
//                       const tenant = legal.name_tenant || legal.tenant_email || "—";
//                       const mail = legal.mail_type || "—";
//                       const statusInfo = deriveStatus(legal, tracking);
//                       const created = formatDate(legal.created_at);
//                       const noticeId = legal._id || legal.id;

//                       return (
//                         <div
//                           key={noticeId || index}
//                           onClick={() => handleRowClick(item)}
//                           className="hover:bg-gray-50 cursor-pointer transition-colors"
//                         >
//                           <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-4 items-center">
//                             <div className="col-span-3">
//                               <div className="font-medium text-gray-900 text-sm">
//                                 {title}
//                               </div>
//                               {subtitle && (
//                                 <div className="text-xs text-gray-500">{subtitle}</div>
//                               )}
//                             </div>

//                             <div className="col-span-2">
//                               <span className="text-sm text-gray-700">
//                                 {legal.issue || "—"}
//                               </span>
//                             </div>

//                             <div className="col-span-2">
//                               <span className="text-sm text-gray-900">{tenant}</span>
//                             </div>

//                             <div className="col-span-2">
//                               <span className="text-sm text-gray-900">{mail}</span>
//                             </div>

//                             <div className="col-span-1">
//                               <span
//                                 className={`inline-flex px-2 py-1 rounded text-xs font-medium ${statusInfo.color}`}
//                               >
//                                 {statusInfo.label}
//                               </span>
//                             </div>

//                             <div className="col-span-2 flex items-center justify-between">
//                               <span className="text-sm text-gray-700">{created}</span>
//                               <ActionsDropdown
//                                 onDelete={() => handleDeleteClick(noticeId)}
//                                 showEdit={false}
//                               />
//                             </div>
//                           </div>

//                           <div className="lg:hidden p-4 space-y-3">
//                             <div className="flex items-start justify-between">
//                               <div className="flex-1 min-w-0">
//                                 <div className="font-medium text-gray-900 text-sm truncate">
//                                   {title}
//                                 </div>
//                                 {subtitle && (
//                                   <div className="text-xs text-gray-500 truncate mt-0.5">
//                                     {subtitle}
//                                   </div>
//                                 )}
//                               </div>
//                               <span
//                                 className={`inline-flex px-2 py-1 rounded text-xs font-medium ml-2 whitespace-nowrap ${statusInfo.color}`}
//                               >
//                                 {statusInfo.label}
//                               </span>
//                             </div>

//                             <div className="grid grid-cols-2 gap-3 text-sm">
//                               <div>
//                                 <div className="text-xs text-gray-500 mb-0.5">Issue</div>
//                                 <div className="text-gray-900">{legal.issue || "—"}</div>
//                               </div>
//                               <div>
//                                 <div className="text-xs text-gray-500 mb-0.5">Tenant</div>
//                                 <div className="text-gray-900 truncate">{tenant}</div>
//                               </div>
//                               <div>
//                                 <div className="text-xs text-gray-500 mb-0.5">Mail Type</div>
//                                 <div className="text-gray-900">{mail}</div>
//                               </div>
//                               <div>
//                                 <div className="text-xs text-gray-500 mb-0.5">Created</div>
//                                 <div className="text-gray-900">{created}</div>
//                               </div>
//                             </div>
//                             <div className="flex justify-end">
//                               <ActionsDropdown
//                                 onDelete={() => handleDeleteClick(noticeId)}
//                                 showEdit={false}
//                               />
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     }
//                   )}

//                 {!listLoading &&
//                   (!legalNoticeItems || legalNoticeItems.length === 0) && (
//                     <div className="px-4 py-6 text-center text-sm text-gray-500">
//                       No legal notices found.
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>

//           <GenerateNoticeModal
//             isOpen={wizardStep === "create"}
//             onClose={resetWizard}
//             onSubmit={handleGenerateSubmit}
//             isSubmitting={isCreating}
//             leases={leases as LeaseItem[]}
//           />

//           <MailTypeSelectorModal
//             isOpen={wizardStep === "mailTypeSelector"}
//             onClose={resetWizard}
//             onSubmit={handleMailTypeSubmit}
//             initialMailType={mailType}
//           />

//           <SendEmailModal
//             isOpen={wizardStep === "email"}
//             onClose={resetWizard}
//             onContinue={handleContinueToPreview}
//             mailData={legalData}
//           />

//           <CertifiedMailModal
//             isOpen={wizardStep === "certified"}
//             onClose={resetWizard}
//             onContinue={handleContinueToPreview}
//             mailData={legalData}
//           />

//           <PreviewModal
//             isOpen={wizardStep === "preview"}
//             onClose={resetWizard}
//             onSend={sendMailForCurrentNotice}
//             isSending={isSending}
//             mailText={mailText}
//             mailType={mailType}
//           />

//           <DeliveryTrackingModal
//             isOpen={wizardStep === "tracking"}
//             onClose={resetWizard}
//             trackingData={trackingData}
//             legalData={legalData}
//             isLoading={selectedLoading}
//           />

//           <ExecutedAssignmentModal
//             isOpen={wizardStep === "executed"}
//             onClose={resetWizard}
//             legalData={legalData}
//             trackingData={trackingData}
//           />

//           <DeleteConfirmationModal
//             isOpen={deleteModalOpen}
//             onConfirm={handleDeleteConfirm}
//             onCancel={handleDeleteCancel}
//             itemType="legal notice"
//             isDeleting={deleteLoading}
//           />
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default LegalNotice;