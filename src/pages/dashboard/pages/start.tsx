/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { ArrowRight, UploadCloud } from "lucide-react";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { StartNewCard } from "@/components/startlOI/startNewCard";
import { UploadDropzone } from "@/components/startlOI/UploadDropzone";
import { SelectedFileCard } from "@/components/startlOI/selectedFileCard";
import { DraftList } from "@/components/startlOI/draftList";
import { WhyUseLoiSidebar } from "@/components/startlOI/FeatureCards";

import { useFileUpload } from "@/hooks/useFileUpload";
import { useLoiDashboard } from "@/hooks/useStartLoI";

import { FEATURE_IDS } from "@/constants/featureIds";
import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

type ConfirmCfg = {
  title: string;
  description: React.ReactNode;
  bullets?: string[];
  confirmText?: string;
  variant?: "danger" | "default";
};

export default function LetterOfIntentDashboard() {
  const [leaseId, setLeaseId] = useState(""); // keep if you need it later

  const {
    fileUpload,
    setUploadedFile,
    dragActive,
    uploading,
    setUploading,
    progress,
    setProgress,
    fileInputRef,
    pick,
    drag,
  } = useFileUpload();

  const { loiList, isLoading, goCreate, openDetail, submitFile, router } = useLoiDashboard();

  // ✅ Gate: use YOUR hook
  const gate = useFeatureGate(FEATURE_IDS.DRAFT_LOI, {
    title: "Draft-LOI is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const { confirm, ConfirmModal } = useConfirmDeduction();

  const require = useCallback(() => {
    return gate.requireAccess();
  }, [gate]);

  const requireAndConfirm = useCallback(
    async (cfg: ConfirmCfg) => {
      if (!gate.requireAccess()) return false;

      const ok = await confirm({
        title: cfg.title,
        description: cfg.description,
        bullets:
          cfg.bullets ?? [
            "Charges happen immediately when you continue.",
            "Make sure the selected file is correct.",
            "This action cannot be reversed.",
          ],
        // variant: cfg.variant ?? "danger",
        confirmText: cfg.confirmText ?? "I agree, continue",
      });

      return ok;
    },
    [gate, confirm]
  );

  const handleStartNew = () => {
    if (!require()) return;
    goCreate();
  };

  const handleSubmitFile = async () => {
    if (!fileUpload || uploading) return;

    const ok = await requireAndConfirm({
      title: "Confirm before uploading LOI for processing",
      description: (
        <>
          Uploading will <span className="font-semibold">process your document</span> and{" "}
          <span className="font-semibold">deduct credits</span>. This action{" "}
          <span className="font-semibold">cannot be undone</span>.
        </>
      ),
      confirmText: "I agree, upload",
      variant: "danger",
    });

    if (!ok) return;

    setUploading(true);
    try {
      await submitFile(fileUpload.file, leaseId, setProgress);
      setUploadedFile(null);
    } catch (e) {
      console.error("LOI upload failed:", e);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  // Optional: gate file picking too (UX)
  const handlePickFile = (file?: File) => {
    if (!file) return;
    if (!require()) return;
    pick(file);
  };

  return (
    <DashboardLayout>
      {ConfirmModal}

      {isLoading ? (
        <LoadingOverlay visible />
      ) : (
        <div className="min-h-screen w-full mx-auto px-4 py-8">
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Start a New Letter of Intent</h1>
            <p className="text-gray-600">Initiate the LOI process by completing the steps below or reviewing drafts.</p>

            {!gate.allowed ? (
              <p className="mt-2 text-sm text-amber-700">
                LOI is a paid feature. Upgrade to create and process LOIs.
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <StartNewCard>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleStartNew}
                    className={[
                      "inline-flex items-center gap-2 rounded-lg bg-[#2D8EEF] px-3.5 py-2 text-white hover:bg-blue-700",
                      !gate.allowed ? "opacity-80" : "",
                    ].join(" ")}
                    title={!gate.allowed ? "Upgrade to use LOI" : undefined}
                    type="button"
                  >
                    <span className="text-sm font-medium">Start New LOI</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    onClick={handleSubmitFile}
                    disabled={!fileUpload || uploading}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                    type="button"
                  >
                    <UploadCloud className="h-4 w-4" />
                    <span className="text-sm font-medium">Upload LOI</span>
                  </button>
                </div>

                <div className="mt-6 bg-white rounded-lg p-6">
                  <h3 className="text-gray-900 font-medium text-lg mb-4 flex items-center gap-2">
                    <Image src="/loititle.png" width={24} height={24} alt="" /> LOI Document Upload
                  </h3>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={(e) => handlePickFile(e.target.files?.[0])}
                    className="hidden"
                    id="file-upload"
                  />

                  <UploadDropzone
                    dragActive={dragActive}
                    onPick={() => {
                      if (!require()) return;
                      fileInputRef.current?.click();
                    }}
                    dragHandlers={{
                      onDragEnter: drag.onEnter,
                      onDragOver: drag.onOver,
                      onDragLeave: drag.onLeave,
                      onDrop: (ev) => {
                        if (!require()) return;
                        drag.onDrop(ev);
                      },
                    }}
                  />

                  {fileUpload ? (
                    <SelectedFileCard
                      file={fileUpload}
                      progress={progress}
                      uploading={uploading}
                      onRemove={() => setUploadedFile(null)}
                      onSubmit={handleSubmitFile}
                    />
                  ) : null}
                </div>
              </StartNewCard>
            </div>

            <WhyUseLoiSidebar />
          </div>

          <div className="bg-white rounded-lg shadow-sm mt-8 overflow-hidden">
            <div className="border-b border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900">My Draft LOIs</h2>
            </div>

            <div className="hidden md:block overflow-x-auto min-w-[880px]">
              <DraftList
                items={loiList?.my_loi ?? []}
                onView={(id) => {
                  if (!require()) return;
                  openDetail(id);
                }}
                onEdit={(id) => {
                  if (!require()) return;
                  router.push(`/dashboard/pages/loi/edit/${id}`);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// import Image from "next/image";
// import { DashboardLayout } from "@/components/layouts";
// import { LoadingOverlay } from "@/components/loaders/overlayloader";
// import { StartNewCard } from "@/components/startlOI/startNewCard";
// import { UploadDropzone } from "@/components/startlOI/UploadDropzone";
// import { SelectedFileCard } from "@/components/startlOI/selectedFileCard";
// import { DraftList } from "@/components/startlOI/draftList";
// import { useFileUpload } from "@/hooks/useFileUpload";
// import { useLoiDashboard } from "@/hooks/useStartLoI";
// import { useState } from "react";
// import { WhyUseLoiSidebar } from "@/components/startlOI/FeatureCards";
// import { ArrowRight, UploadCloud } from "lucide-react";

// export default function LetterOfIntentDashboard() {
//   const [leaseId, setLeaseId] = useState("");
//   console.log(setLeaseId)
//   const { fileUpload, setUploadedFile, dragActive, uploading, setUploading, progress, setProgress, fileInputRef, pick, drag } = useFileUpload();
//   const { loiList, isLoading, goCreate, openDetail, submitFile, router } = useLoiDashboard();

//   const handleSubmitFile = async () => {
//     if (!fileUpload || uploading) return;
//     setUploading(true);
//     try { await submitFile(fileUpload.file, leaseId, setProgress); setUploadedFile(null); }
//     finally { setUploading(false); setProgress(0); }
//   };

//   return (
//     <DashboardLayout>
//       {isLoading ? <LoadingOverlay visible /> : (
//         <div className="min-h-screen w-full mx-auto px-4 py-8">
//           <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
//             <h1 className="text-3xl font-bold text-gray-900 mb-2">Start a New Letter of Intent</h1>
//             <p className="text-gray-600">Initiate the LOI process by completing the steps below or reviewing drafts.</p>
//           </div>

//           <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
//             <div className="xl:col-span-2">

//               <StartNewCard>
//                 {/* <div className="mb-5">
//                   <CustomField
//                     name="leaseId"
//                     label="Select LOI"
//                     as="select"
//                     required
//                     value={leaseId}
//                     onChange={(e) => {
//                       const id = (e.target as HTMLSelectElement).value;
//                       setLeaseId(id);
//                       onSelectLoi(id);
//                     }}
//                   >
//                     <option value="">-- Select a LOI --</option>
//                     {myLOIs?.map(loi => (
//                       <option key={loi.id} value={loi.id}>
//                         {loi.title}{loi.propertyAddress ? ` — ${loi.propertyAddress}` : ""}
//                       </option>
//                     ))}
//                   </CustomField>
//                 </div> */}


//                 <div className="flex items-center gap-2">
//                   <button
//                     onClick={goCreate}
//                     className="inline-flex items-center gap-2 rounded-lg bg-[#2D8EEF] px-3.5 py-2 text-white hover:bg-blue-700"
//                   >
//                     <span className="text-sm font-medium">Start New LOI</span>
//                     <ArrowRight className="h-4 w-4" />
//                   </button>

//                   <button
//                     onClick={handleSubmitFile}
//                     disabled={!fileUpload || uploading}
//                     className="inline-flex items-center bg-[#2D8EEF] gap-2 rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-blue-700 hover:bg-blue-50 disabled:opacity-60"
//                   >
//                     <UploadCloud className="h-4 w-4" />
//                     <span className="text-sm font-medium">Upload LOI</span>
//                   </button>
//                 </div>

//                 <div className="mt-6 bg-white rounded-lg p-6">
//                   <h3 className="text-gray-900 font-medium text-lg mb-4 flex items-center gap-2">
//                     <Image src="/loititle.png" width={24} height={24} alt="" /> LOI Document Upload
//                   </h3>

//                   <input ref={fileInputRef} type="file" accept=".pdf,.docx,.doc" onChange={e => pick(e.target.files?.[0] || undefined)} className="hidden" id="file-upload" />
//                   <UploadDropzone dragActive={dragActive} onPick={() => fileInputRef.current?.click()} dragHandlers={{ onDragEnter: drag.onEnter, onDragOver: drag.onOver, onDragLeave: drag.onLeave, onDrop: drag.onDrop }} />
//                   {fileUpload && (
//                     <SelectedFileCard
//                       file={fileUpload}
//                       progress={progress}
//                       uploading={uploading}
//                       onRemove={() => setUploadedFile(null)}
//                       onSubmit={handleSubmitFile}
//                     />
//                   )}
//                 </div>
//               </StartNewCard>
//             </div>

//             <WhyUseLoiSidebar />

//           </div>

//           <div className="bg-white rounded-lg shadow-sm mt-8 overflow-hidden">
//             <div className="border-b border-gray-200 p-6"><h2 className="text-xl font-semibold text-gray-900">My Draft LOIs</h2></div>
//             <div className="hidden md:block overflow-x-auto min-w-[880px]">
//               <DraftList
//                 items={loiList?.my_loi ?? []}
//                 onView={(id) => openDetail(id)}
//                 onEdit={(id) => router.push(`/dashboard/pages/loi/edit/${id}`)}
//               />
//             </div>
//           </div>
//         </div>
//       )}
//     </DashboardLayout>
//   );
// }
