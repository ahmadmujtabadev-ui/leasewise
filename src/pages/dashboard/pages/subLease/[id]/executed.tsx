/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import Stepper from "@/components/subLease/Stepper";
import StatusPill from "@/components/subLease/StatusPill";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { appendAudit, patchSubLease } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity } from "@/types/subLease";

const money = (v?: number | string) => {
  if (v === undefined || v === null || v === "") return "—";
  return `$${v}`;
};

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

      <div className="p-6">
        <div className="rounded-xl border border-slate-200 bg-white">
          {/* header */}
          <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="text-sm text-slate-500">{entity.title}</div>
              <div className="text-xs text-slate-400">
                Master tenant {entity.details.baseLeaseLabel || "Acme Retail LLC"} • Sub-lease{" "}
                {entity.details.subLeaseLegalEntity || "—"}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StatusPill status={entity.status} />
            </div>
          </div>

          <Stepper active="executed" />

          <div className="grid gap-4 p-5 lg:grid-cols-12">
            {/* LEFT MAIN */}
            <div className="lg:col-span-8 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Executed Sub-lease</div>
                <div className="mt-1 text-xs text-slate-500">
                  Executed envelope completed on Pending execution
                </div>

                <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">Sub-lease</div>
                    <div className="font-medium text-slate-900">{entity.details.subLeaseLegalEntity || "—"}</div>
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="text-xs text-slate-500">Premises</div>
                    <div className="font-medium text-slate-900">
                      {entity.details.suiteUnit || "—"}
                      {entity.details.squareFootage ? `, ${entity.details.squareFootage} SF` : ""}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">Term</div>
                    <div className="font-medium text-slate-900">
                      {entity.details.subLeaseStart || "—"} → {entity.details.subLeaseEnd || "—"}
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="text-xs text-slate-500">Sub-rent</div>
                    <div className="font-medium text-slate-900">{money(entity.details.monthlyRent)} / month</div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">Deposit</div>
                    <div className="font-medium text-slate-900">
                      {(entity.details as any).securityDeposit
                        ? money((entity.details as any).securityDeposit)
                        : "$12,000"}
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="text-xs text-slate-500">Executed at</div>
                    <div className="font-medium text-slate-900">
                      {entity.executed.executedAt ? new Date(entity.executed.executedAt).toLocaleString() : "—"}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 md:grid-cols-2">
                  <button
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => alert("Later: download executed PDF from API")}
                  >
                    Download Executed PDF
                  </button>

                  <button
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => alert("Later: download certificate from API")}
                  >
                    Download Certificate
                  </button>
                </div>
              </div>

              {/* Premises & Notices (block 1) */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Premises & Notices</div>
                <div className="mt-1 text-xs text-slate-500">Confirm scope and updated notice addresses</div>

                <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="text-slate-500">Premises</span>
                    <span className="font-medium text-slate-900">
                      {entity.details.suiteUnit || "—"}
                      {entity.details.squareFootage ? `, ${entity.details.squareFootage} SF` : ""}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="text-slate-500">Floor Plan</span>
                    <button
                      className="text-sm font-semibold text-blue-600 hover:underline"
                      onClick={() => alert("Later: open floor plan")}
                    >
                      View floor plan
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-sm">
                    <span className="text-slate-500">Notices</span>
                    <span className="text-sm text-slate-700">
                      Updated notice addresses included in Exhibit B.
                    </span>
                  </div>
                </div>
              </div>

              {/* Premises & Notices (block 2: economics summary like screenshot) */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Premises & Notices</div>
                <div className="mt-1 text-xs text-slate-500">Confirm scope and updated notice addresses</div>

                <div className="mt-3 space-y-1 text-sm text-slate-700">
                  <div>Sub-rent: {money(entity.details.monthlyRent)} / month</div>
                  <div>Escalation: {entity.details.escalation || "—"}</div>
                  <div>CAM & Operating: {entity.details.camPassThrough || "—"}</div>
                  <div>Utilities: {entity.details.utilitiesAllocation || "—"}</div>
                  <div>Profit share: {entity.details.profitShare || "—"}</div>
                  <div>
                    Deposit:{" "}
                    {(entity.details as any).securityDeposit
                      ? `${money((entity.details as any).securityDeposit)} (Separate; held by landlord)`
                      : "$12,000 (Separate; held by landlord)"}
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    onClick={async () => {
                      const updated: SubLeaseEntity = {
                        ...entity,
                        updatedAt: new Date().toISOString(),
                      };
                      await persist(updated, "Executed summary viewed");
                    }}
                  >
                    Log View
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: TIMELINE */}
            <div className="lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold text-slate-900">Timeline & Audit</div>
                <div className="mt-1 text-xs text-slate-500">Key events for this sub-lease</div>

                <div className="mt-3 space-y-2">
                  {audit.length === 0 ? (
                    <div className="text-sm text-slate-500">No activity yet.</div>
                  ) : (
                    audit.map((a, idx) => (
                      <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <div className="text-[11px] text-slate-500">
                          {new Date(a.at).toLocaleString()} • You
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{a.message}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => router.push(subLeaseRoutes.signature(entity.id))}
                  >
                    Back
                  </button>
                </div>
              </div>
            </div>
          </div>

          {isLoading && <div className="px-5 pb-5 text-sm text-slate-500">Saving...</div>}
        </div>
      </div>
    </DashboardLayout>
  );
}
