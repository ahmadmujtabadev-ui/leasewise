/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

const PLACEHOLDER_VARS: Record<string, string> = {};

const toStr = (v: any) => (v === null || v === undefined ? "" : String(v));
// const toBool = (v: any) =>
//   v === true || v === "true" || v === 1 || v === "1" || String(v).toLowerCase() === "true";

const BOOL_KEYS = new Set(["Include_standard", "Additional_insured_required"]);

function normalizeValue(key: string, v: unknown) {
  if (v === null || v === undefined) return "";
  if (BOOL_KEYS.has(key)) {
    const s = String(v).trim().toLowerCase();
    return s === "true" ? "true" : "false";
  }
  return String(v).trim();
}

function buildClausesText(items: Record<string, string>) {
  const entries = Object.entries(items || {});
  if (entries.length === 0) return "";
  return entries.map(([title, body]) => ` ${title}\n\n${body}\n`).join("\n");
}

type NormalizedComment = {
  id: string;
  text: string;
  at?: string;
  author?: string;
  verified?: boolean; // keep boolean
};

function toBoolStrict(v: unknown): boolean | undefined {
  if (typeof v === "boolean") return v;

  if (typeof v === "string") {
    const s = v.trim().toLowerCase();
    if (s === "true") return true;
    if (s === "false") return false;
  }

  if (typeof v === "number") {
    if (v === 1) return true;
    if (v === 0) return false;
  }

  return undefined;
}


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
export function normalizeComments(raw: any): NormalizedComment[] {
  const arr = Array.isArray(raw) ? raw : [];

  return arr
    .map((c, idx): NormalizedComment | null => {
      if (typeof c === "string") {
        const t = c.trim();
        if (!t) return null;
        return { id: `${idx}`, text: t };
      }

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

      // supports both `varified` (typo) and `verified`
      const verifiedRaw = c?.verified ?? c?.varified;
      const verified = toBoolStrict(verifiedRaw);

      const normalized: NormalizedComment = {
        id: String(c?._id ?? c?.id ?? idx),
        text: String(text || "").trim(),
        at: at ? String(at) : undefined,
        author: author ? String(author) : undefined,
        verified,
      };

      if (!normalized.text) return null;
      return normalized;
    })
    .filter((x): x is NormalizedComment => Boolean(x))
    .sort((a, b) => {
      const ta = a.at ? new Date(a.at).getTime() : 0;
      const tb = b.at ? new Date(b.at).getTime() : 0;
      return tb - ta;
    });
}

/**
 * ✅ Variable keys exactly like your card ORDER (+SubTenantName)
 * This is the "baseline" coming from API entity.
 */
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
    Include_standard: normalizeValue(
      "Include_standard",
      s?.Include_standard ?? s?.details?.includeStandardInsuranceClause ?? false
    ),
    Minimum_Liability: toStr(s?.Minimum_Liability ?? s?.details?.minimumLiability ?? ""),
    Additional_insured_required: normalizeValue(
      "Additional_insured_required",
      s?.Additional_insured_required ?? s?.details?.additionalInsuredRequired ?? false
    ),
    SubTenantName: toStr(subtenantName),
  };
}

/**
 * ✅ Build PATCH payload: only changed keys compared to baselineRef.
 * Includes signers_json ONLY if SubTenantName changed.
 */
function buildChangedVariablesPayload(
  localVars: Record<string, string>,
  baselineVars: Record<string, string>,
  entity: any
) {
  const patch: Record<string, any> = {};

  for (const [key, localVal] of Object.entries(localVars)) {
    const next = normalizeValue(key, localVal);
    const prev = normalizeValue(key, baselineVars?.[key]);

    if (next !== prev) {
      if (BOOL_KEYS.has(key)) patch[key] = next === "true";
      else patch[key] = next;
    }
  }

  const subTenantChanged =
    normalizeValue("SubTenantName", localVars.SubTenantName) !==
    normalizeValue("SubTenantName", baselineVars.SubTenantName);

  if (subTenantChanged) {
    const curSigners = (entity as any)?.signers || {};
    const patchedSigners = {
      ...curSigners,
      subtenant: {
        ...(curSigners?.subtenant || {}),
        Name: localVars.SubTenantName || "",
      },
    };
    patch.signers_json = JSON.stringify(patchedSigners);
  }

  return patch;
}


