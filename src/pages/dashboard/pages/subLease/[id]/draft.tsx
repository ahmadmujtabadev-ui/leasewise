/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { appendAudit, patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";

import type { SubLeaseEntity } from "@/types/subLease";
import { applyVariables, generateSubLeaseDraft, SUBLEASE_TEMPLATE } from "@/utils/subLeaseDraft";

import DraftHeader from "@/components/subLease/draft_subLease/DraftHeader";
import ContextPanel from "@/components/subLease/draft_subLease/ContextPanel";
import EconomicsPanel from "@/components/subLease/draft_subLease/EconomicsPanel";
import InsurancePanel from "@/components/subLease/draft_subLease/InsurancePanel";
import DraftEditorCard from "@/components/subLease/draft_subLease/DraftEditorCard";
import VariablesCard from "@/components/subLease/draft_subLease/VariablesCard";
import { buildChips, fromStringVars, toStringVars ,} from "@/constants/subLeaseHelper/helpers";


export default function SubLeaseDraftPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = router.query as { id?: string };

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? entities[id] : undefined;

  const [booting, setBooting] = useState(true);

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

  useEffect(() => {
    if (!entity) return;

    // generate if missing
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
      setLocalVars(toStringVars(variables));

      dispatch(setStep({ id: updated.id, step: "draft" }));
      dispatch(setStatus({ id: updated.id, status: "In Review" }));
      dispatch(patchSubLease({ id: updated.id, patch: updated }));
      dispatch(upsertSubLeaseThunk({ entity: updated }) as any);
      dispatch(appendAudit({ id: updated.id, message: "Draft generated" }));
      return;
    }

    setLocalText(entity.draft.draftText);
    setLocalVars(toStringVars(entity.draft.variables));
  }, [entity, dispatch]);

  const persist = async (updated: SubLeaseEntity, auditMsg?: string) => {
    dispatch(patchSubLease({ id: updated.id, patch: updated }));
    if (auditMsg) dispatch(appendAudit({ id: updated.id, message: auditMsg }));
    await dispatch(upsertSubLeaseThunk({ entity: updated }) as any).unwrap();
  };

  const chips = useMemo(() => buildChips(entity), [entity]);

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
          <DraftHeader entity={entity} activeStep="draft" />

          <div className="grid gap-4 p-5 lg:grid-cols-12">
            {/* LEFT */}
            <div className="lg:col-span-3 space-y-3">
              <ContextPanel entity={entity} />
              <EconomicsPanel entity={entity} />
              <InsurancePanel entity={entity} />
            </div>

            {/* CENTER */}
            <div className="lg:col-span-6">
              <DraftEditorCard
                updatedAtIso={entity.updatedAt}
                localText={localText}
                setLocalText={setLocalText}
                chips={chips}
                onAiSuggestions={async () => {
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
                  setLocalVars(toStringVars(variables));

                  dispatch(setStep({ id: updated.id, step: "draft" }));
                  dispatch(setStatus({ id: updated.id, status: "In Review" }));
                  await persist(updated, "AI suggestions generated");
                }}
                onApprove={async () => {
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
                      variables: fromStringVars(localVars),
                    },
                    updatedAt: new Date().toISOString(),
                  };

                  dispatch(setStep({ id: updated.id, step: "signature" }));
                  dispatch(setStatus({ id: updated.id, status: nextStatus }));
                  await persist(updated, "Draft approved");
                  router.push(subLeaseRoutes.signature(entity.id));
                }}
              />
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-3">
              <VariablesCard
                localVars={localVars}
                setLocalVars={setLocalVars}
                onUpdate={async () => {
                  const nextVars = fromStringVars(localVars);
                  const nextText = applyVariables(SUBLEASE_TEMPLATE, nextVars);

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
              />
            </div>
          </div>

          <div className="px-5 pb-5">
            <button
              className="text-sm text-slate-500 hover:text-slate-700"
              onClick={() => router.push(subLeaseRoutes.list())}
              type="button"
            >
              ← Back to list
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
