
import React, { useEffect } from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues } from '@/types/assignments';

const inputBase = 'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
const textAreaBase = 'w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono';

export const DraftStep = () => {
  const formik = useFormikContext<AssignmentFormValues>();
  const { values, setFieldValue } = formik;

  // ✅ Comprehensive debugging
  useEffect(() => {
    console.log("🔍 DraftStep mounted/updated");
    console.log("🔍 Full formik object:", formik);
    console.log("🔍 values:", values);
    console.log("🔍 values.clauses:", values.clauses);
    console.log("🔍 clauses is Array?", Array.isArray(values.clauses));
    console.log("🔍 clauses length:", values.clauses?.length);
    console.log("🔍 First clause:", values.clauses?.[0]);
    console.log("🔍 All clauses:", JSON.stringify(values.clauses, null, 2));
  }, [values.clauses, formik]);

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const generateDraftFromClauses = () => {
    console.log("🔍 generateDraftFromClauses called");
    console.log("🔍 values.clauses:", values.clauses);
    
    if (!Array.isArray(values.clauses)) {
      console.log("⚠️ values.clauses is not an array:", typeof values.clauses);
      return 'Error: Clauses data is not in the correct format.';
    }
    
    if (values.clauses.length === 0) {
      console.log("⚠️ Clauses array is empty");
      return 'No clauses available. Please complete the Start step first.';
    }

    const sections = values.clauses.map((clause: any, idx: number) => {
      console.log(`🔍 Processing clause ${idx}:`, clause);
      const title = clause.title || `Clause ${idx + 1}`;
      const text = clause.text || '';
      return `${title.toUpperCase()}\n\n${text}`;
    });

    const result = sections.join('\n\n---\n\n');
    console.log("✅ Generated draft length:", result.length);
    return result;
  };

  // ✅ Generate draft whenever clauses change
  const draftText = React.useMemo(() => {
    if (values.draftText) return values.draftText;
    return generateDraftFromClauses();
  }, [values.clauses, values.draftText]);

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 xl:col-span-9 space-y-4">
        <div>
          <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
          <p className="text-[13px] text-gray-600 mt-1">
            Review and edit the assignment clauses. Variables from the sidebar will be automatically inserted.
          </p>
        </div>

        {/* Enhanced Debug Panel */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <svg width="16" height="16" viewBox="0 0 24 24" className={values.clauses?.length > 0 ? "text-green-600" : "text-red-600"}>
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor" />
            </svg>
            <span className="text-[13px] font-medium text-gray-700">
              Clauses loaded from API: {values.clauses?.length || 0}
            </span>
          </div>
          <p className="text-[12px] text-gray-600 mb-2">
            The content below is generated from the clauses returned by your API.
          </p>
          
          {/* Show warning if no clauses */}
          {(!values.clauses || values.clauses.length === 0) && (
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
              <p className="text-[12px] text-yellow-800 font-medium">⚠️ No clauses found!</p>
              <p className="text-[11px] text-yellow-700 mt-1">
                Check the console for debugging information. The mapping function created {'{clausesArray.length}'} clauses but they're not reaching Formik.
              </p>
            </div>
          )}
          
          {/* Debug info */}
          <details className="mt-2">
            <summary className="text-[11px] text-gray-500 cursor-pointer hover:text-gray-700">
              🔍 Debug Info (Click to expand)
            </summary>
            <div className="mt-2 p-3 bg-white rounded border border-gray-200">
              <p className="text-[10px] text-gray-600 mb-2">
                <strong>Clauses is Array:</strong> {String(Array.isArray(values.clauses))}
              </p>
              <p className="text-[10px] text-gray-600 mb-2">
                <strong>Clauses Length:</strong> {values.clauses?.length || 0}
              </p>
              <pre className="text-[10px] mt-2 p-2 bg-gray-50 rounded overflow-auto max-h-60">
{JSON.stringify({ 
  clausesCount: values.clauses?.length,
  clauses: values.clauses,
  allKeys: Object.keys(values)
}, null, 2)}
              </pre>
            </div>
          </details>
        </div>

        <textarea
          className={textAreaBase}
          value={draftText}
          onChange={(e) => setFieldValue('draftText', e.target.value)}
          placeholder="Assignment clauses will appear here..."
        />

        <div className="text-[12px] text-gray-500">
          Pro tip: Use keyboard shortcuts to format text. Comments and tracked changes coming soon.
        </div>
      </div>

      <aside className="col-span-12 xl:col-span-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4 sticky top-4">
          <h4 className="text-[14px] font-semibold text-gray-900 mb-4">Document Variables</h4>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Assignee Legal Name
              </label>
              <input
                className={inputBase}
                value={values.assignee?.legalName || ''}
                onChange={(e) => setFieldValue('assignee.legalName', e.target.value)}
                placeholder="Enter legal name"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Effective Date
              </label>
              <div className={`${inputBase} bg-gray-50 text-gray-600 flex items-center`}>
                {formatDate(values.assignmentStructure?.effectiveDate) || 'Not set'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Notice Address
              </label>
              <input
                className={inputBase}
                value={values.variables?.noticesAddress || ''}
                onChange={(e) => setFieldValue('variables.noticesAddress', e.target.value)}
                placeholder="123 Commerce Way, Suite 700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Monthly Rent
              </label>
              <div className={`${inputBase} bg-gray-50 text-gray-600`}>
                {values.context?.rent || 'Not set'}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                Security Deposit
              </label>
              <div className={`${inputBase} bg-gray-50 text-gray-600`}>
                {values.context?.deposit || 'Not set'}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              type="button"
              className="w-full h-9 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors"
              onClick={() => {
                console.log("🔄 Refresh button clicked");
                console.log("🔄 Current values.clauses:", values.clauses);
                const updated = generateDraftFromClauses();
                console.log("✅ Setting new draft text, length:", updated.length);
                setFieldValue('draftText', updated);
              }}
            >
              Refresh from Clauses
            </button>
            <p className="text-[11px] text-gray-500 mt-2 text-center">
              Click to reload clauses from API
            </p>
          </div>
        </div> 
      </aside>
    </div>
  );
};


// import React from 'react';
// import { useFormikContext } from 'formik';
// import { AssignmentFormValues } from '@/types/assignments';

// const inputBase = 'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
// const textAreaBase = 'w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono';

// export const DraftStep = () => {
//   const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
//   console.log("values 10 ", values)

//   const formatDate = (iso?: string) => {
//     if (!iso) return '';
//     try {
//       const d = new Date(iso);
//       return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
//     } catch {
//       return '';
//     }
//   };

//   const generateDraftFromClauses = () => {
//     if (!Array.isArray(values.clauses) || values.clauses.length === 0) {
//       return 'No clauses available. Please complete the Start step first.';
//     }

//     const sections = values.clauses.map((clause: any, idx: number) => {
//       const title = clause.title || `Clause ${idx + 1}`;
//       const text = clause.text || '';
//       return `${title.toUpperCase()}\n\n${text}`;
//     });

//     return sections.join('\n\n---\n\n');
//   };

//   const draftText = values.draftText || generateDraftFromClauses();

//   return (
//     <div className="grid grid-cols-12 gap-6">
//       <div className="col-span-12 xl:col-span-9 space-y-4">
//         <div>
//           <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
//           <p className="text-[13px] text-gray-600 mt-1">
//             Review and edit the assignment clauses. Variables from the sidebar will be automatically inserted.
//           </p>
//         </div>

//         <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
//           <div className="flex items-center gap-2 mb-2">
//             <svg width="16" height="16" viewBox="0 0 24 24" className="text-blue-600">
//               <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor" />
//             </svg>
//             <span className="text-[13px] font-medium text-gray-700">
//               Clauses loaded from API: {values.clauses?.length || 0}
//             </span>
//           </div>
//           <p className="text-[12px] text-gray-600">
//             The content below is generated from the clauses returned by your API.
//           </p>
//         </div>

//         <textarea
//           className={textAreaBase}
//           value={draftText}
//           onChange={(e) => setFieldValue('draftText', e.target.value)}
//           placeholder="Assignment clauses will appear here..."
//         />

//         <div className="text-[12px] text-gray-500">
//           Pro tip: Use keyboard shortcuts to format text. Comments and tracked changes coming soon.
//         </div>
//       </div>

//       <aside className="col-span-12 xl:col-span-3">
//         <div className="rounded-lg border border-gray-200 bg-white p-4 sticky top-4">
//           <h4 className="text-[14px] font-semibold text-gray-900 mb-4">Document Variables</h4>

//           <div className="space-y-4">
//             <div>
//               <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
//                 Assignee Legal Name
//               </label>
//               <input
//                 className={inputBase}
//                 value={values.assignee?.legalName || ''}
//                 onChange={(e) => setFieldValue('assignee.legalName', e.target.value)}
//                 placeholder="Enter legal name"
//               />
//             </div>

//             <div>
//               <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
//                 Effective Date
//               </label>
//               <div className={`${inputBase} bg-gray-50 text-gray-600 flex items-center`}>
//                 {formatDate(values.assignmentStructure?.effectiveDate) || 'Not set'}
//               </div>
//             </div>

//             <div>
//               <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
//                 Notice Address
//               </label>
//               <input
//                 className={inputBase}
//                 value={values.variables?.noticesAddress || ''}
//                 onChange={(e) => setFieldValue('variables.noticesAddress', e.target.value)}
//                 placeholder="123 Commerce Way, Suite 700"
//               />
//             </div>

//             <div>
//               <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
//                 Monthly Rent
//               </label>
//               <div className={`${inputBase} bg-gray-50 text-gray-600`}>
//                 {values.context?.rent || 'Not set'}
//               </div>
//             </div>

//             <div>
//               <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
//                 Security Deposit
//               </label>
//               <div className={`${inputBase} bg-gray-50 text-gray-600`}>
//                 {values.context?.deposit || 'Not set'}
//               </div>
//             </div>
//           </div>

//           <div className="mt-6 pt-6 border-t border-gray-200">
//             <button
//               type="button"
//               className="w-full h-9 rounded-md bg-blue-600 text-white text-[13px] font-medium hover:bg-blue-700 transition-colors"
//               onClick={() => {
//                 const updated = generateDraftFromClauses();
//                 setFieldValue('draftText', updated);
//               }}
//             >
//               Refresh from Clauses
//             </button>
//             <p className="text-[11px] text-gray-500 mt-2 text-center">
//               Click to reload clauses from API
//             </p>
//           </div>
//         </div>
//       </aside>
//     </div>
//   );
// };