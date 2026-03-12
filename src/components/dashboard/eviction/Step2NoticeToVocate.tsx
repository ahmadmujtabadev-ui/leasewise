/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { createEvictionCheckoutSessionAsync, getEvictionByIdAsync, submitEvictionStep2Async } from "@/services/evicton/asyncthunk";
import { LegalNoticeServed, Step2FormValues } from "@/types/home";
import { buildPrefilledValues, defaultValues, getParam, getPayloadEvictionIdSafe, pickEvictionBase } from "@/constants/eviction";

import Step2NoticeToVacateForm from "./form/Step2NoticeToVocate";

export default function Step2NoticeToVacateContainer({
  onNext,
}: {
  onNext: () => void;
}) {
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

  // Pull saved supporting documents straight from the store
  const existingDocuments = useMemo(
    () => currentEviction?.additional_supporting_for_dossier ?? null,
    [currentEviction]
  );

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

  const onGoLegalNotice = useCallback(() => {
    router.push("/dashboard/pages/legalNotice");
  }, [router]);

  const onSubmit = useCallback(
    async (values: Step2FormValues) => {
      setLegalNoticeError(null);
      if (!evictionId) return;

      const result = await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          delivery_method: values.delivery_method,
          proof_of_service: values.proof_of_service,
        } as any)
      );

      if (submitEvictionStep2Async.fulfilled.match(result)) {
        onNext();
      }
    },
    [dispatch, evictionId, router, onNext]
  );

  const onPayCourtFee = useCallback(
    async (values: Step2FormValues) => {
      if (!evictionId) return;

      const saveResult = await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          delivery_method: values.delivery_method,
          proof_of_service: values.proof_of_service,
          __fromPay: true,
        } as any)
      );

      if (!submitEvictionStep2Async.fulfilled.match(saveResult)) {
        throw new Error(
          (saveResult as any)?.payload || "Failed to save step 2 before payment."
        );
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
    />
  );
}