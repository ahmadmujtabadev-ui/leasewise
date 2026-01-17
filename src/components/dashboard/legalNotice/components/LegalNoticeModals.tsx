/* eslint-disable @typescript-eslint/no-explicit-any */

// src/components/legalNotice/LegalNoticeModals.tsx

import React from "react";

import { GenerateNoticeFormValues, LeaseItem } from "@/types/legal-notice";
import DeliveryTrackingModal from "@/components/modals/legalNoticeModal.tsx/DeliveryTrackingModal";
import PreviewModal from "@/components/modals/legalNoticeModal.tsx/PreviewModal";
import CertifiedMailModal from "@/components/modals/legalNoticeModal.tsx/CertifiedMailModal";
import GenerateNoticeModal from "@/components/modals/legalNoticeModal.tsx/GenerateNoticeModal";
import MailTypeSelectorModal from "@/components/modals/legalNoticeModal.tsx/MailSelectorModal";
import SendEmailModal from "@/components/modals/legalNoticeModal.tsx/SendEmailModal";
import ExecutedAssignmentModal from "@/components/modals/legalNoticeModal.tsx/ExecutedModal";
import { DeleteConfirmationModal } from "@/components/modals/leaseModals.tsx/DeleteConfirmationModal";
import { useWizardState } from "@/hooks/useWizardState";
import { useDeleteModal } from "@/hooks/userDeleteModal";

interface LegalNoticeModalsProps {
  wizard: ReturnType<typeof useWizardState>;
  deleteModal: ReturnType<typeof useDeleteModal>;
  leases: LeaseItem[];
  isCreating: boolean;
  isSending: boolean;
  selectedLoading: boolean;
  deleteLoading: boolean;
  onGenerateSubmit: (values: GenerateNoticeFormValues) => Promise<void>;
  onMailTypeSubmit: (type: any) => void;
  onContinueToPreview: (email: string) => void;
  onSendMail: (text: string) => Promise<void>;
  onDeleteConfirm: () => Promise<void>;
  onResetWizard: () => void;
}

export const LegalNoticeModals: React.FC<LegalNoticeModalsProps> = ({
  wizard,
  deleteModal,
  leases,
  isCreating,
  isSending,
  selectedLoading,
  deleteLoading,
  onGenerateSubmit,
  onMailTypeSubmit,
  onContinueToPreview,
  onSendMail,
  onDeleteConfirm,
  onResetWizard,
}) => {
  return (
    <>
      <GenerateNoticeModal
        isOpen={wizard.wizardStep === "create"}
        onClose={onResetWizard}
        onSubmit={onGenerateSubmit}
        isSubmitting={isCreating}
        leases={leases}
      />

      <MailTypeSelectorModal
        isOpen={wizard.wizardStep === "mailTypeSelector"}
        onClose={onResetWizard}
        onSubmit={onMailTypeSubmit}
        initialMailType={wizard.mailType}
      />

      <SendEmailModal
        isOpen={wizard.wizardStep === "email"}
        onClose={onResetWizard}
        onContinue={onContinueToPreview}
        mailData={wizard.legalData}
      />

      <CertifiedMailModal
        isOpen={wizard.wizardStep === "certified"}
        onClose={onResetWizard}
        onContinue={onContinueToPreview}
        mailData={wizard.legalData}
      />

      <PreviewModal
        isOpen={wizard.wizardStep === "preview"}
        onClose={onResetWizard}
        onSend={onSendMail}
        isSending={isSending}
        mailText={wizard.mailText}
        mailType={wizard.mailType}
      />

      <DeliveryTrackingModal
        isOpen={wizard.wizardStep === "tracking"}
        onClose={onResetWizard}
        trackingData={wizard.trackingData}
        legalData={wizard.legalData}
        isLoading={selectedLoading}
      />

      <ExecutedAssignmentModal
        isOpen={wizard.wizardStep === "executed"}
        onClose={onResetWizard}
        legalData={wizard.legalData}
        trackingData={wizard.trackingData}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.deleteModalOpen}
        onConfirm={onDeleteConfirm}
        onCancel={deleteModal.closeDelete}
        itemType="legal notice"
        isDeleting={deleteLoading}
      />
    </>
  );
};