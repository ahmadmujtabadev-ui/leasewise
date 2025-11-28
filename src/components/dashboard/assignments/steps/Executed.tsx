// components/dashboard/assignments/steps/ExecutedStep.tsx
import React from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues } from '@/types/assignments';
import Link from 'next/link';

const card = 'rounded-xl border border-gray-200 bg-white';

const formatDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' })
    .split('/')
    .reverse()
    .join('-'); // YYYY-MM-DD
};

// const formatDT = (iso: string) => {
//   const d = new Date(iso);
//   const dd = String(d.getDate()).padStart(2, '0');
//   const mm = String(d.getMonth() + 1).padStart(2, '0');
//   const yyyy = d.getFullYear();
//   const hh = String(d.getHours()).padStart(2, '0');
//   const mi = String(d.getMinutes()).padStart(2, '0');
//   const ss = String(d.getSeconds()).padStart(2, '0');
//   return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
// };

export const ExecutedStep: React.FC<{ onFinish?: () => void }> = ({ onFinish }) => {
  const { values } = useFormikContext<AssignmentFormValues>();
  const ex = values.executed!;

  return (
    <div className="space-y-4">
      {/* Title + Executed pill */}
      <div className={`${card} p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-gray-900">Executed Assignment</h3>
            <p className="text-[13px] text-gray-600">
              Download the executed agreement and certificate. Lease version bumped automatically and
              stored in <span className="font-medium">Lease Folder → Assignments</span>.
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            Executed
          </span>
        </div>
      </div>

      {/* Downloads + notes */}
      <div className={`${card} p-0`}>
        <div className="p-3 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            <Link
              href={ex.pdfUrl || '#'}
              target="_blank"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
                <path d="M12 3v12m0 0l-4-4m4 4l4-4M6 19h12" stroke="currentColor" strokeWidth="1.6" fill="none" />
              </svg>
              Executed Assignment PDF
            </Link>

            <Link
              href={ex.certificateUrl || '#'}
              target="_blank"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
                <path d="M12 2l2.5 5 5.5.5-4 3.8 1.1 5.7L12 14.8 6.9 17l1.1-5.7L4 7.5 9.5 7 12 2z" stroke="currentColor" strokeWidth="1.2" fill="none" />
              </svg>
              Completion Certificate
            </Link>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-start gap-2 text-[14px] text-gray-800">
            <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
              <path d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>
              <span className="text-gray-700">Responsibility Transfer Date:</span>{' '}
              <span className="font-medium">{formatDate(ex.responsibilityTransferDate)}</span>
            </span>
          </div>

          <div className="mt-2 flex items-start gap-2 text-[14px] text-gray-800">
            <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
              <path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>
              <span className="text-gray-700">Notice Addresses Updated For All Parties.</span>
            </span>
          </div>
        </div>
      </div>

      {/* Timeline & Audit */}
      <div className={`${card} p-0`}>
        <div className="px-4 py-3 border-b border-gray-200 text-[14px] font-medium text-gray-900">
          Timeline &amp; Audit
        </div>
        <div className="p-4">
          <ul className="space-y-2">
            {ex.timeline.map((t) => (
              <li key={t.id}>
                <div className="text-[14px] font-semibold text-gray-800">{t.title}</div>
                {/* <div className="text-[13px] text-gray-600">
                  {formatDT(t.at)} • {t.actor}
                  {t.detail ? ` — ${t.detail}` : ''}
                </div> */}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-gray-200 px-4 py-3 text-[13px] text-gray-500">
          Lease version incremented. View history in <span className="font-medium">Lease Folder → Assignments</span>.
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex justify-end">
        <button
          type="button"
          className="h-10 px-4 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
          onClick={onFinish}
        >
          Finish
        </button>
      </div>
    </div>
  );
};
