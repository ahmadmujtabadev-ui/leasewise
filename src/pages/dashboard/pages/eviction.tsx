import { DashboardLayout } from '@/components/layouts';
import React, { useState } from 'react';
import { Search, MoreVertical } from 'lucide-react';

interface Eviction {
  id: string;
  title: string;
  baseLease: string;
  baseLeaseAddress: string;
  grounds: string;
  status: 'In Active Process' | 'In Queue Pending' | 'Unknown';
  cureDeadline: string;
  updated: string;
}

export default function Eviction() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const evictions: Eviction[] = [
    {
      id: '1',
      title: 'Eviction - Jordan Real LLC',
      baseLease: 'Retail Lease - 562 Comodeca St',
      baseLeaseAddress: 'Zero Irvine #, Irvine, CA 92620',
      grounds: 'Non-Payment',
      status: 'In Active Process',
      cureDeadline: '30/01/2024',
      updated: '30/10/2024'
    },
    {
      id: '2',
      title: 'Eviction - Manhattan Gate',
      baseLease: 'Office Lease - 1505 Flowerdale Way',
      baseLeaseAddress: 'West Covina, CA 91792',
      grounds: 'Unauthorized Use',
      status: 'In Queue Pending',
      cureDeadline: '20/01/2024',
      updated: '30/10/2024'
    },
    {
      id: '3',
      title: 'Eviction - Manhattan Gate',
      baseLease: 'Restaurant Lease - 390 West St',
      baseLeaseAddress: 'New York, NY 10014',
      grounds: 'Unknown',
      status: 'In Queue Pending',
      cureDeadline: '15/03/2024',
      updated: '01/01/2024'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Active Process':
        return 'bg-yellow-100 text-yellow-700';
      case 'In Queue Pending':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Evictions</h1>
          <p className="text-sm text-gray-500">
            Manage lease defaults and eviction proceedings
          </p>
        </div>

        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-6">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, tenant, county..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>

          {/* Filter and Button */}
          <div className="flex items-center gap-3 ml-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option>All Status</option>
              <option>In Active Process</option>
              <option>In Queue Pending</option>
              <option>Unknown</option>
            </select>

            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
              + Register Default
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Base Lease
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grounds
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cure Deadline
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Updated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {evictions.map((eviction) => (
                <tr key={eviction.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {eviction.title}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{eviction.baseLease}</div>
                    <div className="text-xs text-gray-500">{eviction.baseLeaseAddress}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{eviction.grounds}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                        eviction.status
                      )}`}
                    >
                      {eviction.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{eviction.cureDeadline}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{eviction.updated}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}