import React, { useState, useMemo } from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues, Signer, SignerStatus } from '@/types/assignments';
import ls from 'localstorage-slim';
import { API_ENDPOINT } from '@/config';
import { SignatureModal } from '@/components/models/signatureModel';
import { useAppDispatch } from '@/hooks/hooks';
import { downloadAssignmentTemplateAsync } from '@/services/assignment/asyncThunk';
import { LoggedInUser } from '@/services/dashboard/asyncThunk';
import { LoadingOverlay } from '@/components/loaders/overlayloader';

const card = 'rounded-xl border border-gray-200 bg-white';
const pill = {
  signed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  sent: 'bg-blue-50 text-blue-700 border border-blue-200',
};
const headerBadge =
  'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200';

interface SignatureStepProps {
  loggedInUser?: LoggedInUser | null;
}

export const SignatureStep: React.FC<SignatureStepProps> = ({ loggedInUser }) => {
  const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
  const [isDownloading, setIsDownloading] = useState(false);
  
  const sig = values.signature;
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSigner, setSelectedSigner] = useState<Signer | null>(null);
  const dispatch = useAppDispatch();

  // Get logged-in user's email
  const loggedInUserEmail = useMemo(() => {
    const email = loggedInUser?.email?.toLowerCase()?.trim() || '';
    return email;
  }, [loggedInUser]);

  const canUserActOnSigner = (signer: Signer): boolean => {
    if (!loggedInUserEmail || !signer.email) {
      return false;
    }
    const signerEmail = signer.email.toLowerCase().trim();
    const matches = signerEmail === loggedInUserEmail;
    console.log("🔍 Email match check:", { 
      signerEmail, 
      loggedInUserEmail, 
      matches 
    });
    return matches;
  };

  const handleViewDocument = async () => {
    if (!values.assignmentId) {
      console.error("Missing assignmentId for document download");
      return;
    }

    setIsDownloading(true);
    try {
      const result = await dispatch(
        downloadAssignmentTemplateAsync(values.assignmentId)
      ).unwrap();

      let blob: Blob;
      
      if (result && typeof result === 'object' && 'size' in result && 'type' in result) {
        blob = result as Blob;
      } else if (typeof result === 'string') {
        const response = await fetch(result);
        blob = await response.blob();
      } else {
        console.error("Unexpected response format:", result);
        return;
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `assignment-${values.assignmentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading document:", error);
      alert("Failed to download document. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const sendForSignature = async (signatureData: { 
    sign_type: string; 
    sign_text?: string; 
    signature_img?: File 
  }) => {
    if (!selectedSigner) return;
    
    try {
      const formData = new FormData();
      formData.append('sign_type', signatureData.sign_type);
      
      if (signatureData.sign_type === 'text' && signatureData.sign_text) {
        formData.append('sign_text', signatureData.sign_text);
      } else if (signatureData.signature_img) {
        formData.append('signature_img', signatureData.signature_img);
      }
      
      const token = ls.get<string>('access_token', { decrypt: true });
      const response = await fetch(
        `${API_ENDPOINT}/assignment/add_sign/${values.assignmentId}`,
        {
          method: 'PUT',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formData,
        }
      );
      
      if (response.ok) {
        const updated = sig.signers.map((s) =>
          s.id === selectedSigner.id
            ? {
                ...s,
                status: 'signed' as SignerStatus,
                signed: true,
                sentAt: new Date().toISOString(),
                signedAt: new Date().toISOString(),
              }
            : s
        );
        setFieldValue('signature.signers', updated);
        
        if (updated.every((s) => s.status === 'signed' || s.signed === true)) {
          setFieldValue('signature.state', 'ready');
        } else {
          setFieldValue('signature.state', 'in_progress');
        }
        
        setModalOpen(false);
        setSelectedSigner(null);
      } else {
        console.error('Failed to send signature');
      }
    } catch (error) {
      console.error('Error sending signature:', error);
    }
  };

  const openSignatureModal = (signer: Signer) => {
    if (!canUserActOnSigner(signer)) {
      alert('You can only sign for yourself.');
      return;
    }
    
    setSelectedSigner(signer);
    setModalOpen(true);
  };

  const markSigned = (id: string) => {
    const updated = sig.signers.map((s) =>
      s.id === id
        ? {
            ...s,
            status: 'signed' as SignerStatus,
            signed: true,
            signedAt: new Date().toISOString(),
          }
        : s
    );
    setFieldValue('signature.signers', updated);
    
    if (updated.every((s) => s.status === 'signed' || s.signed === true)) {
      setFieldValue('signature.state', 'ready');
    }
  };

  const waitingOnLandlord = sig.signers.some(
    (s) => s.role === 'landlord' && !(s.status === 'signed' || s.signed === true)
  );

  // const 4canExecute =
  //   sig.signers.length > 0 &&
  //   sig.signers.every((s) => s.status === 'signed' || s.signed === true);

  return (
    <>
      <div className="space-y-4">
        <div className={`${card} p-4`}>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
              <p className="text-[13px] text-gray-600">
                Configure signers, CCs, reminders, and anchor locations. Consent is required before
                execution if the clause mandates it.
              </p>
            </div>
            {waitingOnLandlord && (
              <span className={headerBadge}>Waiting on Landlord</span>
            )}
          </div>
        </div>

        <div className={`${card} p-0`}>
          <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
              <path
                d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0"
                stroke="currentColor"
                strokeWidth="1.6"
                fill="none"
              />
            </svg>
            <span className="text-[14px] font-medium text-gray-900">Signers</span>
          </div>

          <div className="p-3 space-y-3">
            {sig.signers.map((s) => {
              const isSigned = s.status === 'signed' || s.signed === true;
              const isPending = (s.status === 'Pending' || s.status === 'pending') && !isSigned;
              const isSent = s.status === 'sent' && !isSigned;
              const isCurrentUser = canUserActOnSigner(s);

              console.log('Signer:', s.name, {
                status: s.status,
                signed: s.signed,
                isPending,
                isSent,
                isSigned,
                isCurrentUser,
                loggedInEmail: loggedInUserEmail,
                signerEmail: s.email?.toLowerCase()
              });

              return (
                <div
                  key={s.id}
                  className={`flex items-center justify-between px-3 py-3 rounded-lg border ${
                    isCurrentUser 
                      ? 'bg-blue-50 border-blue-200' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-[14px] font-semibold text-gray-900">
                        {s.name || '—'}
                      </div>
                      {isCurrentUser && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] text-gray-600">
                      {s.email || '—'}
                    </div>
                    <div className="text-[12px] text-gray-500">Role: {s.role}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSigned && (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}
                      >
                        Signed
                      </span>
                    )}

                    {isPending && isCurrentUser && (
                      <>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}
                        >
                          Pending
                        </span>
                        <button
                          type="button"
                          onClick={() => openSignatureModal(s)}
                          className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700 font-medium"
                        >
                          Sign Now
                        </button>
                      </>
                    )}

                    {isPending && !isCurrentUser && (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}
                      >
                        Waiting for {s.name}
                      </span>
                    )}

                    {isSent && isCurrentUser && (
                      <>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}
                        >
                          Sent
                        </span>
                        <button
                          type="button"
                          onClick={() => markSigned(s.id)}
                          className="h-8 px-3 rounded-md border border-gray-300 bg-white text-[12px] hover:bg-gray-50"
                        >
                          Mark Signed
                        </button>
                      </>
                    )}

                    {isSent && !isCurrentUser && (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}
                      >
                        Sent to {s.name}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`${card} p-0`}>
          <div className="px-4 py-3 border-b border-gray-200">
            <div className="text-[14px] font-medium text-gray-900">Document Preview</div>
            <div className="text-[13px] text-gray-600">
              Review the final document before sending it for signature.
            </div>
          </div>
          <div className="p-3">
            <button
              type="button"
              onClick={handleViewDocument}
              disabled={isDownloading}
              className={`inline-flex items-center gap-2 h-10 px-3 rounded-md border text-[14px] ${
                isDownloading
                  ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'border-gray-300 bg-white hover:bg-gray-50'
              }`}
            >
              {isDownloading ? (
         <LoadingOverlay visible/>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
                    <path
                      d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                    />
                    <path
                      d="M12 11v6m-3-3l3 3 3-3"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      fill="none"
                    />
                  </svg>
                  Download 
                </>
              )}
            </button>
          </div>
        </div>

        {/* <div className="flex items-center justify-between">
          <p className="text-[13px] text-gray-500">
            Status timeline: Sent → Viewed → Partially signed → Executed.
          </p>
          <button
            type="button"
            disabled={!canExecute}
            className={`h-10 px-4 rounded-md text-[14px] ${
              canExecute
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-white cursor-not-allowed'
            }`}
            onClick={() => {}}
          >
            Execute
          </button>
        </div> */}
      </div>

      {selectedSigner && (
        <SignatureModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setSelectedSigner(null);
          }}
          signer={selectedSigner}
          onSubmit={sendForSignature}
        />
      )}
    </>
  );
};

