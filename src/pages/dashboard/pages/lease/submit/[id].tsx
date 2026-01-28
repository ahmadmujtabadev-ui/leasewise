import { LeaseReviewLastSubmitStep } from "@/components/dashboard/lease/steps/reviewlease";
import type { NextPage } from "next";
import { useRouter } from "next/router";

const SubmitLeasePage: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;

  if (!router.isReady) return null;

  return <LeaseReviewLastSubmitStep leaseId={id as string} />;
};

export default SubmitLeasePage;