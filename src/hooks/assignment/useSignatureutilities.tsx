/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import type { Signer, SignerStatus } from "@/types/assignments";

/**
 * Normalizes signers data from API response
 */
export const normalizeSigners = (details: any): Signer[] => {
  if (!details) return [];

  const signersDetails = details?.signers_details || {};
  const signers: Signer[] = [];

  // Extract assignor
  if (signersDetails.assignor) {
    signers.push({
      id: "assignor",
      name: signersDetails.assignor.name || "",
      email: signersDetails.assignor.email || "",
      role: "assignor",
      status: (signersDetails.assignor.signed
        ? "signed"
        : signersDetails.assignor.status || "pending") as SignerStatus,
      signed: signersDetails.assignor.signed || false,
      signedAt: signersDetails.assignor.assignment_sign_time || undefined,
      sentAt: signersDetails.assignor.assignment_deliver_time || undefined,
    });
  }

  // Extract assignee
  if (signersDetails.assignee) {
    signers.push({
      id: "assignee",
      name: signersDetails.assignee.name || "",
      email: signersDetails.assignee.email || "",
      role: "assignee",
      status: (signersDetails.assignee.signed
        ? "signed"
        : signersDetails.assignee.status || "pending") as SignerStatus,
      signed: signersDetails.assignee.signed || false,
      signedAt: signersDetails.assignee.assignment_sign_time || undefined,
      sentAt: signersDetails.assignee.assignment_deliver_time || undefined,
    });
  }

   if (signersDetails.tenant) {
    signers.push({
      id: "tenant",
      name: signersDetails.tenant.name || "",
      email: signersDetails.tenant.email || "",
      role: "landlord",
      status: (signersDetails.tenant.signed
        ? "signed"
        : signersDetails.tenant.status || "pending") as SignerStatus,
      signed: signersDetails.tenant.signed || false,
      signedAt: signersDetails.tenant.assignment_sign_time || undefined,
      sentAt: signersDetails.tenant.assignment_deliver_time || undefined,
    });
  }

  // Extract landlord
  if (signersDetails.landlord) {
    signers.push({
      id: "landlord",
      name: signersDetails.landlord.name || "",
      email: signersDetails.landlord.email || "",
      role: "landlord",
      status: (signersDetails.landlord.signed
        ? "signed"
        : signersDetails.landlord.status || "pending") as SignerStatus,
      signed: signersDetails.landlord.signed || false,
      signedAt: signersDetails.landlord.assignment_sign_time || undefined,
      sentAt: signersDetails.landlord.assignment_deliver_time || undefined,
    });
  }

  return signers;
};

/**
 * Opens a blob or URL in a new tab or downloads it
 */
export const openBlobOrUrl = (result: any, filename: string) => {
  if (typeof result === "string") {
    window.open(result, "_blank", "noopener,noreferrer");
    return;
  }

  if (result && typeof result === "object" && "size" in result && "type" in result) {
    const blob = result as Blob;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return;
  }
};

/**
 * Custom hook for signature utilities
 */
export const useSignatureUtilities = (rawDetails: any, loggedInUserEmail: string) => {
  // ---- Normalize signers from API ----
  const initialSigners = useMemo(() => {
    return normalizeSigners(rawDetails);
  }, [rawDetails]);

  // ---- Check if user can act on signer ----
  const canUserActOnSigner = useMemo(() => {
    return (signer: Signer): boolean => {
      if (!loggedInUserEmail || !signer.email) {
        return false;
      }
      const signerEmail = signer.email.toLowerCase().trim();
      return signerEmail === loggedInUserEmail;
    };
  }, [loggedInUserEmail]);

  return {
    initialSigners,
    canUserActOnSigner,
    normalizeSigners,
    openBlobOrUrl,
  };
};