/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues } from '@/types/assignments';
import { useAppDispatch } from '@/hooks/hooks';
import {
  downloadAssignmentTemplateAsync,
  downloadCertificareAssignmentTemplateAsync,
} from '@/services/assignment/asyncThunk';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

const card = 'rounded-xl border border-gray-200 bg-white';

const formatDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d
    .toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' })
    .split('/')
    .reverse()
    .join('-'); // YYYY-MM-DD
};

const formatDT = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
};

type TimelineItem = {
  id: string;
  title: string;
  at: string;
  actor: string;
  detail?: string;
};

export const ExecutedStep: React.FC<{ onFinish?: () => void }> = ({ onFinish }) => {
  const dispatch = useAppDispatch();
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const ex = values.executed!;
  const signers = values.signature?.signers || [];

  // Separate loading states for each button
  const [documentLoading, setDocumentLoading] = useState(false);
  const [certificateLoading, setCertificateLoading] = useState(false);

  const timeline: TimelineItem[] = React.useMemo(() => {
    const base: TimelineItem[] = (ex.timeline || []) as TimelineItem[];

    const signerEvents: TimelineItem[] = [];

    signers.forEach((s: any) => {
      const actor = s.name || s.role || 'Signer';

      if (s.assignment_generate_time || s.generatedAt) {
        signerEvents.push({
          id: `${s.id || s.role}-generated`,
          title: 'Assignment generated',
          at: s.assignment_generate_time || s.generatedAt,
          actor,
          detail: `Signature link generated for ${s.role}`,
        });
      }

      if (s.assignment_deliver_time || s.sentAt) {
        signerEvents.push({
          id: `${s.id || s.role}-sent`,
          title: 'Assignment delivered',
          at: s.assignment_deliver_time || s.sentAt,
          actor,
          detail: `Signature request sent to ${s.role}`,
        });
      }

      if (s.assignment_sign_time || s.signedAt) {
        signerEvents.push({
          id: `${s.id || s.role}-signed`,
          title: 'Assignment signed',
          at: s.assignment_sign_time || s.signedAt,
          actor,
          detail: `Signed by ${s.role}`,
        });
      }
    });

    const all = [...base, ...signerEvents].filter((t) => t.at);
    const seen = new Map<string, TimelineItem>();

    all.forEach((t) => {
      const timestamp = new Date(t.at).toISOString().split('.')[0];
      const key = `${t.title}|${timestamp}`;
      
      if (!seen.has(key)) {
        seen.set(key, t);
      }
    });

    const deduped = Array.from(seen.values());
    deduped.sort(
      (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
    );

    return deduped;
  }, [ex.timeline, signers]);

  const handleViewDocument = async () => {
    if (!values.assignmentId || documentLoading) return;

    setDocumentLoading(true);
    try {
      const pdfUrl = await dispatch(
        downloadAssignmentTemplateAsync(values.assignmentId)
      ).unwrap() as string;

      setFieldValue('executed.pdfUrl', pdfUrl);

      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error viewing assignment document:', error);
    } finally {
      setDocumentLoading(false);
    }
  };

  const handleViewCertificate = async () => {
    if (!values.assignmentId || certificateLoading) return;

    setCertificateLoading(true);
    try {
      const pdfUrl = await dispatch(
        downloadCertificareAssignmentTemplateAsync(values.assignmentId)
      ).unwrap() as string;

      setFieldValue('executed.certificateUrl', pdfUrl);

      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error viewing completion certificate:', error);
    } finally {
      setCertificateLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Title + Executed pill */}
      <div className={`${card} p-4`}>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-gray-900">Executed Assignment</h3>
            <p className="text-[13px] text-gray-600">
              Download the executed agreement and certificate. Lease version bumped automatically and stored in{' '}
              <span className="font-medium">Lease Folder → Assignments</span>.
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
            {/* Executed assignment PDF */}
            <button
              type="button"
              onClick={handleViewDocument}
              disabled={documentLoading}
              className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 transition-colors ${
                documentLoading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {documentLoading ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  className="text-gray-700 animate-spin"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.25"
                  />
                  <path
                    d="M12 2a10 10 0 0 1 10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
                  <path
                    d="M12 3v12m0 0l-4-4m4 4l4-4M6 19h12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="none"
                  />
                </svg>
              )}
              {documentLoading ? (<LoadingOverlay visible/>) : 'Executed Assignment PDF'}
            </button>

            {/* Completion certificate PDF */}
            <button
              type="button"
              onClick={handleViewCertificate}
              disabled={certificateLoading}
              className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 transition-colors ${
                certificateLoading ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {certificateLoading ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  className="text-gray-700 animate-spin"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.25"
                  />
                  <path
                    d="M12 2a10 10 0 0 1 10 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
                  <path
                    d="M12 2l2.5 5 5.5.5-4 3.8 1.1 5.7L12 14.8 6.9 17l1.1-5.7L4 7.5 9.5 7 12 2z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </svg>
              )}
              {certificateLoading ? (<LoadingOverlay visible/>) : 'Completion Certificate'}
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-start gap-2 text-[14px] text-gray-800">
            <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
              <path
                d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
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
            {timeline.map((t) => (
              <li key={t.id}>
                <div className="text-[14px] font-semibold text-gray-800">{t.title}</div>
                <div className="text-[13px] text-gray-600">
                  {formatDT(t.at)} • {t.actor}
                  {t.detail ? ` — ${t.detail}` : ''}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-gray-200 px-4 py-3 text-[13px] text-gray-500">
          Lease version incremented. View history in{' '}
          <span className="font-medium">Lease Folder → Assignments</span>.
        </div>
      </div>

      {/* Footer actions */}
      {/* <div className="flex justify-end">
        <button
          type="button"
          className="h-10 px-4 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
          onClick={onFinish}
        >
          Finish
        </button>
      </div> */}
    </div>
  );
};

// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React from 'react';
// import { useFormikContext } from 'formik';
// import { AssignmentFormValues } from '@/types/assignments';
// import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
// import {
//   downloadAssignmentTemplateAsync,
//   downloadCertificareAssignmentTemplateAsync,
// } from '@/services/assignment/asyncThunk';

// const card = 'rounded-xl border border-gray-200 bg-white';

// const formatDate = (iso?: string) => {
//   if (!iso) return '';
//   const d = new Date(iso);
//   return d
//     .toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' })
//     .split('/')
//     .reverse()
//     .join('-'); // YYYY-MM-DD
// };

// const formatDT = (iso?: string | null) => {
//   if (!iso) return '';
//   const d = new Date(iso);
//   if (isNaN(d.getTime())) return '';
//   const dd = String(d.getDate()).padStart(2, '0');
//   const mm = String(d.getMonth() + 1).padStart(2, '0');
//   const yyyy = d.getFullYear();
//   const hh = String(d.getHours()).padStart(2, '0');
//   const mi = String(d.getMinutes()).padStart(2, '0');
//   const ss = String(d.getSeconds()).padStart(2, '0');
//   return `${dd}/${mm}/${yyyy}, ${hh}:${mi}:${ss}`;
// };

// type TimelineItem = {
//   id: string;
//   title: string;
//   at: string;
//   actor: string;
//   detail?: string;
// };

// export const ExecutedStep: React.FC<{ onFinish?: () => void }> = ({ onFinish }) => {
//   const dispatch = useAppDispatch();
//   const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
//   const ex = values.executed!;
//   const signers = values.signature?.signers || [];

//   const { documentLoading, certificateLoading } = useAppSelector(
//     (state) => state.assignment
//   );

//   const timeline: TimelineItem[] = React.useMemo(() => {
//     const base: TimelineItem[] = (ex.timeline || []) as TimelineItem[];

//     const signerEvents: TimelineItem[] = [];

//     signers.forEach((s: any) => {
//       const actor = s.name || s.role || 'Signer';

//       if (s.assignment_generate_time || s.generatedAt) {
//         signerEvents.push({
//           id: `${s.id || s.role}-generated`,
//           title: 'Assignment generated',
//           at: s.assignment_generate_time || s.generatedAt,
//           actor,
//           detail: `Signature link generated for ${s.role}`,
//         });
//       }

//       if (s.assignment_deliver_time || s.sentAt) {
//         signerEvents.push({
//           id: `${s.id || s.role}-sent`,
//           title: 'Assignment delivered',
//           at: s.assignment_deliver_time || s.sentAt,
//           actor,
//           detail: `Signature request sent to ${s.role}`,
//         });
//       }

//       if (s.assignment_sign_time || s.signedAt) {
//         signerEvents.push({
//           id: `${s.id || s.role}-signed`,
//           title: 'Assignment signed',
//           at: s.assignment_sign_time || s.signedAt,
//           actor,
//           detail: `Signed by ${s.role}`,
//         });
//       }
//     });

//     const all = [...base, ...signerEvents].filter((t) => t.at);
//     const seen = new Map<string, TimelineItem>();

//     all.forEach((t) => {
//       const timestamp = new Date(t.at).toISOString().split('.')[0];
//       const key = `${t.title}|${timestamp}`;
      
//       if (!seen.has(key)) {
//         seen.set(key, t);
//       }
//     });

//     const deduped = Array.from(seen.values());
//     deduped.sort(
//       (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
//     );

//     return deduped;
//   }, [ex.timeline, signers]);

//   const handleViewDocument = async () => {
//     if (!values.assignmentId || documentLoading) return;

//     try {
//       const pdfUrl = await dispatch(
//         downloadAssignmentTemplateAsync(values.assignmentId)
//       ).unwrap() as string;

//       setFieldValue('executed.pdfUrl', pdfUrl);

//       window.open(pdfUrl, '_blank', 'noopener,noreferrer');
//     } catch (error) {
//       console.error('Error viewing assignment document:', error);
//     }
//   };

//   const handleViewCertificate = async () => {
//     if (!values.assignmentId || certificateLoading) return;

//     try {
//       // Thunk returns a URL string, not a Blob
//       const pdfUrl = await dispatch(
//         downloadCertificareAssignmentTemplateAsync(values.assignmentId)
//       ).unwrap() as string;

//       setFieldValue('executed.certificateUrl', pdfUrl);

//       window.open(pdfUrl, '_blank', 'noopener,noreferrer');
//     } catch (error) {
//       console.error('Error viewing completion certificate:', error);
//     }
//   };

//   return (
//     <div className="space-y-4">
//       {/* Title + Executed pill */}
//       <div className={`${card} p-4`}>
//         <div className="flex items-start justify-between">
//           <div>
//             <h3 className="text-[16px] font-semibold text-gray-900">Executed Assignment</h3>
//             <p className="text-[13px] text-gray-600">
//               Download the executed agreement and certificate. Lease version bumped automatically and stored in{' '}
//               <span className="font-medium">Lease Folder → Assignments</span>.
//             </p>
//           </div>
//           <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
//             Executed
//           </span>
//         </div>
//       </div>

//       {/* Downloads + notes */}
//       <div className={`${card} p-0`}>
//         <div className="p-3 border-b border-gray-200">
//           <div className="flex flex-wrap gap-2">
//             {/* Executed assignment PDF */}
//             <button
//               type="button"
//               onClick={handleViewDocument}
//               disabled={documentLoading}
//               className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 ${
//                 documentLoading ? 'opacity-60 cursor-not-allowed' : ''
//               }`}
//             >
//               <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
//                 <path
//                   d="M12 3v12m0 0l-4-4m4 4l4-4M6 19h12"
//                   stroke="currentColor"
//                   strokeWidth="1.6"
//                   fill="none"
//                 />
//               </svg>
//               {documentLoading ? 'Preparing PDF…' : 'Executed Assignment PDF'}
//             </button>

//             {/* Completion certificate PDF */}
//             <button
//               type="button"
//               onClick={handleViewCertificate}
//               disabled={certificateLoading}
//               className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[14px] hover:bg-gray-50 ${
//                 certificateLoading ? 'opacity-60 cursor-not-allowed' : ''
//               }`}
//             >
//               <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-700">
//                 <path
//                   d="M12 2l2.5 5 5.5.5-4 3.8 1.1 5.7L12 14.8 6.9 17l1.1-5.7L4 7.5 9.5 7 12 2z"
//                   stroke="currentColor"
//                   strokeWidth="1.2"
//                   fill="none"
//                 />
//               </svg>
//               {certificateLoading ? 'Preparing Certificate…' : 'Completion Certificate'}
//             </button>
//           </div>
//         </div>

//         <div className="p-4">
//           <div className="flex items-start gap-2 text-[14px] text-gray-800">
//             <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
//               <path
//                 d="M7 3v3M17 3v3M3 9h18M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"
//                 stroke="currentColor"
//                 strokeWidth="1.4"
//               />
//             </svg>
//             <span>
//               <span className="text-gray-700">Responsibility Transfer Date:</span>{' '}
//               <span className="font-medium">{formatDate(ex.responsibilityTransferDate)}</span>
//             </span>
//           </div>

//           <div className="mt-2 flex items-start gap-2 text-[14px] text-gray-800">
//             <svg width="16" height="16" viewBox="0 0 24 24" className="mt-0.5 text-blue-600">
//               <path d="M4 7h16M4 12h10M4 17h16" stroke="currentColor" strokeWidth="1.4" />
//             </svg>
//             <span>
//               <span className="text-gray-700">Notice Addresses Updated For All Parties.</span>
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Timeline & Audit */}
//       <div className={`${card} p-0`}>
//         <div className="px-4 py-3 border-b border-gray-200 text-[14px] font-medium text-gray-900">
//           Timeline &amp; Audit
//         </div>
//         <div className="p-4">
//           <ul className="space-y-2">
//             {timeline.map((t) => (
//               <li key={t.id}>
//                 <div className="text-[14px] font-semibold text-gray-800">{t.title}</div>
//                 <div className="text-[13px] text-gray-600">
//                   {formatDT(t.at)} • {t.actor}
//                   {t.detail ? ` — ${t.detail}` : ''}
//                 </div>
//               </li>
//             ))}
//           </ul>
//         </div>
//         <div className="border-t border-gray-200 px-4 py-3 text-[13px] text-gray-500">
//           Lease version incremented. View history in{' '}
//           <span className="font-medium">Lease Folder → Assignments</span>.
//         </div>
//       </div>

//       {/* Footer actions */}
//       {/* <div className="flex justify-end">
//         <button
//           type="button"
//           className="h-10 px-4 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
//           onClick={onFinish}
//         >
//           Finish
//         </button>
//       </div> */}
//     </div>
//   );
// };