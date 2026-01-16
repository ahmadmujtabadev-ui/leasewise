/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

import Stepper from "@/components/subLease/Stepper";
import StatusPill from "@/components/subLease/StatusPill";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import * as subLeaseThunks from "@/services/subLease/asyncThunk";
import {  setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";

import { getLoggedInUserAsync, LoggedInUser } from "@/services/dashboard/asyncThunk";
import { RootState } from "@/redux/store";
import SignatureModal, { SignatureModalSubmitPayload } from "@/components/modals/leaseModals.tsx/signatureModel";

type SignerRole = "Landlord" | "Tenant" | "Sub-tenant";

type SignerRow = {
  key: "landlord" | "tenant" | "subtenant";
  role: SignerRole;
  name: string;
  email: string;
  phone: string;
  signed: boolean;
  signatureType?: string | null;
  signatureDate?: string | null;
};

const badge = {
  done: "inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700",
  pending: "inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700",
  mine: "inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

function safeLower(s: any) {
  return String(s || "").trim().toLowerCase();
}

export default function SubLeaseSignaturePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = router.query as { id?: string };

  const { entities, isLoading } = useAppSelector((s) => s.subLease);
  const entity = id ? entities[id] : undefined;

  const [booting, setBooting] = useState(true);

  const getThunk =
    (subLeaseThunks as any).getSubLeaseThunk ||
    (subLeaseThunks as any).getSubLeaseApiAsync ||
    (subLeaseThunks as any).getSubLeaseAsync;

  const addSignThunk = (subLeaseThunks as any).addSubLeaseSignAsync;
  const finalizeThunk = (subLeaseThunks as any).finalizeSubLeaseAsync;
  const downloadThunk = (subLeaseThunks as any).downloadSubLeaseAsync;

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

  // Load sublease
  useEffect(() => {
    if (!id) return;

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

  // Logged-in user
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;

  useEffect(() => {
    if (!loggedInUser) dispatch(getLoggedInUserAsync() as any);
  }, [loggedInUser, dispatch]);

  const currentEmail = useMemo(() => safeLower(loggedInUser?.email), [loggedInUser?.email]);

  const signerRows: SignerRow[] = useMemo(() => {
    const s = (entity as any)?.signers || {};

    const mk = (key: "landlord" | "tenant" | "subtenant", role: SignerRole): SignerRow => ({
      key,
      role,
      name: s?.[key]?.Name || "—",
      email: s?.[key]?.Email || "—",
      phone: s?.[key]?.Contact_number || "—",
      signed: !!s?.[key]?.signed,
      signatureType: s?.[key]?.SignatureType ?? null,
      signatureDate: s?.[key]?.Signature_date ?? null,
    });

    return [mk("landlord", "Landlord"), mk("tenant", "Tenant"), mk("subtenant", "Sub-tenant")];
  }, [entity]);

  // filter/search
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "mine" | "pending" | "done">("all");

  const filtered = useMemo(() => {
    const qq = safeLower(q);

    return signerRows.filter((r) => {
      const matchesQ =
        !qq ||
        safeLower(r.name).includes(qq) ||
        safeLower(r.email).includes(qq) ||
        safeLower(r.role).includes(qq);

      if (!matchesQ) return false;

      if (filter === "all") return true;
      if (filter === "mine") return safeLower(r.email) === currentEmail;
      if (filter === "pending") return !r.signed;
      if (filter === "done") return r.signed;

      return true;
    });
  }, [signerRows, q, filter, currentEmail]);

  // modal state
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [activeSigner, setActiveSigner] = useState<SignerRow | null>(null);

  // const openPdf = (url: string) => {
  //   window.open(url, "_blank", "noopener,noreferrer");
  // };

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
                Master tenant {entity.details.baseLeaseLabel || "—"} • Sub-lease{" "}
                {entity.details.subLeaseLegalEntity || "—"}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StatusPill status={entity.status} />
            </div>
          </div>

          <Stepper active="signature" />

          <div className="p-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Signers</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Only the signer whose email matches the logged-in user can sign.
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    className={inputClass}
                    placeholder="Search name / email / role"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                  <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value as any)}>
                    <option value="all">All</option>
                    <option value="mine">My signer</option>
                    <option value="pending">Pending</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>

              {/* table */}
              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Role</th>
                      <th className="px-3 py-2 text-left font-medium">Name</th>
                      <th className="px-3 py-2 text-left font-medium">Email</th>
                      <th className="px-3 py-2 text-left font-medium">Phone</th>
                      <th className="px-3 py-2 text-left font-medium">Status</th>
                      <th className="px-3 py-2 text-right font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((r) => {
                      const isMine = safeLower(r.email) === currentEmail;

                      return (
                        <tr key={r.key} className="border-t border-slate-200">
                          <td className="px-3 py-2 text-slate-700">{r.role}</td>
                          <td className="px-3 py-2 font-medium text-slate-900">{r.name}</td>
                          <td className="px-3 py-2 text-slate-600">{r.email}</td>
                          <td className="px-3 py-2 text-slate-600">{r.phone}</td>

                          <td className="px-3 py-2">
                            {r.signed ? (
                              <span className={badge.done}>Done</span>
                            ) : isMine ? (
                              <span className={badge.mine}>Ready for you</span>
                            ) : (
                              <span className={badge.pending}>Pending</span>
                            )}
                          </td>

                          <td className="px-3 py-2 text-right">
                            {r.signed ? (
                              <span className="text-xs text-slate-500">—</span>
                            ) : isMine ? (
                              <button
                                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                onClick={() => {
                                  setActiveSigner(r);
                                  setSignModalOpen(true);
                                }}
                                type="button"
                              >
                                Sign
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500">Waiting</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                          No signers found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* actions */}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-500">
                  Logged in as: <span className="font-semibold">{currentEmail || "—"}</span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
<button
  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
  type="button"
onClick={async () => {
  const url = await dispatch(
    downloadThunk({ subleaseId: entity.id, isCertificate: false }) as any
  ).unwrap();
  await downloadPdfFile(url, `${entity.title || "Sublease"}-${entity.id}.pdf`);
}}

>
  Download Sublease
</button>

                  <button
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    type="button"
                    onClick={async () => {
                      const updated = await dispatch(finalizeThunk({ subleaseId: entity.id }) as any).unwrap();

                      dispatch(setStep({ id: updated.id, step: "executed" as any }));
                      dispatch(setStatus({ id: updated.id, status: updated.status as any }));

                      router.push(subLeaseRoutes.executed(entity.id));
                    }}
                  >
                    Mark Executed
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={() => router.push(subLeaseRoutes.draft(entity.id))}
                  type="button"
                >
                  Back
                </button>

                <button
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={() => router.push(subLeaseRoutes.list())}
                  type="button"
                >
                  Back to list
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Common modal reused */}
<SignatureModal
  isOpen={signModalOpen}
  signer={{ name: activeSigner?.name || "Signer" }}
  onClose={() => {
    setSignModalOpen(false);
    setActiveSigner(null);
  }}
  onSubmit={async (payload: SignatureModalSubmitPayload) => {
    if (!activeSigner) return;

    await dispatch(
      addSignThunk({
        subleaseId: entity.id,
        // ✅ already "text" | "image"
        sign_type: payload.sign_type,
        // ✅ only for text
        sign_text: payload.sign_text,
        // ✅ for draw/upload (draw is converted to file by modal)
        signature_img: payload.signature_img,
      }) as any
    ).unwrap();

    await dispatch(getThunk({ id: entity.id }) as any).unwrap();

    setSignModalOpen(false);
    setActiveSigner(null);
  }}
/>

    </DashboardLayout>
  );
}
