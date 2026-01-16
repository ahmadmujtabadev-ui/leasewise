/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { appendAudit, patchSubLease } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity } from "@/types/subLease";
import * as subLeaseThunks from "@/services/subLease/asyncThunk";

import ExecutedSummaryCard from "@/components/subLease/executed_subLease/ExecutedSummaryCard";
import PremisesNoticesCard from "@/components/subLease/executed_subLease/PremisesNoticesCard";
import TimelineAuditCard from "@/components/subLease/executed_subLease//TimelineAuditCard";
import EconomicsRecapCard from "@/components/subLease/executed_subLease/EconomicsRecapCard";
import SubLeaseHeader from "@/components/subLease/draft_subLease/DraftHeader";

// ✅ Extract URL from thunk response (supports string or nested object)
function extractPdfUrl(res: any): string | null {
  if (!res) return null;
  if (typeof res === "string") return res;

  return (
    res?.data?.sublease?.template_url ||
    res?.data?.template_url ||
    res?.sublease?.template_url ||
    res?.template_url ||
    res?.data?.sublease?.certificate_url ||
    res?.data?.certificate_url ||
    res?.sublease?.certificate_url ||
    res?.certificate_url ||
    null
  );
}

// ✅ signature page logic (NO fallback)
const downloadPdfFile = async (url: string, filename: string) => {
  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) throw new Error("Failed to fetch PDF");

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(objectUrl);
};

function safeFileName(s: string) {
  return String(s || "Sublease").replace(/[\\/:*?"<>|]+/g, "-");
}

export default function SubLeaseExecutedPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = router.query as { id?: string };

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? entities[id] : undefined;

  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (!id) return;

    (async () => {
      setBooting(true);
      try {
        await dispatch(getSubLeaseThunk({ id }) as any).unwrap();
      } catch {
        router.replace(subLeaseRoutes.list());
      } finally {
        setBooting(false);
      }
    })();
  }, [id, dispatch, router]);

  const audit = useMemo(() => entity?.executed?.auditTrail ?? [], [entity?.executed?.auditTrail]);

  const persist = async (updated: SubLeaseEntity, auditMsg?: string) => {
    dispatch(patchSubLease({ id: updated.id, patch: updated }));
    if (auditMsg) dispatch(appendAudit({ id: updated.id, message: auditMsg }));
    await dispatch(upsertSubLeaseThunk({ entity: updated }) as any).unwrap();
  };

  // ✅ Common download handler (save URL + download like signature page)
  const handleDownload = async (opts: { isCertificate: boolean }) => {
    if (!entity?.id) return;

    const thunk = (subLeaseThunks as any).downloadSubLeaseAsync;
    if (typeof thunk !== "function") return;

    const res = await dispatch(
      thunk({ subleaseId: String(entity.id), isCertificate: opts.isCertificate }) as any
    ).unwrap();

    const url = extractPdfUrl(res);
    if (!url) return;

    // ✅ Save URL in redux
    dispatch(
      patchSubLease({
        id: entity.id,
        patch: opts.isCertificate ? ({ certificateUrl: url } as any) : ({ templateUrl: url } as any),
      })
    );

    const title = safeFileName((entity as any)?.title || "Sublease");
    const filename = opts.isCertificate
      ? `${title}-certificate-${entity.id}.pdf`
      : `${title}-${entity.id}.pdf`;

    // ✅ download like signature page
    await downloadPdfFile(url, filename);
  };

  if (!entity) {
    return (
      <DashboardLayout>
        <LoadingOverlay visible={isLoading || booting} />
        <div className="p-6">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading || booting} />

      <div className="p-2 md:p-6">
        <div className="rounded-xl border border-slate-200 bg-white">
          <SubLeaseHeader entity={entity} activeStep="executed" />

          <div className="grid gap-4 p-5 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-3">
              <ExecutedSummaryCard
                entity={entity}
                onDownloadPdf={async () => {
                  await handleDownload({ isCertificate: false });
                }}
                onDownloadCertificate={async () => {
                  await handleDownload({ isCertificate: true });
                }}
              />

              <PremisesNoticesCard
                entity={entity}
                onViewFloorPlan={() => {
                  const url = (entity as any)?.Floor_plan || (entity as any)?.details?.floorPlanRef || "";
                  if (!url) return;
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
              />

              <EconomicsRecapCard
                entity={entity}
                onLogView={async () => {
                  const updated: SubLeaseEntity = { ...entity, updatedAt: new Date().toISOString() };
                  await persist(updated, "Executed summary viewed");
                }}
              />
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-4">
<TimelineAuditCard
  audit={audit}
  entity={entity as any}
  onBack={() => router.push(subLeaseRoutes.signature(entity.id))}
/>

            </div>
          </div>

          {isLoading && <div className="px-5 pb-5 text-sm text-slate-500">Saving...</div>}
        </div>
      </div>
    </DashboardLayout>
  );
}
