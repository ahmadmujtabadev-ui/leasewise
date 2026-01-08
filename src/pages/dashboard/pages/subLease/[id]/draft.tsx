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
import { appendAudit, patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";

import type { SubLeaseEntity } from "@/types/subLease";
import { applyVariables, generateSubLeaseDraft, SUBLEASE_TEMPLATE } from "@/utils/subLeaseDraft";

const cardTitle = "text-sm font-semibold text-slate-900";
const label = "text-[11px] font-semibold uppercase tracking-wide text-slate-500";

const money = (v?: number | string) => {
  if (v === undefined || v === null || v === "") return "—";
  return `$${v}`;
};

export default function SubLeaseDraftPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = router.query as { id?: string };

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? entities[id] : undefined;

  const [booting, setBooting] = useState(true);

  // local editable states
  const [localText, setLocalText] = useState("");
  const [localVars, setLocalVars] = useState<Record<string, string>>({});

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

  // hydrate editor/vars once entity exists
  useEffect(() => {
    if (!entity) return;

    // if no draft exists yet, generate once
    if (!entity.draft?.draftText) {
      const { draftText, variables } = generateSubLeaseDraft(entity);
      const updated: SubLeaseEntity = {
        ...entity,
        step: "draft",
        status: "In Review",
        draft: {
          ...entity.draft,
          draftText,
          variables,
          lastGeneratedAt: new Date().toISOString(),
        },
        updatedAt: new Date().toISOString(),
      };

      setLocalText(draftText);
      setLocalVars(Object.fromEntries(Object.entries(variables).map(([k, v]) => [k, String(v)])));

      dispatch(setStep({ id: updated.id, step: "draft" }));
      dispatch(setStatus({ id: updated.id, status: "In Review" }));
      dispatch(patchSubLease({ id: updated.id, patch: updated }));
      dispatch(upsertSubLeaseThunk({ entity: updated }) as any);
      dispatch(appendAudit({ id: updated.id, message: "Draft generated" }));
      return;
    }

    setLocalText(entity.draft.draftText);
    setLocalVars(
      Object.fromEntries(Object.entries(entity.draft.variables || {}).map(([k, v]) => [k, String(v)]))
    );
  }, [entity, dispatch]);

  const persist = async (updated: SubLeaseEntity, auditMsg?: string) => {
    dispatch(patchSubLease({ id: updated.id, patch: updated }));
    if (auditMsg) dispatch(appendAudit({ id: updated.id, message: auditMsg }));
    await dispatch(upsertSubLeaseThunk({ entity: updated }) as any).unwrap();
  };

  const chips = useMemo(() => {
    const keys = ["SUBTENANTLEGALNAME", "PREMISESSUITE", "CAMSHARE", "PREMISESAREA", "SUBLEASETERM", "SUBRENT", "INSURANCEMINIMUM"];
    const vars = entity?.draft?.variables || {};
    // SUBLEASETERM is not in variables by default, but you might want it; handle gracefully:
    return keys
      .map((k) => {
        if (k === "SUBLEASETERM") {
          const start = entity?.details?.subLeaseStart;
          const end = entity?.details?.subLeaseEnd;
          return { k, v: start && end ? `${start} → ${end}` : "—" };
        }
        return { k, v: vars[k] };
      })
      .filter((x) => x.v !== undefined && x.v !== "");
  }, [entity]);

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
          {/* TOP HEADER (matches your screenshot) */}
          <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="text-sm text-slate-500">{entity.title}</div>
              <div className="text-xs text-slate-400">
                Master tenant {entity.details.baseLeaseLabel || "Acme Retail LLC"} • Sub-lease{" "}
                {entity.details.subLeaseLegalEntity || entity.requester?.name || "—"}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StatusPill status={entity.status} />
            </div>
          </div>

          <Stepper active="draft" />

          <div className="grid gap-4 p-5 lg:grid-cols-12">
            {/* LEFT: CONTEXT */}
            <div className="lg:col-span-3 space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className={cardTitle}>Lease Context</div>
                <div className="mt-1 text-xs text-slate-500">Pulled from the executed lease</div>

                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Property</span>
                    <span className="text-right font-medium text-slate-900">
                      {entity.details.propertyAddress || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Term</span>
                    <span className="text-right font-medium text-slate-900">
                      {entity.details.baseTermStart || "—"} → {entity.details.baseTermEnd || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Rent</span>
                    <span className="font-medium text-slate-900">{money(entity.details.baseRent)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Deposit</span>
                    <span className="font-medium text-slate-900">{money(entity.details.baseDeposit)}</span>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-900">Sub-lease clause</div>
                  <div className="mt-1 text-xs text-slate-600">{entity.details.subLeaseClause || "—"}</div>
                </div>

                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-900">Use restrictions</div>
                  <div className="mt-1 text-xs text-slate-600">{entity.details.useRestrictions || "—"}</div>
                </div>

                {entity.details.landlordConsentRequired && (
                  <div className="mt-2 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Landlord consent required
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className={cardTitle}>Economics & Deposits</div>
                <div className="mt-1 text-xs text-slate-500">
                  Track cash flow alignment with master lease
                </div>

                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Sub-rent</span>
                    <span className="font-medium">{money(entity.details.monthlyRent)} / month</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Escalation</span>
                    <span className="font-medium">{entity.details.escalation || "—"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>CAM & Operating</span>
                    <span className="text-right text-xs text-slate-500">
                      {entity.details.camPassThrough || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Utilities</span>
                    <span className="text-right text-xs text-slate-500">
                      {entity.details.utilitiesAllocation || "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Profit share</span>
                    <span className="text-right text-xs text-slate-500">
                      {entity.details.profitShare || "—"}
                    </span>
                  </div>

                  {/* deposit may be stored as details.securityDeposit later; show placeholder */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-semibold text-slate-700">Security Deposit</div>
                    <div className="mt-1 text-xs text-slate-600">
                      Amount:{" "}
                      <span className="font-medium text-slate-900">
                        {(entity.details as any).securityDeposit ? `$${(entity.details as any).securityDeposit}` : "$12,000"}
                      </span>{" "}
                      • Top-up: <span className="font-medium text-slate-900">$3,000</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className={cardTitle}>Insurance Summary</div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                  <li>Highlight minimum coverage and additional insured requirement</li>
                  <li>
                    Minimum liability:{" "}
                    <span className="font-medium text-slate-900">{entity.details.minimumLiability || "—"}</span>
                  </li>
                  <li>
                    Additional insured required:{" "}
                    <span className="font-medium text-slate-900">
                      {entity.details.additionalInsuredRequired ? "Yes" : "No"}
                    </span>
                  </li>
                  <li>Waiver of subrogation included; standard language enabled.</li>
                </ul>
              </div>
            </div>

            {/* CENTER: DRAFT */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className={cardTitle}>Sub-lease Draft</div>
                    <div className="mt-1 text-xs text-slate-500">
                      Last auto-saved {new Date(entity.updatedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-slate-200 bg-white">
                  <textarea
                    value={localText}
                    onChange={(e) => setLocalText(e.target.value)}
                    className="h-[520px] w-full resize-none rounded-lg px-3 py-3 text-sm text-slate-800 outline-none"
                    placeholder="Draft text..."
                  />
                </div>

                {/* chips like screenshot */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {chips.map((c) => (
                    <span
                      key={c.k}
                      className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                    >
                      {c.k}: {String(c.v)}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    className="rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                    onClick={async () => {
                      const { draftText, variables } = generateSubLeaseDraft(entity);
                      const updated: SubLeaseEntity = {
                        ...entity,
                        status: "In Review",
                        step: "draft",
                        draft: {
                          ...entity.draft,
                          draftText,
                          variables,
                          lastGeneratedAt: new Date().toISOString(),
                        },
                        updatedAt: new Date().toISOString(),
                      };

                      setLocalText(draftText);
                      setLocalVars(Object.fromEntries(Object.entries(variables).map(([k, v]) => [k, String(v)])));

                      dispatch(setStep({ id: updated.id, step: "draft" }));
                      dispatch(setStatus({ id: updated.id, status: "In Review" }));
                      await persist(updated, "AI suggestions generated");
                    }}
                  >
                    ✨ AI Suggestions
                  </button>

                  <button
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    onClick={async () => {
                      const nextStatus = entity.details.landlordConsentRequired
                        ? "Waiting on landlord"
                        : "Ready for signature";

                      const updated: SubLeaseEntity = {
                        ...entity,
                        step: "signature",
                        status: nextStatus,
                        draft: {
                          ...entity.draft,
                          draftText: localText,
                          variables: Object.fromEntries(Object.entries(localVars).map(([k, v]) => [k, v])),
                        },
                        updatedAt: new Date().toISOString(),
                      };

                      dispatch(setStep({ id: updated.id, step: "signature" }));
                      dispatch(setStatus({ id: updated.id, status: nextStatus }));
                      await persist(updated, "Draft approved");
                      router.push(subLeaseRoutes.signature(entity.id));
                    }}
                  >
                    Approve Sublease
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: VARIABLES */}
            <div className="lg:col-span-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className={cardTitle}>Variables</div>

                <div className="mt-3 space-y-3">
                  {Object.keys(localVars).length === 0 ? (
                    <div className="text-sm text-slate-500">No variables yet.</div>
                  ) : (
                    Object.entries(localVars).map(([k, v]) => (
                      <div key={k}>
                        <div className={label}>{k}</div>
                        <input
                          value={v}
                          onChange={(e) => setLocalVars((p) => ({ ...p, [k]: e.target.value }))}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                        />
                      </div>
                    ))
                  )}
                </div>

                <button
                  className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  onClick={async () => {
                    // Re-render draft from template using updated variables
                    const nextVars = Object.fromEntries(Object.entries(localVars).map(([k, v]) => [k, v]));
                    const nextText = applyVariables(entity.draft?.templateVersion ? SUBLEASE_TEMPLATE : SUBLEASE_TEMPLATE, nextVars);

                    setLocalText(nextText);

                    const updated: SubLeaseEntity = {
                      ...entity,
                      draft: {
                        ...entity.draft,
                        variables: nextVars,
                        draftText: nextText,
                      },
                      updatedAt: new Date().toISOString(),
                    };

                    await persist(updated, "Variables updated");
                  }}
                >
                  Update Variables
                </button>

                <div className="mt-3 text-xs text-slate-500">
                  Later: connect editable variables to a real templating pipeline via API.
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 pb-5">
            <button
              className="text-sm text-slate-500 hover:text-slate-700"
              onClick={() => router.push(subLeaseRoutes.list())}
            >
              ← Back to list
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
