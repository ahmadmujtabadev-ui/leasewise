/* eslint-disable @typescript-eslint/no-explicit-any */

export const DEFAULT_TEMPLATE = `ESTOPPEL CERTIFICATE

1. Lease Start: {{leaseStart}}
2. Lease End: {{leaseEnd}}
3. Current Base Rent: {{currentRent}}
4. Rent Paid Through: {{paidThrough}}
5. Security Deposit: {{securityDeposit}}
6. Options Remaining: {{optionsRemaining}}
7. Defaults Known: {{defaultsKnown}}
8. Notices: Landlord {{landlordNotices}}, Tenant {{tenantNotices}}

To the best of the undersigned's knowledge, the above statements are true and correct.
`;

export function renderTemplate(template: string, values: Record<string, any>) {
  return (template || "").replace(/\{\{(.*?)\}\}/g, (_, keyRaw) => {
    const key = String(keyRaw || "").trim();
    const val = values?.[key];
    return val === undefined || val === null || val === "" ? "" : String(val);
  });
}
