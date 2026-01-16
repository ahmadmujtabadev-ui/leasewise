/* eslint-disable @typescript-eslint/no-explicit-any */

// src/utils/legalNoticeHelpers.ts

import { MailType, StatusInfo } from "@/types/legal-notice";


export const mapMailTypeFromApi = (raw?: string | null): MailType => {
  if (!raw) return "Other";
  const v = raw.toLowerCase();
  if (v.includes("certified")) return "Certified Mail";
  if (v.includes("return")) return "Return Receipt Request";
  if (v.includes("email")) return "Email";
  return "Other";
};


export const extractLegalPayload = (payload: any) => {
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


export const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString();
};


export const deriveStatus = (legal: any, tracking: any): StatusInfo => {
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