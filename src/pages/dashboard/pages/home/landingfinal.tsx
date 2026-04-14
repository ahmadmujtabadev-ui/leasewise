import React from "react";
import Script from "next/script";
import { Header } from "@/components/homePage/Header";
import { HeroSection } from "@/components/homePage/HeroSection";
import { MetricsSection } from "@/components/homePage/MetricsSection";
import { WorkflowSection } from "@/components/homePage/WorkflowSection";
import Footer from "@/components/homePage/FooterSection";
import { COLORS } from "@/constants/homepage";
import { WorkflowVideoSection } from "@/components/homePage/WorkflowVideoSection";
import { PricingSection } from "@/components/homePage/PricingSection";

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
        <MetricsSection />
        <WorkflowSection />
        <PricingSection />
        <Footer />
      </div>
    </>
  );
}