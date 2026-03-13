/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  createEvictionCheckoutSessionAsync,
  getEvictionByIdAsync,
  submitEvictionStep2Async,
} from "@/services/evicton/asyncthunk";
import { LegalNoticeServed, Step2FormValues } from "@/types/home";
import {
  buildPrefilledValues,
  defaultValues,
  getParam,
  pickEvictionBase,
} from "@/constants/eviction";

import Step2NoticeToVacateForm from "./form/Step2NoticeToVocate";

export default function Step2NoticeToVacateContainer({ onNext }: { onNext: () => void }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction } = useAppSelector((s) => s.eviction) as any;

  const evictionId = useMemo(() => {
    return (
      currentEviction?.eviction_id ||
      getParam(router.query.eviction_id) ||
      currentEviction?._id
    );
  }, [currentEviction, router.query.eviction_id]);

  const existingDocuments = useMemo(
    () => currentEviction?.additional_supporting_for_dossier ?? null,
    [currentEviction]
  );

  // ── existing delivery proof URLs — passed as display-only prop to the form ──
  // These are { filename: url } records from the API.
  // They are NOT stored in Formik — they're shown as read-only "✓ Uploaded" rows.
  const existingDeliveryProofs = useMemo(() => {
    const base = pickEvictionBase(currentEviction);
    if (!base) return undefined;
    return {
      certified_mail_proofs: (base as any).certified_mail_proofs ?? {},
      in_person_delivery_proofs: (base as any).in_person_delivery_proofs ?? {},
      posting_on_door_proofs: (base as any).posting_on_door_proofs ?? {},
    };
  }, [currentEviction]);

  const [initialValues, setInitialValues] = useState<Step2FormValues>(defaultValues);
  const [legalNoticeServed, setLegalNoticeServed] = useState<LegalNoticeServed>("");
  const [legalNoticeError, setLegalNoticeError] = useState<string | null>(null);

  useEffect(() => {
    if (!evictionId) return;
    dispatch(getEvictionByIdAsync(evictionId));
  }, [evictionId, dispatch, router.query.paid]);

  useEffect(() => {
    if (!currentEviction) return;
    const base = pickEvictionBase(currentEviction);
    if (!base) return;
    setInitialValues(buildPrefilledValues(base));
  }, [currentEviction]);

  const onGoLegalNotice = useCallback(
    async (values?: Step2FormValues) => {
  
      const payload = values 
      
      await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...payload,
          __fromPay: true,
        } as any)
      );

      router.push("/dashboard/pages/legalNotice");
    },
    [router, dispatch, evictionId, initialValues]
  );

  const onSubmit = useCallback(
    async (values: Step2FormValues) => {
      setLegalNoticeError(null);
      if (!evictionId) return;

      const result = await dispatch(
        submitEvictionStep2Async({ eviction_id: evictionId, ...values } as any)
      );

      if (submitEvictionStep2Async.fulfilled.match(result)) {
        onNext();
      }
    },
    [dispatch, evictionId, onNext]
  );

  const onPayCourtFee = useCallback(
    async (values: Step2FormValues) => {
      if (!evictionId) return;

      const saveResult = await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          __fromPay: true,
        } as any)
      );

      if (!submitEvictionStep2Async.fulfilled.match(saveResult)) {
        throw new Error((saveResult as any)?.payload || "Failed to save step 2 before payment.");
      }

      const successUrl = `${window.location.origin}/dashboard/pages/eviction/${evictionId}?step=2&paid=1`;
      const cancelUrl = `${window.location.origin}/dashboard/pages/eviction/${evictionId}?step=2&paid=0`;

      const res = await dispatch(
        createEvictionCheckoutSessionAsync({
          eviction_id: evictionId,
          success_url: successUrl,
          cancel_url: cancelUrl,
        }) as any
      );

      if (createEvictionCheckoutSessionAsync.fulfilled.match(res)) {
        window.location.href = res.payload.url;
        return;
      }

      throw new Error((res as any)?.payload || "Failed to start payment.");
    },
    [dispatch, evictionId]
  );

  return (
    <Step2NoticeToVacateForm
      initialValues={initialValues}
      loading={loading.submitStep2}
      submitError={error.submitStep2}
      legalNoticeServed={legalNoticeServed}
      setLegalNoticeServed={setLegalNoticeServed}
      payLoading={loading.createCheckoutSession || loading.submitStep2}
      onPayCourtFee={onPayCourtFee}
      legalNoticeError={legalNoticeError}
      onGoLegalNotice={onGoLegalNotice}
      onSubmit={onSubmit}
      evictionId={evictionId ?? ""}
      existingDocuments={existingDocuments}
      existingDeliveryProofs={existingDeliveryProofs}
    />
  );
}