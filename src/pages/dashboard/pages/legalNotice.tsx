import React, { useState } from 'react';
import { MoreVertical, Plus } from 'lucide-react';
import { DashboardLayout } from '@/components/layouts';

const LegalNotice = () => {
  const [activeTab, setActiveTab] = useState('sent');

  const stats = [
    { label: 'Total Notices', value: 24, icon: '📄' },
    { label: 'Sent This Month', value: 8, icon: '📤' },
    { label: 'Pending Delivery', value: 3, icon: '⏳' },
    { label: 'Delivered', value: 21, icon: '✓' }
  ];

  const sentNotices = [
    {
      id: 1,
      title: 'Lease Termination Notice',
      subtitle: 'Property Lease - Unit 4B',
      type: 'Termination',
      tenant: 'Sarah Johnson',
      method: 'Email + Certified Mail',
      methodDetail: 'Delivery confirmed via USPS tracking',
      status: 'Delivered',
      statusColor: 'bg-green-100 text-green-700',
      date: '11/21/2024'
    },
    {
      id: 2,
      title: 'Notice to Cure or Quit',
      subtitle: 'Violation - Noise Complaint',
      type: 'Breach',
      tenant: 'Michael Chen',
      method: 'Email',
      methodDetail: '',
      status: 'Sent',
      statusColor: 'bg-blue-100 text-blue-700',
      date: '14/12/2024'
    },
    {
      id: 3,
      title: 'Eviction Notice',
      subtitle: 'Citation - Non 1R 2B',
      type: 'Eviction',
      tenant: 'Emily Rodriguez',
      method: 'Certified Mail',
      methodDetail: 'Expected delivery: Nov 28th at courtofrecord.com',
      status: 'In Transit',
      statusColor: 'bg-yellow-100 text-yellow-700',
      date: '12/01/2024'
    },
    {
      id: 4,
      title: 'Inspection Notice',
      subtitle: 'Renewal Clause - Unit 3B',
      type: 'Inspection',
      tenant: 'David Wilson',
      method: 'Email',
      methodDetail: '',
      status: 'Failed',
      statusColor: 'bg-red-100 text-red-700',
      date: '10/01/2024'
    }
  ];

  return (
    <DashboardLayout>
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="w-full mx-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Legal Notices</h1>
            <p className="text-sm text-gray-500">Generate and manage legal notices for your tenants with AI assistance and delivery tracking</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
              <Plus size={16} />
              Generate New Notice
            </button>
            <button className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-900">
              Access Help Center
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('sent')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'sent'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Sent Notices
              </button>
              <button
                onClick={() => setActiveTab('draft')}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'draft'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Draft Notices
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-sm text-gray-600 mb-4">Track and manage legal notices sent to tenants</p>

            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 rounded-t-lg text-xs font-medium text-gray-600 uppercase tracking-wider">
              <div className="col-span-2">Notice Title</div>
              <div className="col-span-1">Type</div>
              <div className="col-span-2">Tenant</div>
              <div className="col-span-3">Delivery Method</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-2">Sent Date</div>
              <div className="col-span-1">Actions</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-gray-200">
              {sentNotices.map((notice) => (
                <div key={notice.id} className="grid grid-cols-12 gap-4 px-4 py-4 hover:bg-gray-50 transition-colors items-center">
                  <div className="col-span-2">
                    <div className="font-medium text-gray-900 text-sm">{notice.title}</div>
                    <div className="text-xs text-gray-500">{notice.subtitle}</div>
                  </div>
                  <div className="col-span-1">
                    <span className="text-sm text-gray-700">{notice.type}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-900">{notice.tenant}</span>
                  </div>
                  <div className="col-span-3">
                    <div className="text-sm text-gray-900">{notice.method}</div>
                    {notice.methodDetail && (
                      <div className="text-xs text-gray-500">{notice.methodDetail}</div>
                    )}
                  </div>
                  <div className="col-span-1">
                    <span className={`inline-flex px-2 py-1 rounded text-xs font-medium ${notice.statusColor}`}>
                      {notice.status}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sm text-gray-700">{notice.date}</span>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical size={16} className="text-gray-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default LegalNotice;