// import React, { useState } from 'react';
// import { useFormikContext } from 'formik';
// import { AssignmentFormValues, Signer, SignerStatus } from '@/types/assignments';
// import ls from 'localstorage-slim';
// import { API_ENDPOINT } from '@/config';
// import { SignatureModal } from '@/components/models/signatureModel';
// import { useAppDispatch } from '@/hooks/hooks';
// import { downloadAssignmentTemplateAsync } from '@/services/assignment/asyncThunk';

// const card = 'rounded-xl border border-gray-200 bg-white';
// const pill = {
//   signed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
//   pending: 'bg-amber-50 text-amber-700 border border-amber-200',
//   sent: 'bg-blue-50 text-blue-700 border border-blue-200',
// };
// const headerBadge =
//   'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200';

// export const SignatureStep: React.FC = () => {
//   const { values, setFieldValue } = useFormikContext<AssignmentFormValues>();
//   console.log("values 21", values)
//   const sig = values.signature;
//   const [modalOpen, setModalOpen] = useState(false);
//   const [selectedSigner, setSelectedSigner] = useState<Signer | null>(null);
//   const dispatch = useAppDispatch();

//   const handleViewDocument = async () => {
//     if (!values.assignmentId) {
//       console.error("Missing assignmentId for document download");
//       return;
//     }

