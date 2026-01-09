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

import ExecutedSummaryCard from "@/components/subLease/executed_subLease/ExecutedSummaryCard";
import PremisesNoticesCard from "@/components/subLease/executed_subLease/PremisesNoticesCard";
import TimelineAuditCard from "@/components/subLease/executed_subLease//TimelineAuditCard";
import EconomicsRecapCard from "@/components/subLease/executed_subLease/EconomicsRecapCard";
import SubLeaseHeader from "@/components/subLease/draft_subLease/DraftHeader";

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
            {/* LEFT MAIN */}
            <div className="lg:col-span-8 space-y-3">
              <ExecutedSummaryCard
                entity={entity}
                onDownloadPdf={() => alert("Later: download executed PDF from API")}
                onDownloadCertificate={() => alert("Later: download certificate from API")}
              />

              <PremisesNoticesCard
                entity={entity}
                onViewFloorPlan={() => alert("Later: open floor plan")}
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
