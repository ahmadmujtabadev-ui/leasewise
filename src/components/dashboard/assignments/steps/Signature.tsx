// components/dashboard/assignments/steps/SignatureStep.tsx
import React from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues, Signer, SignerStatus } from '@/types/assignments';
import Link from 'next/link';

const card = 'rounded-xl border border-gray-200 bg-white';
const rowBox = 'rounded-lg border border-gray-200 bg-white';
const pill = {
  signed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  sent: 'bg-blue-50 text-blue-700 border border-blue-200',
};
const headerBadge =
  'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200';

export const SignatureStep: React.FC = () => {
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const sig = values.signature!;

  const sendForSignature = (id: string) => {
    const updated = sig.signers.map((s) =>
      s.id === id ? { ...s, status: 'sent' as SignerStatus, sentAt: new Date().toISOString() } : s
    );
    setFieldValue('signature.signers', updated);
    setFieldValue('signature.state', 'in_progress');
  };

  // handy dev action if you want to simulate completion
  const markSigned = (id: string) => {
    const updated = sig.signers.map((s) =>
      s.id === id ? { ...s, status: 'signed' as SignerStatus, signedAt: new Date().toISOString() } : s
    );
    setFieldValue('signature.signers', updated);
    if (updated.every((s) => s.status === 'signed')) {
      setFieldValue('signature.state', 'ready');
    }
  };

  const addSigner = () => {
    const n: Signer = {
      id: `s${Date.now()}`,
      name: '',
      email: '',
      role: 'cc',
      status: 'pending',
    };
    setFieldValue('signature.signers', [...sig.signers, n]);
  };

  const waitingOnLandlord =
    sig.signers.some((s) => s.role === 'landlord' && s.status !== 'signed');

  const canExecute = sig.signers.length > 0 && sig.signers.every((s) => s.status === 'signed');

  return (
    <div className="space-y-4">
      {/* Title bar */}
      <div className={`${card} p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
            <p className="text-[13px] text-gray-600">
              Configure signers, CCs, reminders, and anchor locations. Consent is required before execution if the
              clause mandates it.
            </p>
          </div>
          {waitingOnLandlord && (
            <span className={headerBadge}>Waiting on Landlord</span>
          )}
        </div>
      </div>

      {/* Signers */}
      <div className={`${card} p-0`}>
        <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
            <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0" stroke="currentColor" strokeWidth="1.6" fill="none"/>
          </svg>
          <span className="text-[14px] font-medium text-gray-900">Signers</span>
        </div>

        <div className="p-3 space-y-3">
          {sig.signers.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-3 py-3 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <div className="text-[14px] font-semibold text-gray-900">{s.name || '—'}</div>
                <div className="text-[13px] text-gray-600">{s.email || '—'}</div>
                <div className="text-[12px] text-gray-500">Role: {s.role}</div>
              </div>

              <div className="flex items-center gap-2">
                {s.status === 'signed' && (
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}>Signed</span>
                )}
                {s.status === 'pending' && (
                  <>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}>Pending</span>
                    <button
                      type="button"
                      onClick={() => sendForSignature(s.id)}
                      className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700"
                    >
                      Send for Signature
                    </button>
                  </>
                )}
                {s.status === 'sent' && (
                  <>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}>Sent</span>
                    {/* Dev helper: simulate completion */}
                    <button
                      type="button"
                      onClick={() => markSigned(s.id)}
                      className="h-8 px-3 rounded-md border border-gray-300 bg-white text-[12px] hover:bg-gray-50"
                    >
                      Mark Signed
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addSigner}
            className="h-9 px-3 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
          >
            Add Signer
          </button>
        </div>
      </div>

      {/* Document Preview */}
      <div className={`${card} p-0`}>
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="text-[14px] font-medium text-gray-900">Document Preview</div>
          <div className="text-[13px] text-gray-600">
            Review the final document before sending it for signature.
          </div>
        </div>
        <div className="p-3">
          <Link
            href={sig.documentUrl || '#'}
            target="_blank"
            className="inline-flex items-center gap-2 h-10 px-3 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
              <path d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
            </svg>
            View Document
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-gray-500">
          Status timeline: Sent → Viewed → Partially signed → Executed.
        </p>
        <button
          type="button"
          disabled={!canExecute}
          className={`h-10 px-4 rounded-md text-[14px] ${
            canExecute ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-300 text-white cursor-not-allowed'
          }`}
          onClick={() => {
            // trigger execution flow
          }}
        >
          Execute
        </button>
      </div>
    </div>
  );
};