//     try {
//       const blob = await dispatch(
//         downloadAssignmentTemplateAsync(values.assignmentId)
//       ).unwrap();

//       const url = window.URL.createObjectURL(blob);
//       window.open(url, "_blank");
//     } catch (error) {
//       console.error("Error viewing document:", error);
//     }
//   };  
  
//   const sendForSignature = async (signatureData: { sign_type: string; sign_text?: string; signature_img?: File }) => {
//     if (!selectedSigner) return;
//     try {
//       const formData = new FormData();
//       formData.append('sign_type', signatureData.sign_type);
//       if (signatureData.sign_type === 'text' && signatureData.sign_text) {
//         formData.append('sign_text', signatureData.sign_text);
//       } else if (signatureData.signature_img) {
//         formData.append('signature_img', signatureData.signature_img);
//       }
//       const token = ls.get<string>('access_token', { decrypt: true });
//       const response = await fetch(
//         `${API_ENDPOINT}/assignment/add_sign/${values.assignmentId}`,
//         {
//           method: 'PUT',
//           headers: token ? { Authorization: `Bearer ${token}` } : undefined,
//           body: formData,
//         }
//       );
//       if (response.ok) {
//         const updated = sig.signers.map((s) =>
//           s.id === selectedSigner.id
//             ? {
//                 ...s,
//                 status: 'sent' as SignerStatus,
//                 signed: false,
//                 sentAt: new Date().toISOString(),
//               }
//             : s
//         );
//         setFieldValue('signature.signers', updated);
//         setFieldValue('signature.state', 'in_progress');
//         setModalOpen(false);
//         setSelectedSigner(null);
//       } else {
//         console.error('Failed to send signature');
//       }
//     } catch (error) {
//       console.error('Error sending signature:', error);
//     }
//   };

//   const openSignatureModal = (signer: Signer) => {
//     setSelectedSigner(signer);
//     setModalOpen(true);
//   };

//   const markSigned = (id: string) => {
//     const updated = sig.signers.map((s) =>
//       s.id === id
//         ? {
//             ...s,
//             status: 'signed' as SignerStatus,
//             signed: true,
//             signedAt: new Date().toISOString(),
//           }
//         : s
//     );
//     setFieldValue('signature.signers', updated);
//     if (updated.every((s) => s.status === 'signed' || s.signed === true)) {
//       setFieldValue('signature.state', 'ready');
//     }
//   };

//   const waitingOnLandlord = sig.signers.some(
//     (s) => s.role === 'landlord' && !(s.status === 'signed' || s.signed === true)
//   );

//   const canExecute =
//     sig.signers.length > 0 &&
//     sig.signers.every((s) => s.status === 'signed' || s.signed === true);

