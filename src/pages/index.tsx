import React from "react";
import Script from "next/script";
import { AuthLayout } from "@/components/layouts";
import IroncladFullPage from "./dashboard/pages/home/landingfinal";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-KRWDT1RJYR";

function Home() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>

      <AuthLayout>
        <IroncladFullPage />
      </AuthLayout>
    </>
  );
}

export default Home;