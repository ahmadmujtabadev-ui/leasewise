import React from "react";
import { FeedbackAdminPage } from "@/components/dashboard/feedback/FeedbackAdminPage";

const FeedbacksPage: React.FC = () => {
  return <FeedbackAdminPage sourceFilter="all" heading="Feedbacks" showTabs={true} />;
};

export default FeedbacksPage;