//   return (
//     <>
//       <div className="space-y-4">
//         <div className={`${card} p-4`}>
//           <div className="flex items-start justify-between">
//             <div>
//               <h3 className="text-[16px] font-semibold text-gray-900">Signature Setup</h3>
//               <p className="text-[13px] text-gray-600">
//                 Configure signers, CCs, reminders, and anchor locations. Consent is required before
//                 execution if the clause mandates it.
//               </p>
//             </div>
//             {waitingOnLandlord && (
//               <span className={headerBadge}>Waiting on Landlord</span>
//             )}
//           </div>
//         </div>

//         <div className={`${card} p-0`}>
//           <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2">
//             <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
//               <path
//                 d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 21a8 8 0 10-16 0"
//                 stroke="currentColor"
//                 strokeWidth="1.6"
//                 fill="none"
//               />
//             </svg>
//             <span className="text-[14px] font-medium text-gray-900">Signers</span>
//           </div>

//           <div className="p-3 space-y-3">
//             {sig.signers.map((s) => {
//               const isSigned = s.status === 'signed' || s.signed === true;
//               const isPending = s.status === 'Pending' && !isSigned;
//               const isSent = s.status === 'sent' && !isSigned;

//               return (
//                 <div
//                   key={s.id}
//                   className="flex items-center justify-between px-3 py-3 bg-gray-50 rounded-lg border border-gray-200"
//                 >
//                   <div>
//                     <div className="text-[14px] font-semibold text-gray-900">
//                       {s.name || '—'}
//                     </div>
//                     <div className="text-[13px] text-gray-600">
//                       {s.email || '—'}
//                     </div>
//                     <div className="text-[12px] text-gray-500">Role: {s.role}</div>
//                   </div>

//                   <div className="flex items-center gap-2">
//                     {isSigned && (
//                       <span
//                         className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.signed}`}
//                       >
//                         Signed
//                       </span>
//                     )}

//                     {isPending && (
//                       <>
//                         <span
//                           className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.pending}`}
//                         >
//                           Pending
//                         </span>
//                         <button
//                           type="button"
//                           onClick={() => openSignatureModal(s)}
//                           className="h-8 px-3 rounded-md bg-blue-600 text-white text-[12px] hover:bg-blue-700"
//                         >
//                           Send for Signature
//                         </button>
//                       </>
//                     )}

//                     {isSent && (
//                       <>
//                         <span
//                           className={`px-2.5 py-1 rounded-full text-xs font-medium ${pill.sent}`}
//                         >
//                           Sent
//                         </span>
//                         <button
//                           type="button"
//                           onClick={() => markSigned(s.id)}
//                           className="h-8 px-3 rounded-md border border-gray-300 bg-white text-[12px] hover:bg-gray-50"
//                         >
//                           Mark Signed
//                         </button>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>

//         <div className={`${card} p-0`}>
//           <div className="px-4 py-3 border-b border-gray-200">
//             <div className="text-[14px] font-medium text-gray-900">Document Preview</div>
//             <div className="text-[13px] text-gray-600">
//               Review the final document before sending it for signature.
//             </div>
//           </div>
//           <div className="p-3">
//             <button
//               type="button"
//               onClick={handleViewDocument}
//               className="inline-flex items-center gap-2 h-10 px-3 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
//             >
//               <svg width="16" height="16" viewBox="0 0 24 24" className="text-gray-600">
//                 <path
//                   d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"
//                   stroke="currentColor"
//                   strokeWidth="1.6"
//                   fill="none"
//                 />
//               </svg>
//               View Document
//             </button>
//           </div>
//         </div>

//         <div className="flex items-center justify-between">
//           <p className="text-[13px] text-gray-500">
//             Status timeline: Sent → Viewed → Partially signed → Executed.
//           </p>
//           <button
//             type="button"
//             disabled={!canExecute}
//             className={`h-10 px-4 rounded-md text-[14px] ${
//               canExecute
//                 ? 'bg-blue-600 text-white hover:bg-blue-700'
//                 : 'bg-gray-300 text-white cursor-not-allowed'
//             }`}
//             onClick={() => {}}
//           >
//             Execute
//           </button>
//         </div>
//       </div>

//       {selectedSigner && (
//         <SignatureModal
//           isOpen={modalOpen}
//           onClose={() => {
//             setModalOpen(false);
//             setSelectedSigner(null);
//           }}
//           signer={selectedSigner}
//           onSubmit={sendForSignature}
//         />
//       )}
//     </>
//   );
// };

// // ::contentReference[oaicite:0]{index=0}