export default function SubLeaseDraftPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id: rawId } = router.query as { id?: string | string[] };

  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? (entities as any)[id] : undefined;

  const [booting, setBooting] = useState(true);
  const [localText, setLocalText] = useState("");
  const [localVars, setLocalVars] = useState<Record<string, string>>(PLACEHOLDER_VARS);
  const downloadThunk = (subLeaseThunks as any).downloadSubLeaseAsync;

  const [isUpdatingVars, setIsUpdatingVars] = useState(false);

  // baseline for diff (do NOT overwrite while user is typing)
  const baselineVarsRef = useRef<Record<string, string>>(PLACEHOLDER_VARS);
  const didInitForIdRef = useRef<string | null>(null);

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

  useEffect(() => {
    if (!entity || !id) return;

    if (didInitForIdRef.current !== id) {
      didInitForIdRef.current = id;

      const initialVars = buildVarsFromEntity(entity);
      baselineVarsRef.current = initialVars;
      setLocalVars(initialVars);

      // optional: set initial text here too, but not required
    }
  }, [entity, id]);
  const clausesItems = useMemo(() => {
    return (entity as any)?.draft?.clausesItems || (entity as any)?.Clauses?.items || {};
  }, [entity]);

  const clausesKey = useMemo(() => JSON.stringify(clausesItems || {}), [clausesItems]);

  useEffect(() => {
    if (!entity || !id) return;

    const nextText = buildClausesText(clausesItems);
    setLocalText(nextText);
  }, [id, clausesKey]);

  const comments = useMemo(() => {
    const raw = (entity as any)?.Comments ?? (entity as any)?.comments ?? [];
    return normalizeComments(raw);
  }, [entity]);

  const clausesCount = useMemo(() => {
    const items = (entity as any)?.draft?.clausesItems || {};
    return Object.keys(items).length;
  }, [entity]);

  const varsPatch = useMemo(() => {
    if (!entity) return {};
    return buildChangedVariablesPayload(localVars, baselineVarsRef.current, entity);
  }, [localVars, entity]);

  const varsDirty = Object.keys(varsPatch).length > 0;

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
                  const url = await dispatch(
                    downloadThunk({ subleaseId: entity.id, isCertificate: false }) as any
                  ).unwrap();
                  await downloadPdfFile(url, `${entity.title || "Sublease"}-${entity.id}.pdf`);
                }}

                onApprove={async () => {
                  const thunk = (subLeaseThunks as any).approveSubLeaseAsync;
                  if (typeof thunk !== "function") return;

                  await dispatch(thunk({ subleaseId: id }) as any).unwrap();
                  router.push(subLeaseRoutes.signature(id!));
                }}
                onSaveDraft={async () => {
                  const thunk = (subLeaseThunks as any).updateSubLeaseClausesAsync;
                  if (typeof thunk !== "function") return;

                  await dispatch(thunk({ subleaseId: String(id) }) as any).unwrap();

                  if (typeof getThunk === "function") {
                    await dispatch(getThunk({ id }) as any).unwrap();
                  }
                }}
              />
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-3">
              <VariablesCard
                localVars={localVars}
                setLocalVars={setLocalVars}
                isUpdating={isUpdatingVars}
                canUpdate={varsDirty && !isUpdatingVars}
                helperText={!varsDirty ? "No changes to update." : undefined}
                onUpdate={async () => {
                  const thunk = (subLeaseThunks as any).updateSubLeaseVariablesAsync;
                  if (typeof thunk !== "function") return;

                  const patch = buildChangedVariablesPayload(localVars, baselineVarsRef.current, entity);

                  if (Object.keys(patch).length === 0) return;

                  setIsUpdatingVars(true);
                  try {
                    await dispatch(thunk({ subleaseId: id, values: patch }) as any).unwrap();

                    if (typeof getThunk === "function") {
                      await dispatch(getThunk({ id }) as any).unwrap();
                    }

                    // ✅ update baseline to current local vars after successful save
                    baselineVarsRef.current = {
                      ...baselineVarsRef.current,
                      ...Object.fromEntries(
                        Object.entries(localVars).map(([k, v]) => [k, normalizeValue(k, v)])
                      ),
                    };
                  } finally {
                    setIsUpdatingVars(false);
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
