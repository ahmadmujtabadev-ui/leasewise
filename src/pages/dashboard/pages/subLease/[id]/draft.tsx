/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";

import * as subLeaseThunks from "@/services/subLease/asyncThunk";

import DraftHeader from "@/components/subLease/draft_subLease/DraftHeader";
import ContextPanel from "@/components/subLease/draft_subLease/ContextPanel";
import EconomicsPanel from "@/components/subLease/draft_subLease/EconomicsPanel";
import InsurancePanel from "@/components/subLease/draft_subLease/InsurancePanel";
import DraftEditorCard from "@/components/subLease/draft_subLease/DraftEditorCard";
import VariablesCard from "@/components/subLease/draft_subLease/VariablesCard";

import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";

const toStr = (v: any) => (v === null || v === undefined ? "" : String(v));
const toBool = (v: any) => (v === true || v === "true" || v === 1 || v === "1");

function buildClausesText(items: Record<string, string>) {
  const entries = Object.entries(items || {});
  if (entries.length === 0) return "";
  return entries
    .map(([title, body]) => ` ${title}\n\n${body}\n`)
    .join("\n");
}

type NormalizedComment = {
  id: string;
  text: string;
  at?: string;
  author?: string;
};

function normalizeComments(raw: any): NormalizedComment[] {
  const arr = Array.isArray(raw) ? raw : [];

  return arr
    .map((c, idx) => {
      // comment can be string OR object
      if (typeof c === "string") {
        return { id: `${idx}`, text: c };
      }

      // ✅ match your API fields
      const text =
        c?.comment_text ??
        c?.commentText ??
        c?.comment ??
        c?.message ??
        c?.text ??
        c?.body ??
        "";

      const at =
        c?.created_at ??
        c?.createdAt ??
        c?.at ??
        c?.updated_at ??
        c?.updatedAt;

      const author =
        c?.userName ??
        c?.user?.name ??
        c?.author ??
        c?.createdByName ??
        c?.name ??
        "";

      return {
        id: String(c?._id ?? c?.id ?? idx),
        text: String(text || ""),
        at: at ? String(at) : undefined,
        author: author ? String(author) : undefined,
      };
    })
    .filter((x) => x.text.trim().length > 0)
    .sort((a, b) => {
      const ta = a.at ? new Date(a.at).getTime() : 0;
      const tb = b.at ? new Date(b.at).getTime() : 0;
      return tb - ta;
    });
}



// ✅ Variable keys exactly as you asked (and SubTenantName)
function buildVarsFromEntity(entity: any): Record<string, string> {
  const s = entity as any;
  const signers = s?.signers || s?.signature?.signers || s?.details?.signers || {};
  const subtenantName = signers?.subtenant?.Name || signers?.subtenant?.name || "";

  return {
    Suit: toStr(s?.Suit ?? s?.details?.suiteUnit ?? s?.details?.suite ?? ""),
    Floor: toStr(s?.Floor ?? s?.details?.floor ?? ""),
    Square_footage: toStr(s?.Square_footage ?? s?.details?.squareFootage ?? ""),
    Monthly_rent: toStr(s?.Monthly_rent ?? s?.details?.monthlyRent ?? ""),
    Escalation: toStr(s?.Escalation ?? s?.details?.escalation ?? ""),
    Cam: toStr(s?.Cam ?? s?.details?.camPassThrough ?? ""),
    Profit_share: toStr(s?.Profit_share ?? s?.details?.profitShare ?? ""),
    Permitted_use: toStr(s?.Permitted_use ?? s?.details?.permittedUse ?? ""),
    Include_standard: toStr(!!(s?.Include_standard ?? s?.details?.includeStandardInsuranceClause ?? false)),
    Minimum_Liability: toStr(s?.Minimum_Liability ?? s?.details?.minimumLiability ?? ""),
    Additional_insured_required: toStr(
      !!(s?.Additional_insured_required ?? s?.details?.additionalInsuredRequired ?? false)
    ),
    SubTenantName: toStr(subtenantName),
  };
}

