/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { ArrowLeft, Edit3, Download } from "lucide-react";
import { useAppDispatch } from "@/hooks/hooks";
import { getLOIDetailsById } from "@/services/loi/asyncThunk";
import ClauseDetailsModel from "@/components/modals/clausesModal.tsx/clauseDetailsModel";
import { ShapedClause } from "@/types/loi";
import { getStatusPill } from "@/utils/globalStatusPill";
import { useLOIData } from "@/hooks/loi/useLoiData";
import { useLOIActions } from "@/hooks/loi/useLoiAction";
import { clampText } from "@/utils/text";
import { toRisk, toUiStatus } from "@/utils/mappers/loi";

const StatusPill = ({ value }: { value?: string }) => {
  const { label, className } = getStatusPill(value);
  return <span className={className}>{label}</span>;
};

export default function SingleLoiPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id: queryId } = router.query as { id?: string | string[] };
  const loiId = Array.isArray(queryId) ? queryId[0] : queryId;

  const { loi, currentLOI, isLoading, loiError, hasClauses } = useLOIData();
  const actions = useLOIActions(loiId, loi?.clauseDocId);

  useEffect(() => {
    if (router.isReady && loiId) {
      void dispatch(getLOIDetailsById(loiId));
    }
  }, [dispatch, loiId, router.isReady]);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsClause, setDetailsClause] = useState<{
    id: string | number;
    name: string;
    title: string;
    status: string;
    risk: string;
    originalText: string;
    aiSuggestion: string;
    currentVersion: string;
  } | null>(null);
  const [detailsHistory, setDetailsHistory] = useState<any>(undefined);

  const openDetails = (c: ShapedClause) => {
    setDetailsClause({
      id: c.id,
      name: c.name,
      title: c.name,
      status: c.status,
      risk: c.risk,
      originalText: c.currentVersion,
      aiSuggestion: c.aiSuggestion || "",
      currentVersion: c.currentVersion,
    });
    setDetailsHistory(loi?.rawClausesMap?.[c.name]);
    setDetailsOpen(true);
  };

  return (
    <DashboardLayout>
      {(isLoading || actions.isDownloading) && <LoadingOverlay visible />}

      <div className="p-4 sm:p-6">
        <div className="mb-4">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        {!isLoading && !loiError && loi && (
          <div className={`bg-white rounded-xl p-6 space-y-6 ${actions.isDownloading ? "opacity-90 pointer-events-none" : ""}`}>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">{loi.title}</h1>
                <p className="text-sm text-gray-600">{loi.address || "—"}</p>
                <p className="text-xs text-gray-500">
                  File #: <span className="font-medium">{loi.addFileNumber ?? "—"}</span>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {hasClauses && <StatusPill value={loi.status} />}

                {!hasClauses ? (
                  <button
                    onClick={() => router.push(`/dashboard/pages/loi/edit/${loi.id}`)}
                    className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium shadow-sm hover:bg-gray-50 transition-colors"
                  >
                    <Edit3 className="h-4 w-4" /> Edit LOI
                  </button>
                ) : (
                  <>
                    <button
                      onClick={actions.handleSubmitLOI}
                      className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                    >
                      Submit LOI Clauses
                    </button>
                    <button
                      onClick={() => actions.handleDownload(currentLOI)}
                      disabled={actions.isDownloading}
                      className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold shadow-sm hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      {actions.isDownloading ? <LoadingOverlay visible /> : "Download"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {hasClauses && (
              <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 overflow-hidden">
                {loi.shapedClauses!.map((c: any) => (
                  <div
                    key={c.id}
                    className="p-5 flex flex-col gap-3 sm:gap-0 sm:flex-row sm:items-center"
                  >
                    <div className="sm:w-[35%]">
                      <div className="font-medium text-gray-900">{c.name}</div>
                      <div className="text-sm text-gray-500">{clampText(c.currentVersion, 160)}</div>
                    </div>

                    <div className="sm:w-[25%]">
                      <StatusPill value={c.status} />
                    </div>

                    <div className="sm:w-[25%] text-sm text-gray-600">
                      {c.commentsUnresolved ? `${c.commentsUnresolved} comment(s)` : "No comments"}
                    </div>

                    <div className="sm:w-[15%] flex items-center gap-2">
                      <button
                        onClick={() => openDetails(c)}
                        className="px-3 py-1.5 text-xs rounded-md border border-gray-300 bg-white hover:bg-gray-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDetails(c)}
                        className="px-3 py-1.5 text-xs rounded-md border border-gray-300 bg-white hover:bg-gray-50"
                      >
                        Comment
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {detailsOpen && detailsClause && (
        <ClauseDetailsModel
          onClose={() => setDetailsOpen(false)}
          clause={{
            id: detailsClause.id,
            name: detailsClause.name,
            title: detailsClause.title,
            status: toUiStatus(detailsClause.status),
            risk: toRisk(detailsClause.risk),
            originalText: detailsClause.originalText,
            aiSuggestion: detailsClause.aiSuggestion,
            currentVersion: detailsClause.currentVersion,
            lastEdited: undefined,
            editor: undefined,
          }}
          history={detailsHistory}
          onApprove={async () => {
            await actions.acceptAI(detailsClause.name, detailsClause.aiSuggestion || detailsClause.currentVersion);
            setDetailsOpen(false);
          }}
          onReject={async () => {
            setDetailsOpen(false);
            await actions.rejectAI(detailsClause.name, detailsClause.aiSuggestion || detailsClause.currentVersion);
          }}
          onAddComment={async (text: string) => {
            await actions.addComment(detailsClause.name, text);
            setDetailsOpen(false);
            return { text, created_at: new Date().toISOString() } as any;
          }}
          onSaveCurrentVersion={async (newText: string) => {
            await actions.saveCurrentVersion(detailsClause.name, newText);
            detailsClause.currentVersion = newText;
            detailsClause.originalText = newText;
            return true;
          }}
        />
      )}
    </DashboardLayout>
  );
}

// /* eslint-disable @typescript-eslint/no-explicit-any */

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import { DashboardLayout } from "@/components/layouts";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import { ArrowLeft, Edit3, Download } from "lucide-react";
// import { useAppDispatch } from "@/hooks/hooks";
// import { getLOIDetailsById } from "@/services/loi/asyncThunk";
// import ClauseDetailsModel from "@/components/modals/clausesModal.tsx/clauseDetailsModel";
// import { ShapedClause } from "@/types/loi";
// import { getStatusPill } from "@/utils/globalStatusPill";
// import { useLOIData } from "@/hooks/loi/useLoiData";
// import { useLOIActions } from "@/hooks/loi/useLoiAction";
// import { clampText } from "@/utils/text";
// import { toRisk, toUiStatus } from "@/utils/mappers/loi";

// const StatusPill = ({ value }: { value?: string }) => {
//   const { label, className } = getStatusPill(value);
//   return <span className={className}>{label}</span>;
// };

// export default function SingleLoiPage() {
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const { id: queryId } = router.query as { id?: string | string[] };
//   const loiId = Array.isArray(queryId) ? queryId[0] : queryId;

//   const { loi, currentLOI, isLoading, loiError, hasClauses } = useLOIData();
//   const actions = useLOIActions(loiId, loi?.clauseDocId);

//   useEffect(() => {
//     if (loiId) void dispatch(getLOIDetailsById(loiId));
//   }, [dispatch, loiId]);

//   const [detailsOpen, setDetailsOpen] = useState(false);
//   const [detailsClause, setDetailsClause] = useState<{
//     id: string | number;
//     name: string;
//     title: string;
//     status: string;
//     risk: string;
//     originalText: string;
//     aiSuggestion: string;
//     currentVersion: string;
//   } | null>(null);
//   const [detailsHistory, setDetailsHistory] = useState<any>(undefined);

//   const openDetails = (c: ShapedClause) => {
//     setDetailsClause({
//       id: c.id,
//       name: c.name,
//       title: c.name,
//       status: c.status,
//       risk: c.risk,
//       originalText: c.currentVersion,
//       aiSuggestion: c.aiSuggestion || "",
//       currentVersion: c.currentVersion,
//     });
//     setDetailsHistory(loi?.rawClausesMap?.[c.name]);
//     setDetailsOpen(true);
//   };

//   return (
//     <DashboardLayout>
//       {(isLoading || actions.isDownloading) && <LoadingOverlay visible />}

//       <div className="p-4 sm:p-6">
//         <div className="mb-4">
//           <button
//             onClick={() => router.back()}
//             className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
//           >
//             <ArrowLeft className="w-4 h-4" /> Back
//           </button>
//         </div>

//         {!isLoading && !loiError && loi && (
//           <div className={`bg-white rounded-xl p-6 space-y-6 ${actions.isDownloading ? "opacity-90 pointer-events-none" : ""}`}>

//             <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
//               <div className="flex-1 min-w-0">
//                 <h1 className="text-2xl font-semibold text-gray-900 mb-2">{loi.title}</h1>
//                 <p className="text-sm text-gray-600">{loi.address || "—"}</p>
//                 <p className="text-xs text-gray-500">
//                   File #: <span className="font-medium">{loi.addFileNumber ?? "—"}</span>
//                 </p>
//               </div>

//               <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
//                 {hasClauses && <StatusPill value={loi.status} />}

//                 {!hasClauses ? (
//                   <button
//                     onClick={() => router.push(`/dashboard/pages/loi/edit/${loi.id}`)}
//                     className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium shadow-sm hover:bg-gray-50 transition-colors"
//                   >
//                     <Edit3 className="h-4 w-4" /> Edit LOI
//                   </button>
//                 ) : (
//                   <>
//                     <button
//                       onClick={actions.handleSubmitLOI}
//                       className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700 transition-colors"
//                     >
//                       Submit LOI Clauses
//                     </button>
//                     <button
//                       onClick={() => actions.handleDownload(currentLOI)}
//                       disabled={actions.isDownloading}
//                       className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold shadow-sm hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed transition-colors"
//                     >
//                       <Download className="h-4 w-4" />
//                       {actions.isDownloading ? <LoadingOverlay visible /> : "Download"}
//                     </button>
//                   </>
//                 )}
//               </div>
//             </div>

//             {hasClauses && (
//               <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 overflow-hidden">
//                 {loi.shapedClauses!.map((c: any) => (

//                   <div
//                     key={c.id}
//                     className="p-5 flex flex-col gap-3 sm:gap-0 sm:flex-row sm:items-center"
//                   >
//                     <div className="sm:w-[35%]">
//                       <div className="font-medium text-gray-900">{c.name}</div>
//                       <div className="text-sm text-gray-500">{clampText(c.currentVersion, 160)}</div>
//                     </div>

//                     <div className="sm:w-[25%]">
//                       <StatusPill value={c.status} />
//                     </div>

//                     <div className="sm:w-[25%] text-sm text-gray-600">
//                       {c.commentsUnresolved ? `${c.commentsUnresolved} comment(s)` : "No comments"}
//                     </div>

//                     <div className="sm:w-[15%] flex items-center gap-2">
//                       <button
//                         onClick={() => openDetails(c)}
//                         className="px-3 py-1.5 text-xs rounded-md border border-gray-300 bg-white hover:bg-gray-50"
//                       >
//                         Edit
//                       </button>
//                       <button
//                         onClick={() => openDetails(c)}
//                         className="px-3 py-1.5 text-xs rounded-md border border-gray-300 bg-white hover:bg-gray-50"
//                       >
//                         Comment
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {detailsOpen && detailsClause && (
//         <ClauseDetailsModel
//           onClose={() => setDetailsOpen(false)}
//           clause={{
//             id: detailsClause.id,
//             name: detailsClause.name,
//             title: detailsClause.title,
//             status: toUiStatus(detailsClause.status),
//             risk: toRisk(detailsClause.risk),
//             originalText: detailsClause.originalText,
//             aiSuggestion: detailsClause.aiSuggestion,
//             currentVersion: detailsClause.currentVersion,
//             lastEdited: undefined,
//             editor: undefined,
//           }}
//           history={detailsHistory}
//           onApprove={async () => {
//             await actions.acceptAI(detailsClause.name, detailsClause.aiSuggestion || detailsClause.currentVersion);
//             setDetailsOpen(false);
//           }}
//           onReject={async () => {
//             setDetailsOpen(false);
//             await actions.rejectAI(detailsClause.name, detailsClause.aiSuggestion || detailsClause.currentVersion);
//           }}
//           onAddComment={async (text: string) => {
//             await actions.addComment(detailsClause.name, text);
//             setDetailsOpen(false);
//             return { text, created_at: new Date().toISOString() } as any;
//           }}
//           onSaveCurrentVersion={async (newText: string) => {
//             await actions.saveCurrentVersion(detailsClause.name, newText);
//             detailsClause.currentVersion = newText;
//             detailsClause.originalText = newText;
//             return true;
//           }}
//         />
//       )}
//     </DashboardLayout>
//   );
// }