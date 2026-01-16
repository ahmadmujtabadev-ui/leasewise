 /* eslint-disable @typescript-eslint/no-explicit-any */

import { TextInput } from "./fields";

type ContactRoleKey = "tenant" | "landlord" | "subTenant";

const ROLE_META: Record<ContactRoleKey, { title: string }> = {
  tenant: { title: "Tenant" },
  landlord: { title: "Landlord" },
  subTenant: { title: "Sub-tenant" },
};

export function ContactRoleSection({
  formik,
  role,
}: {
  formik: any;
  role: ContactRoleKey;
}) {
  const base = `contacts.${role}`;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <div className="text-sm font-semibold text-slate-900">{ROLE_META[role].title}</div>
        <div className="mt-1 text-xs text-slate-500">Contact details</div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextInput formik={formik} name={`${base}.name`} label="Contact name *" placeholder="Jamie Collins" />
        <TextInput formik={formik} name={`${base}.email`} label="Contact email" placeholder="jamie@company.com" />
      </div>

      <div className="mt-4">
        <TextInput
          formik={formik}
          name={`${base}.phone`}
          label="Contact phone (optional)"
          placeholder="+1 (415) 555-0138"
        />
      </div>
    </div>
  );
}