function buildUpdateVariablePayload(localVars: Record<string, string>, entity: any) {
  // Backend expects exact field names + nested signer update
  const next: Record<string, any> = {
    Suit: localVars.Suit,
    Floor: localVars.Floor,
    Square_footage: localVars.Square_footage,
    Monthly_rent: localVars.Monthly_rent,
    Escalation: localVars.Escalation,
    Cam: localVars.Cam,
    Profit_share: localVars.Profit_share,
    Permitted_use: localVars.Permitted_use,
    Include_standard: toBool(localVars.Include_standard),
    Minimum_Liability: localVars.Minimum_Liability,
    Additional_insured_required: toBool(localVars.Additional_insured_required),
  };

  // ✅ Update signers.subtenant.Name via signers_json
  const curSigners = (entity as any)?.signers || {};
  const patchedSigners = {
    ...curSigners,
    subtenant: {
      ...(curSigners?.subtenant || {}),
      Name: localVars.SubTenantName || "",
    },
  };
  next.signers_json = JSON.stringify(patchedSigners);

  return next;
}

export default function SubLeaseDraftPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = router.query as { id?: string };

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? (entities as any)[id] : undefined;

  const [booting, setBooting] = useState(true);
  const [localText, setLocalText] = useState("");
  const [localVars, setLocalVars] = useState<Record<string, string>>({});

  const getThunk =
    (subLeaseThunks as any).getSubLeaseThunk ||
    (subLeaseThunks as any).getSubLeaseApiAsync ||
    (subLeaseThunks as any).getSubLeaseAsync;

  useEffect(() => {
    if (!id) return;
    if (typeof getThunk !== "function") return;

    (async () => {
      setBooting(true);
      try {
        await dispatch(getThunk({ id }) as any).unwrap();
      } catch {
        router.replace(subLeaseRoutes.list());
      } finally {
        setBooting(false);
      }
    })();
  }, [id, dispatch, router, getThunk]);

  // ✅ Hydrate draft text from API clauses + vars from API fields
  useEffect(() => {
    if (!entity) return;
    const clausesItems = (entity as any)?.draft?.clausesItems || (entity as any)?.Clauses?.items || {};
    const draftText = buildClausesText(clausesItems);

    setLocalText(draftText);
    setLocalVars(buildVarsFromEntity(entity));
  }, [entity]);

  const comments = useMemo(() => {
    // API shows "Comments": []
    const raw = (entity as any)?.Comments ?? (entity as any)?.comments ?? [];
    return normalizeComments(raw);
  }, [entity]);

  const clausesCount = useMemo(() => {
    const items = (entity as any)?.draft?.clausesItems || {};
    return Object.keys(items).length;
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
  updatedAtIso={(entity as any)?.updatedAt || (entity as any)?.updated_at}
  localText={localText}
  setLocalText={setLocalText}
  metaNote={`Loaded from API • ${clausesCount} clauses`}

  comments={comments}
onAddComment={async (text) => {
  const thunk = (subLeaseThunks as any).addSubLeaseCommentAsync;
  if (typeof thunk !== "function") return;

  await dispatch(
    thunk({
      subleaseId: String(id),
      text: text.trim(),
    }) as any
  ).unwrap();

  if (typeof getThunk === "function") {
    await dispatch(getThunk({ id }) as any).unwrap();
  }
}}

  onDownload={async () => {
    const thunk = (subLeaseThunks as any).downloadSubLeaseAsync;
    if (typeof thunk !== "function") return;

    const pdfUrl = await dispatch(thunk({ subleaseId: id }) as any).unwrap();
    window.open(pdfUrl, "_blank", "noopener,noreferrer");
  }}
  onApprove={async () => {
    const thunk = (subLeaseThunks as any).approveSubLeaseAsync;
    if (typeof thunk !== "function") return;

    await dispatch(thunk({ subleaseId: id }) as any).unwrap();
    router.push(subLeaseRoutes.signature(id!));
  }}
/>

            </div>

            {/* RIGHT */}
            <div className="lg:col-span-3">
              <VariablesCard
                localVars={localVars}
                setLocalVars={setLocalVars}
                // ✅ Update Variables -> update_variable API
                onUpdate={async () => {
                  const thunk = (subLeaseThunks as any).updateSubLeaseVariablesAsync;
                  if (typeof thunk !== "function") return;

                  const payload = buildUpdateVariablePayload(localVars, entity);
                  await dispatch(thunk({ subleaseId: id, values: payload }) as any).unwrap();

                  // refresh latest entity so UI reflects updated signers/fields/clauses
                  if (typeof getThunk === "function") {
                    await dispatch(getThunk({ id }) as any).unwrap();
                  }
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
