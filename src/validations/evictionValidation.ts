import * as Yup from "yup";
import { DeliveryMethod } from "@/services/evicton/endpoints";

export const Step2Schema= Yup.object({
  landlord_name: Yup.string().trim().required("Landlord name is required"),
  tenant_name: Yup.string().trim().required("Tenant name is required"),
  landlord_email: Yup.string().trim().email("Invalid email").required("Landlord email is required"),
  tenant_email: Yup.string().trim().email("Invalid email").required("Tenant email is required"),
  property_address: Yup.string().trim().required("Property address is required"),
  service_address: Yup.string().trim(),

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

  date: Yup.string().trim().required("Notice served date is required"),

  proof_of_service: Yup.mixed<File>().nullable().required("Please upload proof of service"),
});
