import React from "react";
import { Header } from "@/components/homePage/Header";
import { HeroSection } from "@/components/homePage/HeroSection";
// import { WorkflowVideoSection } from "@/components/homePage/WorkflowVideoSection";
import { MetricsSection } from "@/components/homePage/MetricsSection";
import { WorkflowSection } from "@/components/homePage/WorkflowSection";
import Footer from "@/components/homePage/FooterSection";
import { COLORS } from "@/constants/homepage";
import { WorkflowVideoSection } from "@/components/homePage/WorkflowVideoSection";
import { PricingSection } from "@/components/homePage/PricingSection";

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.bg, color: COLORS.ink }}>
      <Header />

      <HeroSection />

      {/* ✅ Replaces ContractAnimationSection */}
      <WorkflowVideoSection />

      <MetricsSection />

      {/* Features */}
      <WorkflowSection />

      {/* Pricing */}
      <PricingSection />

      {/* ✅ Rebranded CTA (no image) */}
      {/* <GetStartedSection /> */}

      <Footer />
    </div>
  );
}


























//old code 

// import React from "react";
// import { Header } from "@/components/homePage/Header";
// import { MetricsSection } from "@/components/homePage/MetricsSection";
// import { WorkflowSection } from "@/components/homePage/WorkflowSection";
// import { AnalystSection } from "@/components/homePage/AnalystSection";
// import { COLORS } from "@/constants/homepage";
// // import { TestimonialsSection } from "@/components/homePage/TestimonalSection";
// import DemoCTASection from "@/components/homePage/DemoCTASection";
// // import IntegrationsSection from "@/components/homePage/IntegrationSections";
// import Footer from "@/components/homePage/FooterSection";
// // import ResourcesSection from "@/components/homePage/ResourcesSection";
// import { HeroSection } from "@/components/homePage/HeroSection";
// import ContractAnimationSection from "./animations/contractAnimationSection";

// export default function IroncladFullPage() {
//   return (
//     <div className="min-h-screen" style={{ backgroundColor: COLORS.bg, color: COLORS.ink }}>
//       <Header />
      
//       <HeroSection />
//       <ContractAnimationSection />
//       <MetricsSection />
//       <WorkflowSection />
//       <AnalystSection />

//       {/* <TestimonialsSection /> */}
//       {/* <IntegrationsSection /> */}
//       {/* <ResourcesSection /> */}
//       <DemoCTASection />
//       <Footer />
//     </div>
//   );
// }
