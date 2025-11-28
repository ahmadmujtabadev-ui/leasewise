/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues } from '@/types/assignments';
import { useAppDispatch } from '@/hooks/hooks';
import { updateUsersDetailsAsync } from '@/services/assignment/asyncThunk';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

const inputBase = 'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
const textAreaBase = 'w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono';

export const DraftStep = () => {
  const dispatch = useAppDispatch();
  const formik = useFormikContext<AssignmentFormValues>();
  const { values, setFieldValue } = formik;
  console.log("values", values)
  const [isSaving, setIsSaving] = useState(false);

  const generateDraftFromClauses = () => {
    if (!Array.isArray(values.clauses)) {
      return 'Error: Clauses data is not in the correct format.';
    }
    if (values.clauses.length === 0) {
      return 'No clauses available. Please complete the Start step first.';
    }
    const sections = values.clauses.map((clause: any, idx: number) => {
      const title = clause.title || `Clause ${idx + 1}`;
      const text = clause.text || '';
      return `${title.toUpperCase()}\n\n${text}`;
    });
    const result = sections.join('\n\n\n\n');
    return result;
  };

  const draftText = React.useMemo(() => {
    if (values.draftText) return values.draftText;
    return generateDraftFromClauses();
  }, [values.clauses, values.draftText]);

  // Save user details to API
  const handleSaveUserDetails = async () => {
    setIsSaving(true);
    try {
      const assignmentId = values.assignmentId || values.baseLease?.leaseId;
      
      if (!assignmentId) {
        console.error('No assignment ID found');
        return;
      }

      const userDetails = {
        assignor: values.assignor,
        assignee: values.assignee,
        landlord: values.landlord,
        ...(values.tenant && { tenant: values.tenant })
      };

      await dispatch(updateUsersDetailsAsync({
        id: assignmentId,
        userDetails,
        draftText: values.draftText
      })).unwrap();

      console.log('User details saved successfully');
    } catch (error) {
      console.error('Failed to save user details:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <div className="col-span-12 xl:col-span-9 space-y-4">
        <div>
          <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
          <p className="text-[13px] text-gray-600 mt-1">
            Two-pane editor with inline diffs coming soon. Use comments to coordinate changes.
          </p>
        </div>

        {(!values.clauses || values.clauses.length === 0) && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
            <p className="text-[12px] text-yellow-800 font-medium">No clauses found!</p>
            <p className="text-[11px] text-yellow-700 mt-1">
              Check the console for debugging information. The mapping function created clauses but they are not reaching Formik.
            </p>
          </div>
        )}

        <textarea
          className={textAreaBase}
          value={draftText}
          onChange={(e) => setFieldValue('draftText', e.target.value)}
          placeholder="Assignment clauses will appear here..."
        />
      </div>

      <aside className="col-span-12 xl:col-span-3 space-y-4">
        {/* User Details Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[14px] font-semibold text-gray-900">User Details</h4>
            <span className="text-[10px] text-gray-500 bg-blue-50 px-2 py-1 rounded">
              From Step 1
            </span>
          </div>
          <p className="text-[11px] text-gray-500 mb-4">
            Review and edit details before saving
          </p>

          {/* Scrollable container for user details */}
          <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4">
            {/* Assignor Details */}
            {values.assignor && (
            <div className="mb-4 pb-4 border-b border-gray-200">
              <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignor</h5>
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Legal Name
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.name || ''}
                    onChange={(e) => setFieldValue('assignor.name', e.target.value)}
                    placeholder="Enter assignor name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.email || ''}
                    onChange={(e) => setFieldValue('assignor.email', e.target.value)}
                    placeholder="assignor@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Address Line
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.addressLine || ''}
                    onChange={(e) => setFieldValue('assignor.addressLine', e.target.value)}
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    City
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.city || ''}
                    onChange={(e) => setFieldValue('assignor.city', e.target.value)}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    State
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.state || ''}
                    onChange={(e) => setFieldValue('assignor.state', e.target.value)}
                    placeholder="NY"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Zip Code
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignor.zipCode || ''}
                    onChange={(e) => setFieldValue('assignor.zipCode', e.target.value)}
                    placeholder="10001"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Assignee Details */}
          {values.assignee && (
            <div className="mb-4 pb-4 border-b border-gray-200">
              <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignee</h5>
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Legal Name
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.legalName || ''}
                    onChange={(e) => setFieldValue('assignee.legalName', e.target.value)}
                    placeholder="Enter assignee name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.email || ''}
                    onChange={(e) => setFieldValue('assignee.email', e.target.value)}
                    placeholder="assignee@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Address Line
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.addressLine || ''}
                    onChange={(e) => setFieldValue('assignee.addressLine', e.target.value)}
                    placeholder="456 Oak Avenue"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    City
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.city || ''}
                    onChange={(e) => setFieldValue('assignee.city', e.target.value)}
                    placeholder="Los Angeles"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    State
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.state || ''}
                    onChange={(e) => setFieldValue('assignee.state', e.target.value)}
                    placeholder="CA"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Zip Code
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.assignee.zipCode || ''}
                    onChange={(e) => setFieldValue('assignee.zipCode', e.target.value)}
                    placeholder="90001"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Landlord Details */}
          {values.landlord && (
            <div className="mb-4 pb-4 border-b border-gray-200">
              <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Landlord</h5>
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Name
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.name || ''}
                    onChange={(e) => setFieldValue('landlord.name', e.target.value)}
                    placeholder="Landlord name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.email || ''}
                    onChange={(e) => setFieldValue('landlord.email', e.target.value)}
                    placeholder="landlord@example.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Address Line
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.addressLine || ''}
                    onChange={(e) => setFieldValue('landlord.addressLine', e.target.value)}
                    placeholder="2336 Madison Avenue"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    City
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.city || ''}
                    onChange={(e) => setFieldValue('landlord.city', e.target.value)}
                    placeholder="Reynoldsburg"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    State
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.state || ''}
                    onChange={(e) => setFieldValue('landlord.state', e.target.value)}
                    placeholder="OH"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Zip Code
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.landlord.zipCode || ''}
                    onChange={(e) => setFieldValue('landlord.zipCode', e.target.value)}
                    placeholder="43004"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tenant Details (conditional) */}
          {values.tenant && (
            <div className="mb-4">
              <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Tenant</h5>
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Name
                  </label>
                  <input
                    className={`${inputBase} text-[13px]`}
                    value={values.tenant.name || ''}
                    onChange={(e) => setFieldValue('tenant.name', e.target.value)}
                    placeholder="Tenant name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    className={`${inputBase} text-[13px]`}
                    value={values.tenant.email || ''}
                    onChange={(e) => setFieldValue('tenant.email', e.target.value)}
                    placeholder="tenant@example.com"
                  />
                </div>
              </div>
            </div>
          )}
          </div>

          {/* Save button - outside scrollable area */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              className="w-full h-9 rounded-md bg-green-600 text-white text-[13px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              onClick={handleSaveUserDetails}
              disabled={isSaving}
            >
              {isSaving ? <LoadingOverlay visible/> : 'Save User Details'}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

// /* eslint-disable @typescript-eslint/no-explicit-any */

// import React, { useState } from 'react';
// import { useFormikContext } from 'formik';
// import { AssignmentFormValues } from '@/types/assignments';
// import { useAppDispatch } from '@/hooks/hooks';
// import { updateUsersDetailsAsync } from '@/services/assignment/asyncThunk';

// const inputBase = 'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
// const textAreaBase = 'w-full min-h-[400px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200 font-mono';

// export const DraftStep = () => {
//   const dispatch = useAppDispatch();
//   const formik = useFormikContext<AssignmentFormValues>();
//   const { values, setFieldValue } = formik;
//   console.log("values 16", values)
//   const [isSaving, setIsSaving] = useState(false);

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
//     if (!Array.isArray(values.clauses)) {
//       return 'Error: Clauses data is not in the correct format.';
//     }
//     if (values.clauses.length === 0) {
//       return 'No clauses available. Please complete the Start step first.';
//     }
//     const sections = values.clauses.map((clause: any, idx: number) => {
//       const title = clause.title || `Clause ${idx + 1}`;
//       const text = clause.text || '';
//       return `${title.toUpperCase()}\n\n${text}`;
//     });
//     const result = sections.join('\n\n\n\n');
//     return result;
//   };

//   const draftText = React.useMemo(() => {
//     if (values.draftText) return values.draftText;
//     return generateDraftFromClauses();
//   }, [values.clauses, values.draftText]);

//   const handleSaveUserDetails = async () => {
//     setIsSaving(true);
//     try {
//       const assignmentId = values.baseLease?.leaseId;
      
//       if (!assignmentId) {
//         console.error('No assignment ID found');
//         return;
//       }

//       const userDetails = {
//         assignor: values.assignor,
//         assignee: values.assignee,
//         landlord: values.landlord,
//         ...(values.tenant && { tenant: values.tenant })
//       };

//       await dispatch(updateUsersDetailsAsync({
//         id: assignmentId,
//         userDetails,
//         draftText: values.draftText
//       })).unwrap();

//       console.log('User details saved successfully');
//     } catch (error) {
//       console.error('Failed to save user details:', error);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div className="grid grid-cols-12 gap-6">
//       <div className="col-span-12 xl:col-span-9 space-y-4">
//         <div>
//           <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
//           <p className="text-[13px] text-gray-600 mt-1">
//             Two-pane editor with inline diffs coming soon. Use comments to coordinate changes.
//           </p>
//         </div>

//         {(!values.clauses || values.clauses.length === 0) && (
//           <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-2">
//             <p className="text-[12px] text-yellow-800 font-medium">No clauses found!</p>
//             <p className="text-[11px] text-yellow-700 mt-1">
//               Check the console for debugging information. The mapping function created clauses but they are not reaching Formik.
//             </p>
//           </div>
//         )}

//         <textarea
//           className={textAreaBase}
//           value={draftText}
//           onChange={(e) => setFieldValue('draftText', e.target.value)}
//           placeholder="Assignment clauses will appear here..."
//         />
//       </div>

//       <aside className="col-span-12 xl:col-span-3 space-y-4">
//         {/* User Details Section */}
//         <div className="rounded-lg border border-gray-200 bg-white p-4">
//           <h4 className="text-[14px] font-semibold text-gray-900 mb-4">User Details</h4>

//           {/* Scrollable container for user details */}
//           <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4">
//             {/* Assignor Details */}
//             {values.assignor && (
//             <div className="mb-4 pb-4 border-b border-gray-200">
//               <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignor</h5>
//               <div className="space-y-2">
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Legal Name
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.name || ''}
//                     onChange={(e) => setFieldValue('assignor.name', e.target.value)}
//                     placeholder="Enter assignor name"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.email || ''}
//                     onChange={(e) => setFieldValue('assignor.email', e.target.value)}
//                     placeholder="assignor@example.com"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Address Line
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.addressLine || ''}
//                     onChange={(e) => setFieldValue('assignor.addressLine', e.target.value)}
//                     placeholder="123 Main Street"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     City
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.city || ''}
//                     onChange={(e) => setFieldValue('assignor.city', e.target.value)}
//                     placeholder="New York"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     State
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.state || ''}
//                     onChange={(e) => setFieldValue('assignor.state', e.target.value)}
//                     placeholder="NY"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Zip Code
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignor.zipCode || ''}
//                     onChange={(e) => setFieldValue('assignor.zipCode', e.target.value)}
//                     placeholder="10001"
//                   />
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Assignee Details */}
//           {values.assignee && (
//             <div className="mb-4 pb-4 border-b border-gray-200">
//               <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Assignee</h5>
//               <div className="space-y-2">
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Legal Name
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.legalName || ''}
//                     onChange={(e) => setFieldValue('assignee.legalName', e.target.value)}
//                     placeholder="Enter assignee name"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.email || ''}
//                     onChange={(e) => setFieldValue('assignee.email', e.target.value)}
//                     placeholder="assignee@example.com"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Address Line
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.addressLine || ''}
//                     onChange={(e) => setFieldValue('assignee.addressLine', e.target.value)}
//                     placeholder="456 Oak Avenue"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     City
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.city || ''}
//                     onChange={(e) => setFieldValue('assignee.city', e.target.value)}
//                     placeholder="Los Angeles"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     State
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.state || ''}
//                     onChange={(e) => setFieldValue('assignee.state', e.target.value)}
//                     placeholder="CA"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Zip Code
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.assignee.zipCode || ''}
//                     onChange={(e) => setFieldValue('assignee.zipCode', e.target.value)}
//                     placeholder="90001"
//                   />
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Landlord Details */}
//           {values.landlord && (
//             <div className="mb-4 pb-4 border-b border-gray-200">
//               <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Landlord</h5>
//               <div className="space-y-2">
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Name
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.name || ''}
//                     onChange={(e) => setFieldValue('landlord.name', e.target.value)}
//                     placeholder="Landlord name"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.email || ''}
//                     onChange={(e) => setFieldValue('landlord.email', e.target.value)}
//                     placeholder="landlord@example.com"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Address Line
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.addressLine || ''}
//                     onChange={(e) => setFieldValue('landlord.addressLine', e.target.value)}
//                     placeholder="2336 Madison Avenue"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     City
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.city || ''}
//                     onChange={(e) => setFieldValue('landlord.city', e.target.value)}
//                     placeholder="Reynoldsburg"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     State
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.state || ''}
//                     onChange={(e) => setFieldValue('landlord.state', e.target.value)}
//                     placeholder="OH"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Zip Code
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.landlord.zipCode || ''}
//                     onChange={(e) => setFieldValue('landlord.zipCode', e.target.value)}
//                     placeholder="43004"
//                   />
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Tenant Details (conditional) */}
//           {values.tenant && (
//             <div className="mb-4">
//               <h5 className="text-[12px] font-semibold text-gray-700 mb-3">Tenant</h5>
//               <div className="space-y-2">
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Name
//                   </label>
//                   <input
//                     className={`${inputBase} text-[13px]`}
//                     value={values.tenant.name || ''}
//                     onChange={(e) => setFieldValue('tenant.name', e.target.value)}
//                     placeholder="Tenant name"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-[10px] font-medium text-gray-500 mb-1 uppercase tracking-wider">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     className={`${inputBase} text-[13px]`}
//                     value={values.tenant.email || ''}
//                     onChange={(e) => setFieldValue('tenant.email', e.target.value)}
//                     placeholder="tenant@example.com"
//                   />
//                 </div>
//               </div>
//             </div>
//           )}
//           </div>

//           {/* Save button - outside scrollable area */}
//           <div className="mt-4 pt-4 border-t border-gray-200">
//             <button
//               type="button"
//               className="w-full h-9 rounded-md bg-green-600 text-white text-[13px] font-medium hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
//               onClick={handleSaveUserDetails}
//               disabled={isSaving}
//             >
//               {isSaving ? 'Saving...' : 'Save User Details'}
//             </button>
//           </div>
//         </div>
//       </aside>
//     </div>
//   );
// };