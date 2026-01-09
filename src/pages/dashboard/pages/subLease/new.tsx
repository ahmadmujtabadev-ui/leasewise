/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { nanoid } from "@reduxjs/toolkit";

import Stepper from "@/components/subLease/Stepper";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getSubLeaseThunk, upsertSubLeaseThunk } from "@/services/subLease/asyncThunk";
import { patchSubLease, setStatus, setStep } from "@/redux/slices/subLeaseSlice";
import { subLeaseRoutes } from "@/routeHelper/subLeaseRoutes";
import type { SubLeaseEntity, SubLeaseDetailsForm } from "@/types/subLease";

import { DashboardLayout } from "@/components/layouts";
import { LoadingOverlay } from "@/components/loaders/overlayloader";
import LeaseContextPanel from "@/components/subLease/new_subLease/LeaseContextPanel";
import DetailsForm from "@/components/subLease/new_subLease/DetailsForm";
import { makeEmptyEntity, NEW_DRAFT_ID_KEY } from "@/components/subLease/new_subLease/utils";



export default function SubLeaseNewPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { entities, isLoading } = useAppSelector((s) => s.subLease);

  const [draftId, setDraftId] = useState<string>("");
  const [doc, setDoc] = useState<SubLeaseEntity | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const existing = window.localStorage.getItem(NEW_DRAFT_ID_KEY);
    const id = existing || nanoid();
    window.localStorage.setItem(NEW_DRAFT_ID_KEY, id);
    setDraftId(id);
  }, []);

  useEffect(() => {
    if (!draftId) return;

    (async () => {
      setBooting(true);
      try {
        const loaded = await dispatch(getSubLeaseThunk({ id: draftId }) as any).unwrap();
        setDoc(loaded);
      } catch {
        const created = makeEmptyEntity(draftId);
        const saved = await dispatch(upsertSubLeaseThunk({ entity: created }) as any).unwrap();
        setDoc(saved);
      } finally {
        setBooting(false);
      }
    })();
  }, [draftId, dispatch]);

  const storeEntity = draftId ? entities[draftId] : undefined;
  useEffect(() => {
    if (storeEntity) setDoc(storeEntity);
  }, [storeEntity]);

  const initialValues = useMemo(() => doc?.details, [doc]);

  return (
    <DashboardLayout>
      <LoadingOverlay visible={isLoading || booting} />

      {!doc || !initialValues ? (
        <div className="p-6">Preparing draft...</div>
      ) : (
        <div className="p-2 md:p-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h1 className="text-[18px] font-semibold text-slate-900">New Sub-lease</h1>
            <p className="mt-1 text-sm text-slate-500">
              Collect scope, economics, and consent requirements. AI can draft your first version from the master lease.
            </p>

            <Stepper active="details" />

            {/* responsive layout unchanged: stacks on mobile, 12-col on lg */}
            <div className="grid gap-4 lg:grid-cols-12">
              {/* LEFT */}
              <div className="lg:col-span-3">
                <LeaseContextPanel
                  initialValues={initialValues}
                  onFilesSelected={(files) => {
                    // files[0] is your uploaded file
                    console.log(files);
                  }}
                />
              </div>


              {/* RIGHT */}
              <div className="lg:col-span-9">
                <DetailsForm
                  doc={doc}
                  initialValues={initialValues as SubLeaseDetailsForm}
                  isBusy={isLoading || booting}
                  onCancel={() => router.push(subLeaseRoutes.list())}
                  onSubmit={async (values) => {
                    const updated: SubLeaseEntity = {
                      ...doc,
                      title: values.suiteUnit
                        ? `Sub-lease • ${values.suiteUnit} → ${values.subLeaseLegalEntity || "Sub-tenant"}`
                        : doc.title,
                      details: values,
                      status: "Draft",
                      step: "draft",
                      updatedAt: new Date().toISOString(),
                    };

                    dispatch(patchSubLease({ id: updated.id, patch: updated }));
                    dispatch(setStep({ id: updated.id, step: "draft" }));
                    dispatch(setStatus({ id: updated.id, status: "Draft" }));

                    await dispatch(upsertSubLeaseThunk({ entity: updated }) as any).unwrap();

                    if (typeof window !== "undefined") window.localStorage.removeItem(NEW_DRAFT_ID_KEY);
                    router.push(subLeaseRoutes.draft(updated.id));
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
