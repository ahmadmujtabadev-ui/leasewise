/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { nanoid } from "@reduxjs/toolkit";

import Stepper from "@/components/subLease/Stepper";
import StatusPill from "@/components/subLease/StatusPill";
import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { appendAudit, patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity, SubLeaseSigner } from "@/types/subLease";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

export default function SubLeaseSignaturePage() {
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

  const signers = useMemo(() => entity?.signature?.signers ?? [], [entity?.signature?.signers]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<SubLeaseSigner["role"]>("Tenant");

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
          {/* Header like screenshot */}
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

          <Stepper active="signature" />

          <div className="p-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900">Signature Setup</div>
                  <div className="mt-1 text-xs text-slate-500">
                    Configure signers, enforce order, and send the sub-lease for execution.
                  </div>
                </div>

                <button
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={() => alert("Later: draft envelope via API")}
                >
                  Draft Envelope
                </button>
              </div>

              {/* Add signer row */}
              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Signer name"
                  className={inputClass}
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Signer email"
                  className={inputClass}
                />
                <select value={role} onChange={(e) => setRole(e.target.value as any)} className={inputClass}>
                  <option value="Tenant">Tenant</option>
                  <option value="Sub-tenant">Sub-tenant</option>
                  <option value="Landlord">Landlord</option>
                </select>

                <button
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                  disabled={!name.trim() || !email.trim()}
                  onClick={async () => {
                    const next = [...signers, { id: nanoid(), name: name.trim(), email: email.trim(), role }];

                    const updated: SubLeaseEntity = {
                      ...entity,
                      signature: { ...entity.signature, signers: next },
                      updatedAt: new Date().toISOString(),
                    };

                    setName("");
                    setEmail("");
                    setRole("Tenant");
                    await persist(updated, "Signer added");
                  }}
                >
                  Add signer
                </button>
              </div>

              {/* Signers list */}
              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Name</th>
                      <th className="px-3 py-2 text-left font-medium">Email</th>
                      <th className="px-3 py-2 text-left font-medium">Role</th>
                      <th className="px-3 py-2 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {signers.map((s) => (
                      <tr key={s.id} className="border-t border-slate-200">
                        <td className="px-3 py-2 font-medium text-slate-900">{s.name}</td>
                        <td className="px-3 py-2 text-slate-600">{s.email}</td>
                        <td className="px-3 py-2 text-slate-600">{s.role}</td>
                        <td className="px-3 py-2 text-right">
                          <button
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs hover:bg-slate-50"
                            onClick={async () => {
                              const next = signers.filter((x) => x.id !== s.id);
                              const updated: SubLeaseEntity = {
                                ...entity,
                                signature: { ...entity.signature, signers: next },
                                updatedAt: new Date().toISOString(),
                              };
                              await persist(updated, "Signer removed");
                            }}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                    {signers.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                          No signers added
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Reminders + actions row (like screenshot) */}
              <div className="mt-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 md:flex-row md:items-center md:justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={entity.signature.remindersEnabled}
                    onChange={async (e) => {
                      const updated: SubLeaseEntity = {
                        ...entity,
                        signature: { ...entity.signature, remindersEnabled: e.target.checked },
                        updatedAt: new Date().toISOString(),
                      };
                      await persist(updated, "Reminders toggled");
                    }}
                  />
                  Automatic reminders every {entity.signature.reminderEveryDays} days
                </label>

                <div className="flex items-center gap-2">
                  <button
                    className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60"
                    disabled={signers.length === 0}
                    onClick={async () => {
                      const updated: SubLeaseEntity = {
                        ...entity,
                        step: "signature",
                        status: "Sent for signature",
                        signature: { ...entity.signature, envelopeStatus: "Sent" },
                        updatedAt: new Date().toISOString(),
                      };
                      dispatch(setStep({ id: updated.id, step: "signature" }));
                      dispatch(setStatus({ id: updated.id, status: "Sent for signature" }));
                      await persist(updated, "Envelope sent for signature");
                    }}
                  >
                    Send for Signature
                  </button>

                  <button
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    onClick={async () => {
                      const updated: SubLeaseEntity = {
                        ...entity,
                        step: "executed",
                        status: "Executed",
                        signature: { ...entity.signature, envelopeStatus: "Completed" },
                        executed: {
                          ...entity.executed,
                          executedAt: new Date().toISOString(),
                          auditTrail: [
                            { at: new Date().toISOString(), message: "Marked as executed" },
                            ...entity.executed.auditTrail,
                          ],
                        },
                        updatedAt: new Date().toISOString(),
                      };

                      dispatch(setStep({ id: updated.id, step: "executed" }));
                      dispatch(setStatus({ id: updated.id, status: "Executed" }));
                      await persist(updated, "Marked executed");
                      router.push(subLeaseRoutes.executed(entity.id));
                    }}
                  >
                    Mark Executed
                  </button>
                </div>
              </div>

              {/* Footer row like screenshot */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <div>Envelope sent to recipients</div>

                <div className="flex items-center gap-2">
                  <button
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    onClick={() => router.push(subLeaseRoutes.draft(entity.id))}
                  >
                    Back
                  </button>

                  <button
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    onClick={() => router.push(subLeaseRoutes.executed(entity.id))}
                  >
                    View Executed Summary
                  </button>
                </div>
              </div>

              {isLoading && <div className="mt-3 text-sm text-slate-500">Saving...</div>}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
