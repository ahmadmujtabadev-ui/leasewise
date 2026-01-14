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
import { getSubLeaseAsync, uploadLeaseAsync, submitSubLeaseAsync } from "@/services/subLease/asyncThunk";
import { getViewRoute } from "@/components/subLease/subLease_List/utils";
import { normalizeSubLeaseStatus } from "@/components/subLease/subLeaseStatus";

const pickQueryId = (q: string | string[] | undefined) => (Array.isArray(q) ? q[0] : q) || "";

export default function SubLeaseNewPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const leaseLoading = useAppSelector((s) => (s as any).lease?.isLoading);

  const subleaseId = pickQueryId(router.query.id as any);

  // ✅ doc MUST be defined before any effect that uses it
  const doc: SubLeaseEntity | undefined = subleaseId ? (entities[subleaseId] as any) : undefined;

  const [booting, setBooting] = useState(false);

  // Load leases for dropdown
  useEffect(() => {
    dispatch(getUserLeasesAsync() as any);
  }, [dispatch]);

  // Fetch sublease when id exists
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

  // Redirect away from /new only if server says it's NOT Details
  useEffect(() => {
    if (!router.isReady) return;
    if (!doc?.id) return;

    const currentIsNew =
      router.pathname.includes("/subLease/new") || router.asPath.includes("/subLease/new");

    if (!currentIsNew) return;

    const uiStatus = normalizeSubLeaseStatus(doc.status, doc.step);

    if (uiStatus !== "Details") {
      router.replace(getViewRoute(doc));
    }
  }, [router.isReady, doc?.id, doc?.status, (doc as any)?.step]);

  const initialValues = useMemo(() => (doc ? doc.details : undefined), [doc]);

  const consentRequired = !!(doc as any)?.leaseData?.Landlord_consent;
  const consentOk = !!(doc as any)?.landlordConsent?.Consent_analysis;
  const canContinue = !!doc && (!consentRequired || consentOk);

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading || leaseLoading || booting} />

      <div className="p-2 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h1 className="text-[18px] font-semibold text-slate-900">{subleaseId ? "Sub-lease Details" : "New Sub-lease"}</h1>
          <p className="mt-1 text-sm text-slate-500">Select a base lease or upload a PDF, then complete details and consent requirements.</p>

          <Stepper active="details" />

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <LeaseContextPanel doc={doc as any} />
            </div>

            <div className="lg:col-span-9">
              <DetailsForm
                doc={doc as any}
                initialValues={initialValues as any}
                isBusy={isLoading || booting}
                subleaseCreated={!!doc}
                canContinue={canContinue}
                continueHint={
                  doc && consentRequired && !consentOk
                    ? "Upload landlord consent attachment (analysis required) to continue."
                    : undefined
                }
                onCancel={() => router.push(subLeaseRoutes.list())}
                onUploadLease={async ({ baseLeaseId, leaseFile }) => {
                  const created = await dispatch(
                    uploadLeaseAsync({
                      baseLeaseId: baseLeaseId?.trim() ? baseLeaseId.trim() : undefined,
                      baseLeaseFile: leaseFile,
                    }) as any
                  ).unwrap();

                  // ✅ stay on Details page with id in URL
                  router.replace(subLeaseRoutes.new(created.id));
                }}
                onSubmit={async (values) => {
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
