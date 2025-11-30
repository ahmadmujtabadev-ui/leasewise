import React, { useEffect, useState } from "react";
import { FileText, TrendingUp, CheckCircle, Clock, Search } from "lucide-react";
import { useRouter } from "next/navigation"; // or "next/router" for pages directory
import { DashboardLayout } from "@/components/layouts";
import { CreateAmendmentModal } from "@/components/models/ammendmentsModel";
import { AmendmentRow } from "@/services/ammendment/endpoint";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getAmendmentsAsync } from "@/services/ammendment/asyncThunk";

type AmendmentStatus = AmendmentRow["status"];

const LeaseAmendmentsApp: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { rows: amendmentsResponse } = useAppSelector((state) => state.ammendment);
  console.log("amments", amendmentsResponse);
  
  const amendments = amendmentsResponse.amendments || [];
  
  useEffect(() => {
    dispatch(getAmendmentsAsync());
  }, [dispatch]);

  const availableLeases: BaseLease[] = [
    {
      id: "LSE-001",
      property: "123 Main St, Unit 4B",
      landlord: "Acme Properties LLC",
      term: "2023-01-01 to 2024-12-31",
      status: "Executed",
    },
    {
      id: "LSE-002",
      property: "456 Oak Ave, Unit 2A",
      landlord: "Oak Properties Inc",
      term: "2023-06-01 to 2025-05-31",
      status: "Executed",
    },
  ];

  const getStatusColor = (status: AmendmentStatus) => {
    switch (status) {
      case "In Review":
        return "bg-blue-100 text-blue-800";
      case "Executed":
        return "bg-green-100 text-green-800";
      case "Awaiting Signature":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleSubmit = (values: AmendmentFormValues) => {
    console.log("Amendment submitted:", values);
  };

  const handleRowClick = (amendmentId: string) => {
    router.push(`/dashboard/pages/ammendments/${amendmentId}`);
  };

  const filteredAmendments = amendments?.filter((amendment) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      amendment._id.toLowerCase().includes(term) ||
      amendment.amendment_details.amendment_reason.toLowerCase().includes(term) ||
      amendment.base_lease_id.toLowerCase().includes(term)
    );
  });

  const totalAmendments = amendments?.length || 0;
  const executedCount = amendments?.filter((a) => a.status === "Executed").length || 0;
  const inProgressCount = amendments?.filter(
    (a) => a.status === "In Review" || a.status === "Awaiting Signature"
  ).length || 0;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="w-full mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Lease Amendments</h1>
            <p className="text-gray-600">
              Manage and track all lease amendments across your properties
            </p>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Total Amendments</span>
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold">{totalAmendments}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">In Progress</span>
                <TrendingUp className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold">{inProgressCount}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Executed</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{executedCount}</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Avg. Time</span>
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <p className="text-2xl font-bold">12d</p>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 mr-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search notices, matters, or recipients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <select className="border border-gray-300 rounded-lg px-4 py-2 mr-2">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Recent Amendments</h2>
                  <p className="text-sm text-gray-600">
                    Track the status and progress of all lease amendments
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                    Upload Lease
                  </button>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                  >
                    <span className="text-lg">+</span>
                    New Amendment
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 ">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Amendment ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Property
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Effective Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAmendments?.map((amendment) => (
                    <tr 
                      key={amendment._id} 
                      onClick={() => handleRowClick(amendment._id)}
                      className="hover:bg-gray-50 cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm">{amendment._id}</td>
                      <td className="px-6 py-4 text-sm">{amendment.amendment_details.amendment_reason}</td>
                      <td className="px-6 py-4 text-sm">{amendment.base_lease_id}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                            amendment.status
                          )}`}
                        >
                          {amendment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(amendment.amendment_details.effective_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle menu click
                          }}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          ⋮
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAmendments?.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-6 text-center text-sm text-gray-500"
                      >
                        No amendments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <CreateAmendmentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          availableLeases={availableLeases}
        />
      </div>
    </DashboardLayout>
  );
};

export default LeaseAmendmentsApp;