/* eslint-disable @typescript-eslint/no-explicit-any */

import { useCallback } from "react";
import { AppDispatch } from "@/redux/store";
import { useWizardState } from "./useWizardState";
import {
  createLegalNoticeAsync,
  sendLegalNoticeMailAsync,
  getLegalNoticeSingleAsync,
  getLegalNoticesAsync,
} from "@/services/legalNotice/asyncThunk";
import { GenerateNoticeFormValues, MailType, NoticeItem } from "@/types/legal-notice";
import { deriveStatus, extractLegalPayload, mapMailTypeFromApi } from "@/utils/legalNotice/legalNotice";

export const useLegalNoticeHandlers = (
  wizard: ReturnType<typeof useWizardState>,
  dispatch: AppDispatch,
  lastCreatedId?: string
) => {
  const handleGenerateSubmit = useCallback(
    async (values: GenerateNoticeFormValues) => {
      const body = {
        issue: values.issue,
        doc_id: (values as any).doc_id, // if you have it coming from extraction flow

        base_lease_id: values.baseLeaseId,
        lease_file: values.leaseFile || undefined,

        tenant_email: values.tenantEmail,
        landlord_email: values.landlordEmail,

        new_term_start: values.new_term_start,
        new_term_end: values.new_term_end,
        base_rent: values.base_rent,
        escalation: values.escalation,

        other_issue: values.other_issue,

        // ✅ Non-Payment of Rent fields
        early_for_rent: (values as any).early_for_rent,
        months_in_defected: (values as any).months_in_defected,
        supporting_documents: values.supporting_documents ?? [],

      };

      console.log("body", body)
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
    },
    [dispatch, wizard]
  );

  const handleMailTypeSubmit = useCallback(
    (selectedType: MailType) => {
      wizard.setMailType(selectedType);

      if (selectedType === "Email") {
        wizard.setWizardStep("email");
      } else if (selectedType === "Certified Mail") {
        wizard.setWizardStep("certified");
      } else {
        wizard.setWizardStep("preview");
      }
    },
    [wizard]
  );

  const handleContinueToPreview = useCallback(
    (email: string) => {
      wizard.setSelectedEmail(email);
      wizard.setWizardStep("preview");
    },
    [wizard]
  );

  const sendMailForCurrentNotice = useCallback(
    async (updatedMailText: string) => {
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
    },
    [dispatch, wizard, lastCreatedId]
  );

  const handleRowClick = useCallback(
    async (item: NoticeItem) => {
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
    },
    [dispatch, wizard]
  );

  return {
    handleGenerateSubmit,
    handleMailTypeSubmit,
    handleContinueToPreview,
    sendMailForCurrentNotice,
    handleRowClick,
  };
};