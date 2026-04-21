/* eslint-disable @typescript-eslint/no-explicit-any */

// src/utils/apiTransform.ts
import type { LOIApiPayload } from "@/types/loi";
import {
  buildContingencies,
  buildMiscList,
  mapMaintenanceToDTO,
  mapUtilitiesToLabels,
  nonEmpty,
} from "./mappers/loi";

type EscalationPieces =
  Partial<NonNullable<LOIApiPayload["leaseTerms"]>> & {
    escalationBasis?: "FMV";
    rentEscalationType?: "percent" | "fmv";
    rentEscalationPercent?: string;
  };

const addIf = <K extends string>(key: K, val?: string) =>
  nonEmpty(val) ? ({ [key]: String(val).trim() } as Record<K, string>) : {};

const propertyAddressFrom = (v: any) => ({
  ...addIf("property_address_S1", v.property_address_S1 || v.partyInfo?.property_address_S1),
  ...addIf("property_address_S2", v.property_address_S2 || v.partyInfo?.property_address_S2),
  ...addIf("property_city", v.property_city || v.partyInfo?.property_city),
  ...addIf("property_state", v.property_state || v.partyInfo?.property_state),
  ...addIf("property_zip", v.property_zip || v.partyInfo?.property_zip),
});

const landlordAddressFrom = (v: any) => ({
  ...addIf("landlord_address_S1", v.partyInfo?.landlord_address_S1 || v.landlord_address_S1),
  ...addIf("landlord_address_S2", v.partyInfo?.landlord_address_S2 || v.landlord_address_S2),
  ...addIf("landlord_city", v.partyInfo?.landlord_city || v.landlord_city),
  ...addIf("landlord_state", v.partyInfo?.landlord_state || v.landlord_state),
  ...addIf("landlord_zip", v.partyInfo?.landlord_zip || v.landlord_zip),
});

const tenantAddressFrom = (v: any) => ({
  ...addIf("tenant_address_S1", v.partyInfo?.tenant_address_S1 || v.tenant_address_S1),
  ...addIf("tenant_address_S2", v.partyInfo?.tenant_address_S2 || v.tenant_address_S2),
  ...addIf("tenant_city", v.partyInfo?.tenant_city || v.tenant_city),
  ...addIf("tenant_state", v.partyInfo?.tenant_state || v.tenant_state),
  ...addIf("tenant_zip", v.partyInfo?.tenant_zip || v.tenant_zip),
});

const buildEscalationPieces = (v: any): EscalationPieces => {
  const lt = v.leaseTerms ?? {};
  const rentEscalationType =
    (v.rentEscalationType as "percent" | "fmv" | undefined) ||
    (lt.rentEscalationType as "percent" | "fmv" | undefined) ||
    "percent";
  const out: EscalationPieces = {
    RentEscalation: v.RentEscalation ?? lt.RentEscalation,
    rentEscalationType,
  };
  const percentValue = v.rentEscalationPercent ?? lt.rentEscalationPercent;
  if (rentEscalationType === "percent" && nonEmpty(percentValue)) {
    out.rentEscalationPercent = String(percentValue).trim();
  } else {
    out.escalationBasis = "FMV";
  }

  return out;
};

