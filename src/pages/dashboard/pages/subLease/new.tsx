/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import Stepper from "@/components/subLease/Stepper";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

import { patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity } from "@/types/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import LeaseContextPanel from "@/components/subLease/new_subLease/LeaseContextPanel";
import DetailsForm from "@/components/subLease/new_subLease/DetailsForm";

import { getUserLeasesAsync } from "@/services/lease/asyncThunk";
import { getSubLeaseAsync, uploadLeaseAsync, submitSubLeaseAsync, uploadReviewAsync } from "@/services/subLease/asyncThunk";
import { getViewRoute } from "@/components/subLease/subLease_List/utils";
import { normalizeSubLeaseStatus } from "@/components/subLease/subLeaseStatus";
import SubleaseReview from "@/components/subLease/new_subLease/subleaseReview";

import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

import { useFeatureGate } from "@/hooks/useFeatureGate.ts";
import { FEATURE_IDS } from "@/constants/featureIds";

const pickQueryId = (q: string | string[] | undefined) => (Array.isArray(q) ? q[0] : q) || "";
const toTrimmed = (v: any) => String(v ?? "").trim();

export default function SubLeaseNewPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const leaseLoading = useAppSelector((s) => (s as any).lease?.isLoading);

  // ✅ gate for Sub-Lease
  const gate = useFeatureGate(FEATURE_IDS.SUB_LEASE, {
    title: "Sub-Lease is a paid feature",
    redirectTo: "/dashboard/pages/billings",
  });

  const subleaseId = pickQueryId(router.query.id as any);
  const doc: SubLeaseEntity | undefined = subleaseId ? (entities[subleaseId] as any) : undefined;

  const [booting, setBooting] = useState(false);
  const [reviewUploading, setReviewUploading] = useState(false);

  const { confirm, ConfirmModal } = useConfirmDeduction();

  useEffect(() => {
    dispatch(getUserLeasesAsync() as any);
  }, [dispatch]);

  // ✅ if user opens /subLease/new directly without access → show modal + redirect back
  useEffect(() => {
    if (!router.isReady) return;
    if (!gate.ready) return;

    if (!gate.allowed) {
      gate.requireAccess();
      // send them back to list page (adjust if your list path differs)
      router.replace("/dashboard/pages/subLease");
    }
  }, [router.isReady, gate.ready, gate.allowed, gate.requireAccess, router]);

  useEffect(() => {
    if (!router.isReady) return;
    if (!subleaseId) return;

    (async () => {
      setBooting(true);
      try {
        await dispatch(getSubLeaseAsync({ id: subleaseId }) as any).unwrap();
      } finally {
        setBooting(false);
      }
    })();
  }, [router.isReady, subleaseId, dispatch]);

  useEffect(() => {
    if (!router.isReady) return;
    if (!doc?.id) return;

    const currentIsNew = router.pathname.includes("/subLease/new") || router.asPath.includes("/subLease/new");
    if (!currentIsNew) return;

    const uiStatus = normalizeSubLeaseStatus(doc.status, (doc as any)?.step);
    if (uiStatus !== "Details") router.replace(getViewRoute(doc));
  }, [router.isReady, doc?.id, doc?.status, (doc as any)?.step]);

  const initialValues = useMemo(() => (doc ? (doc as any).details : undefined), [doc]);

  const consentRequired = (doc as any)?.leaseData?.Landlord_consent === true;

  const lc = (doc as any)?.landlordConsent ?? {};
  const hasConsentUpload = Boolean(toTrimmed(lc?.Consent_file) || toTrimmed(lc?.Attachment_name));

  const consentAnalysis = lc?.Consent_analysis as boolean | undefined;
  const consentVerified = hasConsentUpload && consentAnalysis === true;
  const consentFailed = hasConsentUpload && consentAnalysis === false;

  const canContinue = !!doc && (!consentRequired || consentVerified);

  const continueHint =
    doc && consentRequired && !consentVerified
      ? !hasConsentUpload
        ? "Landlord consent is required. Please upload the consent document to continue."
        : consentFailed
        ? "Landlord consent verification failed. Please upload a valid consent document to continue."
        : "Landlord consent is under verification. You can continue once it is verified."
      : undefined;

  const busy = isLoading || leaseLoading || booting || reviewUploading;

  return (
    <DashboardLayout>
      <LoadingOverlay visible={busy} />
      {ConfirmModal}

      <div className="p-2 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h1 className="text-[18px] font-semibold text-slate-900">
            {subleaseId ? "Sub-lease Details" : "New Sub-lease"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Select a base lease or upload a PDF, then complete details and consent requirements.
          </p>

          <Stepper active="details" />

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-3">
              <LeaseContextPanel doc={doc as any} />
            </div>

            <div className="xl:col-span-9">
              <SubleaseReview
                isBusy={busy}
                subleaseCreated={!!doc}
                onUploadLease={async (file: File) => {
                  if (busy) return;

                  // ✅ gate before doing any paid action
                  if (!gate.requireAccess()) return;

                  const ok = await confirm({
                    title: "Confirm before submitting for review",
                    description: (
                      <>
                        Submitting for review will <span className="font-semibold">process your document</span> and{" "}
                        <span className="font-semibold">deduct credits</span>. This action{" "}
                        <span className="font-semibold">cannot be undone</span>.
                      </>
                    ),
                    bullets: [
                      "Charges happen immediately when you continue.",
                      "Make sure the selected file is correct.",
                      "This action cannot be reversed.",
                    ],
                    variant: "danger",
                    confirmText: "I agree, submit",
                  });

                  if (!ok) return;

                  setReviewUploading(true);
                  try {
                    const entity = await dispatch(uploadReviewAsync({ file }) as any).unwrap();

                    const createdId = entity?.id ?? entity?._id;
                    const status = entity?.status;

                    if (!createdId) {
                      console.error("uploadReviewAsync returned entity without id:", entity);
                      return;
                    }

                    dispatch(patchSubLease({ id: createdId, patch: entity }));

                    const st = String(status ?? "").toLowerCase();
                    if (st === "draft") return void router.replace(subLeaseRoutes.draft(createdId));
                    if (st === "signature") return void router.replace(subLeaseRoutes.signature(createdId));
                    if (st === "executed" || st === "execute") return void router.replace(subLeaseRoutes.executed(createdId));

                    router.replace(subLeaseRoutes.new(createdId));
                  } catch (err) {
                    console.error("uploadReviewAsync flow failed:", err);
                  } finally {
                    setReviewUploading(false);
                  }
                }}
              />

              <DetailsForm
                doc={doc as any}
                initialValues={initialValues as any}
                isBusy={busy}
                subleaseCreated={!!doc}
                canContinue={canContinue}
                continueHint={continueHint}
                onUploadLease={async ({ baseLeaseId, leaseFile }) => {
                  // ✅ gate
                  if (!gate.requireAccess()) return;

                  const created = await dispatch(
                    uploadLeaseAsync({
                      baseLeaseId: baseLeaseId?.trim() ? baseLeaseId.trim() : undefined,
                      baseLeaseFile: leaseFile,
                    }) as any
                  ).unwrap();

                  router.replace(subLeaseRoutes.new(created.id));
                }}
                onSubmit={async (values) => {
                  // ✅ gate
                  if (!gate.requireAccess()) return;

                  if (!doc?.id) return;

                  const saved = await dispatch(submitSubLeaseAsync({ subleaseId: doc.id, values }) as any).unwrap();

                  dispatch(patchSubLease({ id: saved.id, patch: saved }));
                  dispatch(setStep({ id: saved.id, step: "draft" }));
                  dispatch(setStatus({ id: saved.id, status: "Draft" }));

                  router.push(subLeaseRoutes.draft(saved.id));
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
