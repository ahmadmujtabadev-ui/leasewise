/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { createEvictionCheckoutSessionAsync, getEvictionByIdAsync, submitEvictionStep2Async } from "@/services/evicton/asyncthunk";
import { LegalNoticeServed, Step2FormValues } from "@/types/home";
import { buildPrefilledValues, defaultValues, getParam, getPayloadEvictionIdSafe, pickEvictionBase } from "@/constants/eviction";

import Step2NoticeToVacateForm from "./form/Step2NoticeToVocate";

// interface EvictionState {
//   loading: { submitStep2: boolean };
//   error: { submitStep2: string |A null };
//   currentEviction: unknown;
// }

export default function Step2NoticeToVacateContainer({
  onNext,
}: {
  onNext: () => void;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction } = useAppSelector((s) => s.eviction) as any;
  // console.log("currentEviction ", currentEviction)
  const evictionId = useMemo(() => {
    const fromStore = currentEviction?.eviction_id || getParam(router.query.eviction_id) || currentEviction?._id;
    return fromStore;
  }, [currentEviction, router.query.eviction_id]);

  // const didPrefillRef = useRef(false);
  const [initialValues, setInitialValues] = useState<Step2FormValues>(defaultValues);
  const [legalNoticeServed, setLegalNoticeServed] = useState<LegalNoticeServed>("");
  const [legalNoticeError, setLegalNoticeError] = useState<string | null>(null);

  useEffect(() => {
    if (!evictionId) return;
    dispatch(getEvictionByIdAsync(evictionId));
    // Re-fetch after returning from Stripe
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
        const id = getPayloadEvictionIdSafe(result.payload) || evictionId;
        if (id) {
          router.push(`/dashboard/pages/eviction/${id}?step=3`);
          return;
        }
        onNext();
      }
    },
    [dispatch, evictionId, router, onNext]
  );

  const onPayCourtFee = async () => {
    if (!evictionId) return;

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
    }
  };

  return (
    <Step2NoticeToVacateForm
      initialValues={initialValues}
      loading={loading.submitStep2}
      submitError={error.submitStep2}
      legalNoticeServed={legalNoticeServed}
      setLegalNoticeServed={setLegalNoticeServed}
      payLoading={loading.createCheckoutSession}
      onPayCourtFee={onPayCourtFee}
      legalNoticeError={legalNoticeError}
      onGoLegalNotice={onGoLegalNotice}
      onSubmit={onSubmit}
    />
  );
}
