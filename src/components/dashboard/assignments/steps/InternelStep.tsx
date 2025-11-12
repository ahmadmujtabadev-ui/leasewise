// components/dashboard/assignments/steps/InternalReviewStep.tsx
import React from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues, ClauseStatus } from '@/types/assignments';

const card = 'rounded-xl  bg-white';
const pill = {
  approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
};

const fmtDue = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `Due ${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

export const InternalReviewStep: React.FC = () => {
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const review = values.internalReview!;

  const markApproved = (id: string) => {
    const updated = review.clauses.map(c =>
      c.id === id ? { ...c, status: 'approved' as ClauseStatus } : c
    );
    setFieldValue('internalReview.clauses', updated);

    // if all approved, flip parent status
    if (updated.every(c => c.status === 'approved')) {
      setFieldValue('internalReview.status', 'approved');
    }
  };

  const approveAll = () => {
    setFieldValue(
      'internalReview.clauses',
      review.clauses.map(c => ({ ...c, status: 'approved' as ClauseStatus }))
    );
    setFieldValue('internalReview.status', 'approved');
  };

  const headerStatus =
    review.status === 'approved' ? (
      <span className="ml-auto inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        Approved
      </span>
    ) : (
      <span className="ml-auto inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
        In Internal Review
      </span>
    );

  return (
    <div className={`${card} p-0  overflow-hidden`}>
      {/* Section header with status pill on right */}
      <div className="flex items-center gap-1 px-1 py-1 bg-white">
        <h3 className="text-[16px] font-semibold text-gray-900">Internal Review</h3>
        {headerStatus}
      </div>

      {/* Body */}
      <div className="p-2 space-y-0">
        {review.clauses.map((c, idx) => (
          <div key={c.id} className="border border-gray-200 bg-blue-50/40">
            <div className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="font-medium text-gray-900">Clause # {idx + 1}</div>
                <div className="mt-1 flex items-center gap-2 text-[12px] text-gray-600">
                  <svg width="14" height="14" viewBox="0 0 24 24" className="text-gray-400">
                    <path d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                      stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                  <span>{fmtDue(c.dueAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {c.status === 'approved' ? (
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${pill.approved}`}>
                    Approved
                  </span>
                ) : (
                  <>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}>
                      Pending
                    </span>
                    <button
                      type="button"
                      onClick={() => markApproved(c.id)}
                      className="h-8 px-3 rounded-md bg-blue-600 text-white text-[13px] hover:bg-blue-700"
                    >
                      Mark Approved
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="border-t border-gray-200 pt-3 text-[13px] text-gray-500">
          History updates in Timeline &amp; Audit automatically once approvals are logged.
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={approveAll}
            className="h-10 px-4 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
};
