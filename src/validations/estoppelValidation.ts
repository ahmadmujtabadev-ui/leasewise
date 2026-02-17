// src/components/dashboard/estoppels/wizard/steps/setupValidation.ts
import * as Yup from "yup";

const splitEmails = (s: string) =>
  s
    .split(/[;,]+/g)
    .map((x) => x.trim())
    .filter(Boolean);

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const emailListSchema = (label: string) =>
  Yup.string()
    .test("email-list", `Invalid ${label} email(s)`, (value) => {
      if (!value) return true;
      const emails = splitEmails(value);
      return emails.every(isValidEmail);
    })
    .nullable();

export const validationSchema = Yup.object({
  base_lease_id: Yup.string().nullable(),
  base_lease_file: Yup.mixed<File>().nullable(),

  existing_estoppel_file: Yup.mixed<File>().nullable(),
  template_file: Yup.mixed<File>().nullable(),

  title: Yup.string().required("Title is required").min(3, "Title must be at least 3 characters"),
  requested_by: Yup.string().required("Please select who requested this"),
  requester_name: Yup.string().required("Requester name is required"),
  requester_email: Yup.string().email("Invalid email address").required("Requester email is required"),
  requester_title: Yup.string().required("Requester title is required"),
  requester_company: Yup.string().required("Requester company is required"),

  send_copies_to: emailListSchema("Send copies to"),
  purpose: Yup.string().required("Purpose is required"),

  signer_name: Yup.string().required("Signer name is required"),
  signer_email: Yup.string().email("Invalid email address").required("Signer email is required"),
  signer_title: Yup.string().required("Signer title is required"),
  signer_company: Yup.string().required("Signer company is required"),

  cc_recipients: emailListSchema("CC recipients"),
}).test("base-lease-or-file", "Select a base lease or upload a lease file", function (values) {
  const hasBaseLease = !!values?.base_lease_id;
  const hasFile = !!values?.base_lease_file;
  if (hasBaseLease || hasFile) return true;

  return this.createError({
    path: "base_lease_id",
    message: "Select a base lease or upload a lease file",
  });
});
