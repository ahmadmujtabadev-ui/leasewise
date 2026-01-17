import { AmendmentRow } from "@/services/ammendment/endpoint";

export type AmendmentStatus = AmendmentRow["status"];

const statusColorMap: Partial<Record<AmendmentStatus, string>> = {
  Draft: "bg-gray-100 text-gray-800",
  "In Review": "bg-blue-100 text-blue-800",
  Signature: "bg-purple-100 text-purple-800",
  Executed: "bg-green-100 text-green-800",
};

export const getStatusColor = (status: AmendmentStatus) =>
  statusColorMap[status] ?? "bg-gray-100 text-gray-800";
