/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DashboardLayout } from '@/components/layouts';
import { useRouter } from 'next/router';
import { getAssignmentsAsync } from '@/services/assignment/asyncThunk';
import { AssignmentRow, AssignmentStatus } from '@/types/assignments';
import { mapAssignmentsToRows } from '@/utils/mappers/assignments';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

const tone: Record<AssignmentStatus, string> = {
  Draft: 'bg-gray-50 text-gray-700 border border-gray-200',
  'In Internal Review': 'bg-blue-50 text-blue-700 border border-blue-200',
  'Signature Pending': 'bg-amber-50 text-amber-700 border border-amber-200',
  Executed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const StatusPill = ({ status }: { status: AssignmentStatus }) => (
  <span className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-medium ${tone[status]}`}>
    {status}
  </span>
);

const Magnifier = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-gray-400">
    <path
      d="M21 21l-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-gray-400">
    <path
      d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const Kebab = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" className="text-gray-600">
    <circle cx="12" cy="5" r="1.8" fill="currentColor" />
    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    <circle cx="12" cy="19" r="1.8" fill="currentColor" />
  </svg>
);

const AssignmentsIndexPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { list, listLoading, listError, details, detailsLoading } = useSelector(
    (state: any) => state.assignment
  );
  console.log("list", list)
  const [status, setStatus] = useState('All Status');
  const [q, setQ] = useState('');
  const [range, setRange] = useState('Last 30 days');
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    dispatch(getAssignmentsAsync() as any);
  }, [dispatch]);

  // const isAssignmentMapped = (): boolean => {
  //   if (typeof window === 'undefined') return false;
  //   return localStorage.getItem('assignmentMapped') === 'true';
  // };


  // useEffect(() => {
  //   // runs only on client
  //   const mapped = isAssignmentMapped();
  //   setAssignmentMapped(mapped);
  // }, []);

  const rows = useMemo<AssignmentRow[]>(() => {
    const source = Array.isArray(list) ? list : list?.assignments ?? [];
    return mapAssignmentsToRows(source);
  }, [list]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const days = range === 'Last 7 days' ? 7 : range === 'Last 90 days' ? 90 : 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return rows.filter((r) => {
      const sOk = status === 'All Status' || r.status === (status as AssignmentStatus);
      const qOk =
        !query ||
        r.title.toLowerCase().includes(query) ||
        r.baseLeaseTitle.toLowerCase().includes(query) ||
        r.assigneeName.toLowerCase().includes(query) ||
        r.assigneeEmail.toLowerCase().includes(query);
      const dOk = new Date(r.updatedAt) >= cutoff;
      return sOk && qOk && dOk;
    });
  }, [rows, status, q, range]);

  const handleRowClick = (id: string) => {
    router.push({
      pathname: '/dashboard/pages/assignmentform',
      query: { mode: 'edit', assignmentId: id },
    });
  };

  return (
    <DashboardLayout>
      <div className="w-full border border-gray-300 bg-white p-5 mx-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-semibold leading-7 text-gray-900">Assignments</h2>
            <p className="mt-1 text-[13px] text-gray-600">
              Track tenant assignments, landlord consents, and executed agreements end-to-end.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            {/* <button
              type="button"
              className="h-10 px-3 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
            >
              Upload Lease
            </button> */}
            <button
              type="button"
              onClick={() => {
                // const mapped = isAssignmentMapped(); // checks localStorage

                const mode = "new"; // or 'create' instead of 'new'
                router.push(`/dashboard/pages/assignmentform?mode=${mode}`);
              }}
              className="h-10 px-3 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
            >
              <span className="mr-1">+</span> New Assignment
            </button>

          </div>
        </div>

        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 sm:col-span-3">
              <label className="block text-[12px] text-gray-600 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                <option>All Status</option>
                <option>Draft</option>
                <option>In Internal Review</option>
                <option>Signature Pending</option>
                <option>Executed</option>
                <option>Rejected</option>
              </select>
            </div>

            <div className="col-span-12 sm:col-span-6">
              <label className="block text-[12px] text-gray-600 mb-1">Search</label>
              <div className="relative">
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by property, assignee, title..."
                  className="h-10 w-full rounded-md border border-gray-300 pr-9 pl-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2">
                  <Magnifier />
                </span>
              </div>
            </div>

            <div className="col-span-12 sm:col-span-3">
              <label className="block text-[12px] text-gray-600 mb-1">Date range</label>
              <div className="relative">
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="h-10 w-full appearance-none rounded-md border border-gray-300 pr-9 pl-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
                  <CalendarIcon />
                </span>
              </div>
            </div>
          </div>

          {listError && (
            <div className="mt-3 text-sm text-rose-600">
              {listError}
            </div>
          )}

          <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
            <table className="min-w-full text-[14px]">
              <thead>
                <tr className="bg-gray-50 text-gray-600">
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Base lease</th>
                  <th className="px-4 py-3 text-left font-medium">Assignee</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Updated</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {listLoading && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      <LoadingOverlay visible />
                    </td>
                  </tr>
                )}

                {!listLoading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-500">
                      No assignments found for the selected filters.
                    </td>
                  </tr>
                )}

                {!listLoading &&
                  filtered.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleRowClick(r.id)}
                    >
                      <td className="px-4 py-4">
                        <div className="text-gray-900">{r.title}</div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="text-gray-900">{r.baseLeaseTitle}</div>
                        <div className="text-[12px] text-gray-500">{r.baseLeaseSub}</div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="text-gray-900">{r.assigneeName}</div>
                        <div className="text-[12px] text-gray-500">{r.assigneeEmail}</div>
                      </td>

                      <td className="px-4 py-4">
                        <StatusPill status={r.status} />
                      </td>

                      <td className="px-4 py-4 text-gray-900">{formatDate(r.updatedAt)}</td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end">
                          <button
                            className="p-1.5 rounded hover:bg-gray-100"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            aria-label="Actions"
                          >
                            <Kebab />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {detailsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-2xl rounded-lg bg-white p-4 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">Assignment details</h3>
                <button
                  className="rounded p-1.5 hover:bg-gray-100"
                  onClick={() => setDetailsOpen(false)}
                >
                  ×
                </button>
              </div>
              {detailsLoading && (
                <LoadingOverlay visible />
              )}
              {!detailsLoading && details && (
                <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap text-[13px] text-gray-800 bg-gray-50 rounded p-3">
                  {JSON.stringify(details, null, 2)}
                </pre>
              )}
              {!detailsLoading && !details && (
                <div className="py-6 text-center text-gray-500">No data</div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AssignmentsIndexPage;
