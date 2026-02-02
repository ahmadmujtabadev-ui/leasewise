/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { EMPTY_PARTY } from "@/constants/assignment/draft";
import { DraftFormValues, PartyDetails } from "@/types/assignments";
import { Clause } from "@/components/landlord/loi/types";

/**
 * Normalizes party data from various API response formats
 */
export const normalizeParty = (src: any): PartyDetails => {
  const s = src && typeof src === "object" ? src : {};
  return {
    name: s.name ?? "",
    legalName: s.legalName ?? s.legal_name ?? "",
    email: s.email ?? "",
    addressLine: s.addressLine ?? s.address_line ?? "",
    city: s.city ?? "",
    state: s.state ?? "",
    zipCode: s.zipCode ?? s.zip_code ?? "",
  };
};

/**
 * Normalizes clauses from API response to array format
 */
export const normalizeClauses = (clausesData: any): any[] => {
  if (!clausesData) return [];

  // Handle object format (key-value pairs)
  if (typeof clausesData === "object" && !Array.isArray(clausesData)) {
    return Object.entries(clausesData).map(([title, clauseData]: [string, any]) => ({
      title,
      text: clauseData?.current_version || clauseData?.clause_details || clauseData?.text || "",
      status: clauseData?.status || "Pending",
    }));
  }

  // Handle array format
  return Array.isArray(clausesData) ? clausesData : [];
};

/**
 * Generates draft text from clauses
 */
export const generateDraftFromClauses = (clauses: Clause[]): string => {
  if (!Array.isArray(clauses) || clauses.length === 0) {
    return "No clauses available. Please complete the Start step first.";
  }

  const sections = clauses.map((clause, idx) => {
    const title = clause?.title || `Clause ${idx + 1}`;
    const text = clause?.text || "";
    return `${String(title).toUpperCase()}\n\n${text}`;
  });

  return sections.join("\n\n\n\n");
};

/**
 * Extracts initial form values from API details
 */
export const extractInitialValues = (
  details: any,
  existingDraft: string
): DraftFormValues => {
  if (!details) {
    return {
      draftText: "",
      assignor: EMPTY_PARTY,
      assignee: EMPTY_PARTY,
      landlord: EMPTY_PARTY,
      tenant: null,
    };
  }

  const signersDetails = details?.signers_details || {};

  const assignor = normalizeParty(
    signersDetails?.assignor ?? details?.assignor_details ?? details?.assignor
  );

  const assigneeData =
    signersDetails?.assignee ?? details?.assignee_details ?? details?.assignee;
  const assignee = {
    ...normalizeParty(assigneeData),
    legalName:
      assigneeData?.legalName ??
      assigneeData?.legal_name ??
      assigneeData?.name ??
      "",
  };

  const landlord = normalizeParty(
    signersDetails?.landlord ?? details?.landlord_details ?? details?.landlord
  );

  const tenantData =
    signersDetails?.tenant ?? details?.tenant_details ?? details?.tenant;
  const tenant = tenantData ? normalizeParty(tenantData) : null;

  // Get draft text from server or generate from clauses
  const serverDraft =
    details?.draftText ??
    details?.draft_text ??
    details?.form?.draftText ??
    details?.form?.draft_text ??
    "";

  const draftText = existingDraft || serverDraft;

  return {
    draftText,
    assignor,
    assignee,
    landlord,
    tenant,
  };
};

/**
 * Custom hook for draft utilities
 */
export const useDraftUtilities = (details: any) => {
  // ---- Derive clauses from details ----
  const clauses = useMemo(() => {
    if (!details) return [];

    const clausesData =
      details?.clauses ??
      details?.form?.clauses ??
      details?.data?.clauses ??
      details?.assignment?.clauses ??
      {};

    return normalizeClauses(clausesData);
  }, [details]);

  // ---- Initialize form values ----
  const initialValues = useMemo(() => {
    const generatedDraft = generateDraftFromClauses(clauses);
    return extractInitialValues(details, generatedDraft);
  }, [details, clauses]);

  return {
    clauses,
    initialValues,
    generateDraftFromClauses,
    normalizeClauses,
    normalizeParty,
    extractInitialValues,
  };
};