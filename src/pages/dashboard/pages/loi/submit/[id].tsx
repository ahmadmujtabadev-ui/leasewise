import type { NextPage } from "next";
import { useRouter } from "next/router";
import { LoiReviewLastSubmitStep } from "../../../../../components/dashboard/loi/steps/ReviewSubmitStep";

const SubmitLoiPage: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;

  if (!router.isReady) return null;

  return <LoiReviewLastSubmitStep  loiId={id as string} />;
};

export default SubmitLoiPage;