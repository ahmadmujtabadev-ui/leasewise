/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import {
  createEvictionCheckoutSessionAsync,
  getEvictionByIdAsync,
  submitEvictionStep2Async,
  verifyProofOfServiceAsync,
} from "@/services/evicton/asyncthunk";
import { LegalNoticeServed, Step2FormValues } from "@/types/home";
import {
  buildPrefilledValues,
  defaultValues,
  getParam,
  pickEvictionBase,
} from "@/constants/eviction";
import Toast from "@/components/Toast";
import Step2NoticeToVacateForm from "./form/Step2NoticeToVocate";
import { NoticeGeneratorStep2Draft } from "./noticeToVocate.tsx/NoticeGenerator";

export default function Step2NoticeToVacateContainer({
  onNext,
}: {
  onNext: () => void;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, currentEviction } = useAppSelector(
    (s) => s.eviction
  ) as any;
  console.log(onNext)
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

  const existingDeliveryProofs = useMemo(() => {
    const base = pickEvictionBase(currentEviction);
    if (!base) return undefined;

    return {
      email_proofs: (base as any).email_proofs ?? (base as any).email_delivery_proofs ?? {},
      email_delivery_proofs: (base as any).email_delivery_proofs ?? {},
      certified_mail_proofs: (base as any).certified_mail_proofs ?? {},
      in_person_delivery_proofs: (base as any).in_person_delivery_proofs ?? {},
      posting_on_door_proofs: (base as any).posting_on_door_proofs ?? {},
    };
  }, [currentEviction]);

  const verificationComment = useMemo(() => {
    return (
      currentEviction?.proof_of_service_verification?.comment ||
      currentEviction?.verification?.comment ||
      ""
    );
  }, [currentEviction]);

  const proofOfServiceValid = useMemo(() => {
    return Boolean(currentEviction?.proof_of_service_valid);
  }, [currentEviction]);

  const [initialValues, setInitialValues] =
    useState<Step2FormValues>(defaultValues);
  const [legalNoticeServed, setLegalNoticeServed] =
    useState<LegalNoticeServed>("");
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
    if ((base as any).have_already_legal_Notice && (base as any).eviction_notice_url) {
      setLegalNoticeServed("no");
    }
  }, [currentEviction]);

  const onGoLegalNotice = useCallback(
    async (values?: Step2FormValues) => {
      await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          __fromPay: true,
        } as any)
      );

      router.push("/dashboard/pages/legalNotice");
    },
    [router, dispatch, evictionId]
  );

  const onGenerateLegalNotice = useCallback(
    async (values: Step2FormValues, draft?: NoticeGeneratorStep2Draft) => {
      if (!evictionId) {
        Toast.fire("Eviction id not found.");
        return false;
      }

      const result = await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          ...draft,
          delivery_method: draft?.delivery_method || values.delivery_method,
          __fromPay: true,
          __stayOnStep2: true,
        } as any)
      );

      if (submitEvictionStep2Async.fulfilled.match(result)) {
        return true;
      }

      Toast.fire((result as any)?.payload || "Failed to save step 2 before generating notice.");
      return false;
    },
    [dispatch, evictionId]
  );

  const onVerifyProofOfService = useCallback(
    async (file: File, values: Step2FormValues) => {
      if (!evictionId) {
        Toast.fire("Eviction id not found.");
        return null;
      }
      const saveResult = await dispatch(
        submitEvictionStep2Async({
          eviction_id: evictionId,
          ...values,
          __fromPay: true,
          __stayOnStep2: true,
          proof_of_service: file,
        } as any)
      );

      if (!submitEvictionStep2Async.fulfilled.match(saveResult)) {
        throw new Error(
          (saveResult as any)?.payload || "Failed to save step 2 before verification."
        );
      }

      const result = await dispatch(
        verifyProofOfServiceAsync({
          eviction_id: evictionId,
          proof_of_service: file,
        }) as any
      );

      console.log("result 130",result)
      if (verifyProofOfServiceAsync.fulfilled.match(result)) {
        await dispatch(getEvictionByIdAsync(evictionId));
        return result.payload;
      }

      throw new Error(
        (result as any)?.payload || "Failed to verify proof of service."
      );
    },
    [dispatch, evictionId]
  );

  const onSubmit = useCallback(
    async (values: Step2FormValues) => {
      setLegalNoticeError(null);

      if (!evictionId) return;

      const result = await dispatch(
        submitEvictionStep2Async({ eviction_id: evictionId, ...values, __stayOnStep2: false, } as any)
      );

      if (submitEvictionStep2Async.fulfilled.match(result)) {
        router.push(`/dashboard/pages/eviction/${evictionId}?step=3`);
      }
    },
    [dispatch, evictionId, proofOfServiceValid]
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
      onGenerateLegalNotice={onGenerateLegalNotice}
      onSubmit={onSubmit}
      evictionId={evictionId ?? ""}
      currentEviction={currentEviction}
      existingDocuments={existingDocuments}
      existingDeliveryProofs={existingDeliveryProofs}
      onVerifyProofOfService={onVerifyProofOfService}
      verifyProofLoading={loading.verifyProofOfService}
      verifyProofError={error.verifyProofOfService}
      proofOfServiceComment={verificationComment}
      proofOfServiceValid={proofOfServiceValid}
    />
  );
}
