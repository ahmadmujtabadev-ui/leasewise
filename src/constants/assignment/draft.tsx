import { PartyDetails } from "@/types/assignments";

export const INPUT_BASE_CLASS =
  "h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200";

export const TEXTAREA_BASE_CLASS =
  "w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono";

export const EMPTY_PARTY: PartyDetails = {
  name: "",
  legalName: "",
  email: "",
  addressLine: "",
  city: "",
  state: "",
  zipCode: "",
};
