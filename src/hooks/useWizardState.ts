
/* eslint-disable @typescript-eslint/no-explicit-any */

// src/hooks/useWizardState.ts

import { useState } from "react";
import { MailType, WizardStep } from "@/types/legal-notice";

export const useWizardState = () => {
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