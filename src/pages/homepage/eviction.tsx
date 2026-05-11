import React from "react";
import Script from "next/script";

import Footer from "@/components/homePage/FooterSection";
import { COLORS } from "@/constants/homepage";
import { Header } from "@/components/homePage/eviction/Header";
import { HeroSection } from "@/components/homePage/eviction/HeroSection";
import { WorkflowVideoSection } from "@/components/homePage/eviction/WorkflowVideoSection";
// import { MetricsSection } from "@/components/homePage/MetricsSection";
import { WorkflowSection } from "@/components/homePage/eviction/WorkflowSection";
import { PricingSection } from "@/components/homePage/eviction/PricingSection";
import { FeedbackSection } from "@/components/homePage/eviction/FeedbackSection";


export default function HomePage() {
  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-KRWDT1RJYR"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', 'G-KRWDT1RJYR');
        `}
      </Script>

      <div
        className="min-h-screen"
        style={{ backgroundColor: COLORS.bg, color: COLORS.ink }}
      >
        <Header />
        {/* Eviction-led hero replaces lease-review hero for ad traffic */}
        <HeroSection />
        <WorkflowVideoSection />
        {/* <MetricsSection /> */}
        <WorkflowSection />
        <PricingSection />
        <FeedbackSection />
        <Footer />
      </div>
    </>
  );
}
