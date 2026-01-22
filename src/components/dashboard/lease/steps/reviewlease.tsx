/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useRef, useState, useEffect } from "react";
import { CheckCircle2, Download as DownloadIcon, ChevronRight } from "lucide-react";
import ls from "localstorage-slim";
import axios from "axios";

import Config from "@/config/index";
import Toast from "@/components/Toast";

import type { LeaseFormValues } from "@/types/lease";
import { getLeaseIdFromSession, setLeaseIdInSession } from "@/utils/leasesession";
import { normalizeLease } from "@/utils/normalizeLease";
import { LeaseProcessingOverlay } from "../loaders/LeaseProcesssingOverlay";

type LoaderStatus = "idle" | "loading" | "success" | "error";

interface ReviewSubmitStepProps {
  leaseId?: string; 
  values: LeaseFormValues; 
  goToStep?: (step: number) => void;
  onDownload?: () => void;
  onEdit: (step: number) => void;
  mode?: string;
}

const Row = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="flex items-center justify-between py-1 text-sm">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-gray-900">{value ? value : "Not Specified"}</span>
  </div>
);

export const LeaseReviewSubmitStep: React.FC<ReviewSubmitStepProps> = ({ 
  values, 
  leaseId
}) => {
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [overlayStatus, setOverlayStatus] = useState<LoaderStatus>("idle");
  const [overlayTitle, setOverlayTitle] = useState("Downloading Lease");
  const [overlayMessage, setOverlayMessage] = useState<string | undefined>(undefined);
  
  const downloadingRef = useRef(false);
  const [savedLeaseId, setSavedLeaseId] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const existing = getLeaseIdFromSession();
    if (existing) {
      setSavedLeaseId(existing);
    }
  }, []);

  const openOverlay = (message: string) => {
    setOverlayTitle(message);
    setOverlayStatus("loading");
    setOverlayMessage(undefined);
    setOverlayOpen(true);
  };

  const succeedOverlay = () => {
    setOverlayStatus("success");
    setOverlayMessage("Download complete");
  };

  const failOverlay = (message: string) => {
    setOverlayStatus("error");
    setOverlayMessage(message);
  };

  const handleOverlayAutoClose = () => {
    setOverlayOpen(false);
    setOverlayStatus("idle");
    setOverlayMessage(undefined);
  };

  const handleDownload = async () => {
    if (downloadingRef.current) {
      console.log("Already downloading, ignoring duplicate request");
      return;
    }

    try {
      downloadingRef.current = true;

      openOverlay("Downloading Lease");

      const token = ls.get("access_token", { decrypt: true }) as string | null;
      if (!token) throw new Error("Authentication token not found");

      const id = getLeaseIdFromSession() || leaseId;

      const clientPayload = normalizeLease(values, id);

      const response = await axios.post(
        `${Config.API_ENDPOINT}/leases/download`,
        clientPayload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const maybe = response as {
        data?: {
          success?: boolean;
          message?: string;
          data?: {
            id?: string;
            lease_id?: string;
            link?: {
              pdf_url?: string;
            };
          };
        };
      };

      if (maybe?.data?.success === false) {
        throw new Error(maybe.data.message || "Failed to download Lease");
      }

      const pdfUrl = maybe?.data?.data?.link?.pdf_url;
      if (!pdfUrl) {
        throw new Error("PDF URL not found in response");
      }

      const link = document.createElement("a");
      link.href = pdfUrl;
      link.target = "_blank";
      link.download = `LOI_${leaseId || 'document'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      succeedOverlay();

      const msg = maybe?.data?.message || "Lease downloaded successfully";
      if (isMountedRef.current) {
        Toast.fire({ icon: "success", title: msg });
      }

      const responseId = maybe?.data?.data?.id || maybe?.data?.data?.lease_id;
      if (responseId && responseId !== savedLeaseId) {
        setLeaseIdInSession(responseId);
        setSavedLeaseId(responseId);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Failed to download Lease";
      
      failOverlay(errorMsg);
      
      if (isMountedRef.current) {
        Toast.fire({ icon: "error", title: errorMsg });
      }
    } finally {
      downloadingRef.current = false;
    }
  };

  return (
    <div className="relative">
      <h3 className="text-lg font-semibold mb-1">Review & Submit</h3>
      <p className="text-sm text-gray-600">
        Review all the information below and submit your Lease.
      </p>

      <LeaseProcessingOverlay
        open={overlayOpen}
        status={overlayStatus}
        title={overlayTitle}
        overrideMessage={overlayMessage}
        successHoldMs={950}
        errorHoldMs={1200}
        onAutoClose={handleOverlayAutoClose}
        hint="Please wait while we prepare your document..."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <h4 className="font-semibold">Basic Information</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              <Row label="Title" value={values.title} />
              <Row label="Lease Type" value={values.lease_type} />
              <Row label="Landlord" value={values.landlordName} />
              <Row label="Tenant" value={values.tenantName} />
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <h4 className="font-semibold">Property & Premises</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              <Row label="Property Address" value={values.premisses_property_address_S1} />
              <Row label="Rentable SF" value={values.rentable_sf} />
              <Row label="Property Size" value={values.property_size} />
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <h4 className="font-semibold">Lease Terms</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              <Row label="Initial Term" value={values.initial_term_years ? `${values.initial_term_years} years` : undefined} />
              <Row label="Monthly Rent" value={values.monthly_rent ? `$${values.monthly_rent}` : undefined} />
              <Row label="Security Deposit" value={values.security_deposit ? `$${values.security_deposit}` : undefined} />
              <Row label="Lease Structure" value={values.lease_structure} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border border-green-300 rounded-lg bg-green-50 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-green-900">Ready to Submit</h4>
                <p className="text-sm text-green-800 mt-1">
                  Your Lease is complete and ready to be submitted. You can
                  download a PDF copy or send it directly to the landlord.
                </p>

                <div className="w-full mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloadingRef.current}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-green-600 text-green-700 hover:bg-green-100 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Next Steps</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                Lease will be sent to the landlord for review.
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                You will receive notifications about the status.
              </li>
              <li className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
                Negotiate terms and proceed to lease agreement.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// /* eslint-disable @typescript-eslint/no-explicit-any */

// import React, { useRef, useState, useEffect } from "react";
// import { CheckCircle2, Download as DownloadIcon, ChevronRight } from "lucide-react";
// import ls from "localstorage-slim";
// import axios from "axios";

// import Config from "@/config/index";
// import Toast from "@/components/Toast";
// import { LoadingOverlay } from "../../../loaders/overlayloader";

// import type { LeaseFormValues } from "@/types/lease";
// import { getLeaseIdFromSession, setLeaseIdInSession } from "@/utils/leasesession";
// import { normalizeLease } from "@/utils/normalizeLease";

// interface ReviewSubmitStepProps {
//   leaseId?: string; 
//   values: LeaseFormValues; 
//   goToStep?: (step: number) => void;
//   onDownload?: () => void;
//   onEdit: (step: number) => void;
//   mode?: string;
// }

// const Row = ({ label, value }: { label: string; value?: React.ReactNode }) => (
//   <div className="flex items-center justify-between py-1 text-sm">
//     <span className="text-gray-500">{label}</span>
//     <span className="font-medium text-gray-900">{value ? value : "Not Specified"}</span>
//   </div>
// );

// export const LeaseReviewSubmitStep: React.FC<ReviewSubmitStepProps> = ({ values, leaseId }) => {
//   const [isDownloadingLoi, setIsDownloadingLoi] = useState(false);
//   const downloadingRef = useRef(false);

//   const [savedLeaseId, setSavedLeaseId] = useState<string | null>(null);

//   const isMountedRef = useRef(true);

//   useEffect(() => {
//     return () => {
//       isMountedRef.current = false;
//     };
//   }, []);

//   useEffect(() => {
//     const existing = getLeaseIdFromSession();
//     if (existing) {
//       setSavedLeaseId(existing);
//     }
//   }, []);

//   const handleDownload = async () => {
//     if (downloadingRef.current) return;
//     downloadingRef.current = true;
//     setIsDownloadingLoi(true);

//     try {
//       const token = ls.get("access_token", { decrypt: true }) as string | null;
//       if (!token) throw new Error("Authentication token not found");

//       const id =  getLeaseIdFromSession() || leaseId;

//       const clientPayload = normalizeLease(values, id);

//       const response = await axios.post(
//         `${Config.API_ENDPOINT}/leases/download`,
//         clientPayload,
//         {
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       if (response.data.success === true){
//         Toast.fire({icon :"success", title:response.data.message})
//       }

//       const maybe = response as {
//         data?: {
//           success?: boolean;
//           message?: string;
//           data?: {
//             id?: string;
//             lease_id?: string;
//             link?: {
//               pdf_url?: string;
//             };
//           };
//         };
//       };

//       if (maybe?.data?.success === false) {
//         throw new Error(maybe.data.message || "Failed to download LOI");
//       }

//       const pdfUrl = maybe?.data?.data?.link?.pdf_url;
//       if (!pdfUrl) {
//         throw new Error("PDF URL not found in response");
//       }

//       const link = document.createElement("a");
//       link.href = pdfUrl;
//       link.target = "_blank";
//       link.download = `LOI_${leaseId || 'document'}.pdf`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);

//       const msg = maybe?.data?.message || "Lease downloaded successfully";
//       if (isMountedRef.current) {
//         Toast.fire({ icon: "success", title: msg });
//       }

//       const responseId = maybe?.data?.data?.id || maybe?.data?.data?.lease_id;
//       if (responseId && responseId !== savedLeaseId) {
//         setLeaseIdInSession(responseId);
//         setSavedLeaseId(responseId);
//       }
//     } catch (err: unknown) {
//       const errorMsg = err instanceof Error ? err.message : "Failed to download Lease";
//       if (isMountedRef.current) {
//         Toast.fire({ icon: "error", title: errorMsg });
//       }
//     } finally {
//       downloadingRef.current = false;
//       setIsDownloadingLoi(false);
//     }
//   };

//   return (
//     <div className="relative">
//       <h3 className="text-lg font-semibold mb-1">Review & Submit</h3>
//       <p className="text-sm text-gray-600">
//         Review all the information below and submit your Lease.
//       </p>

//       <LoadingOverlay visible={isDownloadingLoi} size="default" fullscreen />

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2 space-y-4">
//           <div className="border border-gray-200 rounded-lg">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
//               <h4 className="font-semibold">Basic Information</h4>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
//               <Row label="Title" value={values.title} />
//               <Row label="Lease Type" value={values.lease_type} />
//               <Row label="Landlord" value={values.landlordName} />
//               <Row label="Tenant" value={values.tenantName} />
//             </div>
//           </div>

//           <div className="border border-gray-200 rounded-lg">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
//               <h4 className="font-semibold">Property & Premises</h4>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
//               <Row label="Property Address" value={values.premisses_property_address_S1} />
//               <Row label="Rentable SF" value={values.rentable_sf} />
//               <Row label="Property Size" value={values.property_size} />
//             </div>
//           </div>

//           <div className="border border-gray-200 rounded-lg">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
//               <h4 className="font-semibold">Lease Terms</h4>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
//               <Row label="Initial Term" value={values.initial_term_years ? `${values.initial_term_years} years` : undefined} />
//               <Row label="Monthly Rent" value={values.monthly_rent ? `$${values.monthly_rent}` : undefined} />
//               <Row label="Security Deposit" value={values.security_deposit ? `$${values.security_deposit}` : undefined} />
//               <Row label="Lease Structure" value={values.lease_structure} />
//             </div>
//           </div>
//         </div>

//         <div className="space-y-4">
//           <div className="border border-green-300 rounded-lg bg-green-50 p-4">
//             <div className="flex items-start gap-3">
//               <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
//               <div className="flex-1">
//                 <h4 className="font-semibold text-green-900">Ready to Submit</h4>
//                 <p className="text-sm text-green-800 mt-1">
//                   Your Lease is complete and ready to be submitted. You can
//                   download a PDF copy or send it directly to the landlord.
//                 </p>

//                 <div className="w-full mt-3 flex items-center gap-2">
//                   <button
//                     type="button"
//                     onClick={handleDownload}
//                     disabled={isDownloadingLoi || downloadingRef.current}
//                     className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-green-600 text-green-700 hover:bg-green-100 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
//                   >
//                     <DownloadIcon className="w-4 h-4" />
//                     Download
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="border border-gray-200 rounded-lg p-4">
//             <h4 className="font-semibold mb-2">Next Steps</h4>
//             <ul className="space-y-2 text-sm text-gray-700">
//               <li className="flex items-start gap-2">
//                 <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
//                 Lease will be sent to the landlord for review.
//               </li>
//               <li className="flex items-start gap-2">
//                 <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
//                 You will receive notifications about the status.
//               </li>
//               <li className="flex items-start gap-2">
//                 <ChevronRight className="w-4 h-4 mt-0.5 text-gray-400" />
//                 Negotiate terms and proceed to lease agreement.
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };