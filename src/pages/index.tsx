import React from "react";
import { AuthLayout } from "@/components/layouts";
import IroncladFullPage from "./dashboard/pages/home/landingfinal";

function Home() {
  return (
    <div>
      <AuthLayout>
        <IroncladFullPage />
      </AuthLayout>
    </div>
  );
}

export default Home;
