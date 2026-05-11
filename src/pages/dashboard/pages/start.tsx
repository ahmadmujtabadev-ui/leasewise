/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import {  useState } from "react";
import { ArrowRight, UploadCloud } from "lucide-react";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { StartNewCard } from "@/components/startlOI/startNewCard";
import { UploadDropzone } from "@/components/startlOI/UploadDropzone";
import { SelectedFileCard } from "@/components/startlOI/selectedFileCard";
import { DraftList } from "@/components/startlOI/draftList";
import { WhyUseLoiSidebar } from "@/components/startlOI/FeatureCards";
import { useFileUpload } from "@/hooks/useFileUpload";
// import { FEATURE_IDS } from "@/constants/featureIds";
// import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
<<<<<<< HEAD
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";
=======
// import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";
>>>>>>> 012bb329e5f555be30623403d7f332419c069339
import { useOverlayLoader } from "@/hooks/userOverlayloader";
import { LeaseProcessingOverlay } from "@/components/dashboard/lease/loaders/LeaseProcesssingOverlay";
import { FILE_RULES } from "@/utils/fileValidation";
import { useLoiDashboard } from "@/hooks/loi/useStartLoI";

export default function LetterOfIntentDashboard() {
  const [leaseId, setLeaseId] = useState("");
  console.log(setLeaseId)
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
  } = useFileUpload({
    rule: FILE_RULES.PDF_DOCX,
  });;

  const { loiList, isLoading, goCreate, submitFile, router } = useLoiDashboard();

  // const gate = useFeatureGate(FEATURE_IDS.DRAFT_LOI, {
  //   title: "Draft-LOI is a paid feature",
  //   redirectTo: "/dashboard/pages/billings",
  // });

<<<<<<< HEAD
  const {  ConfirmModal } = useConfirmDeduction();
=======
  // const { confirm, ConfirmModal } = useConfirmDeduction();

>>>>>>> 012bb329e5f555be30623403d7f332419c069339
  const overlay = useOverlayLoader();

  // const require = useCallback(() => {
  //   return gate.requireAccess();
  // }, [gate]);

  // const requireAndConfirm = useCallback(
  //   async (cfg: any) => {
  //     if (!gate.requireAccess()) return false;

  //     const ok = await confirm({
  //       title: cfg.title,
  //       description: cfg.description,
  //       bullets:
  //         cfg.bullets ?? [
  //           "Charges happen immediately when you continue.",
  //           "Make sure the selected file is correct.",
  //           "This action cannot be reversed.",
  //         ],
  //       confirmText: cfg.confirmText ?? "I agree, continue",
  //     });

  //     return ok;
  //   },
  //   [gate, confirm]
  // );

  const handleStartNew = () => {
    // if (!require()) return;
    goCreate();
  };

  const handleSubmitFile = async () => {
    if (!fileUpload || uploading) return;

    // const ok = await requireAndConfirm({
    //   title: "Confirm before uploading LOI for processing",
    //   description: (
    //     <>
    //       Uploading will <span className="font-semibold">process your document</span> and{" "}
    //       <span className="font-semibold">deduct credits</span>. This action{" "}
    //       <span className="font-semibold">cannot be undone</span>.
    //     </>
    //   ),
    //   confirmText: "I agree, upload",
    //   variant: "danger",
    // });

    // if (!ok) return;

    overlay.openOverlay("Uploading LOI", "Please wait while we process your document...");

    setUploading(true);
    try {
      await submitFile(fileUpload.file, leaseId, setProgress);

      setUploadedFile(null);

      overlay.succeedOverlay();
      setTimeout(() => overlay.closeOverlay(), 700);
    } catch (e: any) {
      console.error("LOI upload failed:", e);

      overlay.failOverlay(e?.message || "LOI upload failed. Please try again.");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handlePickFile = (file?: File) => {
    if (!file) return;
    // if (!require()) return;
    pick(file);
  };

  return (
    <DashboardLayout>
      {/* {ConfirmModal} */}

      <LeaseProcessingOverlay
        open={overlay.open}
        status={overlay.status}
        title={overlay.title}
        overrideMessage={overlay.msg}
        onAutoClose={overlay.closeOverlay}
      />

      {isLoading ? (
        <LoadingOverlay visible />
      ) : (
        <div className="min-h-screen w-full mx-auto px-4 py-8">
          <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Start a New Letter of Intent</h1>
            <p className="text-gray-600">Initiate the LOI process by completing the steps below or reviewing drafts.</p>

            {/* {!gate.allowed ? (
              <p className="mt-2 text-sm text-amber-700">
                LOI is a paid feature. Upgrade to create and process LOIs.
              </p>
            ) : null} */}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <StartNewCard>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleStartNew}
                    className={[
                      "inline-flex items-center gap-2 rounded-lg bg-[#2D8EEF] px-3.5 py-2 text-white hover:bg-blue-700",
                      // !gate.allowed ? "opacity-80" : "",
                    ].join(" ")}
                    // title={!gate.allowed ? "Upgrade to use LOI" : undefined}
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
                    accept=".pdf,.docx"
                    onChange={(e) => handlePickFile(e.target.files?.[0])}
                    className="hidden"
                    id="file-upload"
                  />

                  <UploadDropzone
                    dragActive={dragActive}
                    onPick={() => {
                      // if (!require()) return;
                      fileInputRef.current?.click();
                    }}
                    dragHandlers={{
                      onDragEnter: drag.onEnter,
                      onDragOver: drag.onOver,
                      onDragLeave: drag.onLeave,
                      onDrop: (ev) => {
                        // if (!require()) return;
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
                  router.push(`/dashboard/pages/loi/submit/${id}`);
                }}
                onEdit={(id) => {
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