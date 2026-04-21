import * as Yup from "yup";
import { DeliveryMethod } from "@/services/evicton/endpoints";
const fileOrUrlSchema = Yup.mixed<File | string>();

const proofArraySchema = Yup.array().of(fileOrUrlSchema);
export const Step2Schema = Yup.object({
  // landlord_name: Yup.string().trim().required("Landlord name is required"),
  // tenant_name: Yup.string().trim().required("Tenant name is required"),
  // property_address: Yup.string().trim().required("Property address is required"),
  service_address: Yup.string().trim(),

  email_delivery_proofs: proofArraySchema.when("delivery_method", {
    is: (methods: DeliveryMethod[] = []) =>
      methods.includes(DeliveryMethod.EMAIL),
    then: (schema) =>
      schema.min(1, "Email proof is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  certified_mail_proofs: proofArraySchema.when("delivery_method", {
    is: (methods: DeliveryMethod[] = []) =>
      methods.includes(DeliveryMethod.CERTIFIED_MAIL),
    then: (schema) =>
      schema.min(1, "Certified mail proof is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  in_person_delivery_proofs: proofArraySchema.when("delivery_method", {
    is: (methods: DeliveryMethod[] = []) =>
      methods.includes(DeliveryMethod.IN_PERSON),
    then: (schema) =>
      schema.min(1, "In-person delivery proof is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  represented_by_attorney: Yup.boolean()
    .typeError("Please select an option")
    .required("Please select whether you are represented by an attorney"),
  posting_on_door_proofs: proofArraySchema.when("delivery_method", {
    is: (methods: DeliveryMethod[] = []) =>
      methods.includes(DeliveryMethod.POSTING_ON_DOOR),
    then: (schema) =>
      schema.min(1, "Posting on door proof is required"),
    otherwise: (schema) => schema.notRequired(),
  }),

  delivery_method: Yup.array()
    .of(Yup.mixed<DeliveryMethod>().oneOf(Object.values(DeliveryMethod) as DeliveryMethod[]))
    .min(1, "Please select at least one delivery method")
    .required(),

  rent_a_mailbox: Yup.boolean().required(),
  days: Yup.number().min(1, "Days must be at least 1").required("Days is required"),

  court_venue: Yup.string().trim(),
  court_tel_no: Yup.string().trim(),

  verify_tel_court_number: Yup.boolean().oneOf([true], "Please verify the court phone number").required(),
  verify_court_vanue: Yup.boolean().oneOf([true], "Please verify the court venue").required(),

  days_counter: Yup.string().trim().required("Notice served date is required"),

  proof_of_service: Yup.mixed().required("Please upload proof of service"),
});