export const transformToApiPayload = (values: any, loiId?: string, isDownload?: boolean): any => {
  console.log("Transforming form values to API payload...", { values });
  const effectiveDocId = loiId ?? values?.doc_id;
  const rawUtilities = values?.propertyDetails?.utilities ?? values?.utilities;
  const maintencefromApi = values?.propertyDetails?.maintenance;
  console.log("Raw maintenance (from API):", maintencefromApi);
  const maintencefromValues = values?.propertyDetails?.maintenance;
  console.log("Raw maintenance (from values):", maintencefromValues);
  const selectedUtilities = mapUtilitiesToLabels(rawUtilities);

  const rawContingencies =
    values?.additionalDetails?.contingencies ??
    values?.contingencies ??
    values?.additionalDetails ??
    values;

  const contingencies = buildContingencies(rawContingencies);
  const miscItems = buildMiscList(values);
  const tenantImprovement =
    (values?.improvementAllowanceEnabled || values?.additionalDetails?.improvementAllowanceEnabled) &&
      nonEmpty(values?.improvementAllowanceAmount ?? values?.additionalDetails?.improvementAllowanceAmount)
      ? String(values?.improvementAllowanceAmount ?? values?.additionalDetails?.improvementAllowanceAmount).trim()
      : values?.improvementAllowance ?? values?.additionalDetails?.improvementAllowance ?? "";

  const propertyAddress = propertyAddressFrom(values);
  const landlordAddress = landlordAddressFrom(values);
  const tenantAddress = tenantAddressFrom(values);
  const escalationPieces = buildEscalationPieces(values);

  const payload: any = {
    title: values?.title ?? "",
    ...propertyAddress,
    addFileNumber: !!values?.addFileNumber,
    ...(effectiveDocId ? { doc_id: effectiveDocId } : {}),
    partyInfo: {
      landlord_name: values?.landlordName ?? values?.partyInfo?.landlord_name,
      landlord_email: values?.landlordEmail ?? values?.partyInfo?.landlord_email,
      tenant_name: values?.tenantName ?? values?.partyInfo?.tenant_name,
      tenant_email: values?.tenantEmail ?? values?.partyInfo?.tenant_email,
      ...addIf("landlord_home_town_address", values?.partyInfo?.landlord_home_town_address),
      ...addIf("tenant_home_town_address", values?.partyInfo?.tenant_home_town_address),
      ...landlordAddress,
      ...tenantAddress,
    },
    leaseTerms: {
      monthlyRent: values?.leaseTerms?.monthlyRent ?? values?.rentAmount,
      securityDeposit: values?.leaseTerms?.securityDeposit ?? values?.securityDeposit,
      leaseType: values?.leaseTerms?.leaseType ?? values?.leaseType,
      leaseDuration: values?.leaseTerms?.leaseDuration ?? values?.leaseDuration,
      startDate: values?.leaseTerms?.startDate ?? values?.startDate,
      escalationBasis: values?.leaseTerms?.escalationBasis ?? values?.escalationBasis,
      rentstartDate: values?.leaseTerms?.rentstartDate ?? values?.rentstartDate,
      prepaidRent: values?.leaseTerms?.prepaidRent ?? values?.prepaidRent,
      includeRenewalOption: !!values?.leaseTerms?.includeRenewalOption || !!values?.includeRenewalOption,
      renewalYears: values?.leaseTerms?.renewalYears ?? values?.renewalYears,
      renewalOptionsCount: values?.leaseTerms?.renewalOptionsCount ?? values?.renewalOptionsCount,
      rentStartMode: values?.leaseTerms?.rentStartMode ?? values?.rentStartMode,
      percentageLeasePercent: values?.leaseTerms?.percentageLeasePercent ?? values?.percentageLeasePercent,
      rentEscalationPercent: values?.leaseTerms?.rentEscalationPercent ?? values?.rentEscalationPercent,
      ...escalationPieces,
    },
    propertyDetails: {
      propertySize: values?.propertySize ?? values?.propertyDetails?.propertySize ?? "",
      intendedUse: values?.intendedUse ?? values?.propertyDetails?.intendedUse ?? "",
      exclusiveUse: values?.exclusiveUse ?? values?.propertyDetails?.exclusiveUse,
      propertyType: values?.propertyType ?? values?.propertyDetails?.propertyType,
      hasExtraSpace: !!values?.hasExtraSpace || !!values?.propertyDetails?.hasExtraSpace,
      patio: values?.patio ?? values?.propertyDetails?.patio,
      amenities: values?.parkingSpaces ?? values?.propertyDetails?.amenities,
      utilities: selectedUtilities,
      deliveryCondition: (values?.deliveryCondition ?? values?.propertyDetails?.deliveryCondition ?? "").trim(),
      maintenance: mapMaintenanceToDTO(
        values?.maintenance ?? values?.propertyDetails?.maintenance
      ),
      patioSize: values?.patioSize ?? values?.propertyDetails?.patioSize,
    },
    additionalDetails: {
      Miscellaneous_items: miscItems,
      tenantImprovement,
      tenantImprovement_check:
        !!values?.tenantImprovement_check || !!values?.additionalDetails?.tenantImprovement_check,
      leaseToPurchaseDuration:
        values?.leaseToPurchaseDuration ?? values?.additionalDetails?.leaseToPurchaseDuration ?? "",
      improvementAllowanceEnabled:
        !!values?.improvementAllowanceEnabled || !!values?.additionalDetails?.improvementAllowanceEnabled,
      improvementAllowanceAmount:
        values?.improvementAllowanceAmount ?? values?.additionalDetails?.improvementAllowanceAmount ?? "",
      specialConditions: values?.specialConditions ?? values?.additionalDetails?.specialConditions ?? "",
      contingencies,
      ...(values?.rightOfFirstRefusal ||
        values?.additionalDetails?.rightOfFirstRefusal ||
        (Array.isArray(values?.additionalDetails?.Miscellaneous_items) &&
          values.additionalDetails.Miscellaneous_items.includes("Right of First Refusal"))
        ? { rightOfFirstRefusal: true }
        : {}),
      leaseToPurchase: !!values?.leaseToPurchase || !!values?.additionalDetails?.leaseToPurchase,
    },

    submit_status: isDownload ? "Incomplete" : "Submitted",
  };

  return payload;
};
