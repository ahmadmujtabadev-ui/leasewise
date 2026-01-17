/* eslint-disable @typescript-eslint/no-explicit-any */
import type { SubLeaseEntity } from "@/types/subLease";

const toNiceDate = (isoOrText?: string) => {
  if (!isoOrText) return "";
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText; // allow already formatted strings
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
};

export const SUBLEASE_TEMPLATE = `
SUB-LEASE AGREEMENT

1. Parties. {{SUBLANDLORD}} ("Sub-landlord") subleases to {{SUBTENANTLEGALNAME}} ("Sub-tenant") a portion of the premises located at {{PROPERTYADDRESS}} ("Premises").

2. Premises. The Subleased Premises consist of {{PREMISESSUITE}} comprising approximately {{PREMISESAREA}} rentable square feet as depicted on Exhibit A.

3. Term. The Sublease term begins on {{SUBLEASESTART}} and ends on {{SUBLEASEEND}}, unless sooner terminated in accordance with the Master Lease.

4. Rent. Sub-lease shall pay base sub-rent of {{SUBRENT}} per month in advance on the first day of each month. Rent escalates {{ESCALATION}} on anniversary.

5. Operating Expenses. Sub-lease shall pay its proportionate share of CAM and operating expenses equal to {{CAMSHARE}}. Utilities shall be allocated as follows: {{UTILITIESALLOCATION}}.

6. Security Deposit. Sub-lease shall deliver a security deposit of {{DEPOSITAMOUNT}}.

7. Use. Sub-lease may use the Premises for {{PERMITTEDUSE}}, subject to the use restrictions set forth in the Master Lease.

8. Insurance. Sub-lease shall maintain commercial general liability insurance with limits of at least {{INSURANCEMINIMUM}} naming Sub-landlord and Landlord as additional insureds.

9. Consent. This Sublease is contingent upon Landlord’s written consent: {{CONSENTSTATUS}}.

10. Incorporation of Master Lease. The Master Lease is incorporated herein, and any default by Sub-lease shall constitute a default under the Master Lease.

11. Notices. Notices shall be delivered to the parties at the addresses set forth in Exhibit B, including updated notice information for Sub-lease.
`.trim();

export const applyVariables = (
  template: string,
  variables: Record<string, string | number | boolean>
) => {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const v = variables[key];
    if (v === undefined || v === null) return "";
    return String(v);
  });
};

export function generateSubLeaseDraft(entity: SubLeaseEntity) {
  const d = entity.details;

  const securityDepositValue =
    (d as any).securityDeposit ?? ""; // keep backward compatibility if field exists

  const variables: Record<string, string | number | boolean> = {
    SUBLANDLORD: d.baseLeaseLabel || "Acme Retail LLC",
    SUBTENANTLEGALNAME: d.subLeaseLegalEntity || entity.requester?.name || "Sub-tenant",
    PROPERTYADDRESS: d.propertyAddress || "—",

    PREMISESSUITE: d.suiteUnit || "—",
    PREMISESAREA: d.squareFootage ? `${d.squareFootage} SF` : "—",

    SUBLEASESTART: toNiceDate(d.subLeaseStart),
    SUBLEASEEND: toNiceDate(d.subLeaseEnd),

    SUBRENT: d.monthlyRent ? `$${d.monthlyRent} per month` : "—",
    ESCALATION: d.escalation || "—",

    CAMSHARE: (() => {
      // if you store a clean percent later, map it here
      const txt = (d.camPassThrough || "").toLowerCase();
      const m = txt.match(/(\d+(\.\d+)?)\s*%/);
      return m ? `${m[1]}%` : "—";
    })(),

    UTILITIESALLOCATION: d.utilitiesAllocation || "Pro-rata allocation by square footage",
    PERMITTEDUSE: d.permittedUse || "order fulfillment and office support functions",

    DEPOSITAMOUNT: securityDepositValue
      ? `$${securityDepositValue} held by Landlord`
      : "$12,000 held by Landlord",

    INSURANCEMINIMUM: d.minimumLiability || "$5,000,000 CSL",
    CONSENTSTATUS: d.landlordConsentRequired ? "Waiting on landlord" : "Not required",
  };

  const draftText = applyVariables(SUBLEASE_TEMPLATE, variables);

  return { draftText, variables, template: SUBLEASE_TEMPLATE };
}
