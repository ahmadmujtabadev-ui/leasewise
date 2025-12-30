import React from "react";
import { AnnouncementBar } from "@/components/homePage/AnnouncementBar";
import { Header } from "@/components/homePage/Header";
import { MetricsSection } from "@/components/homePage/MetricsSection";
import { WorkflowSection } from "@/components/homePage/WorkflowSection";
import { AnalystSection } from "@/components/homePage/AnalystSection";

import { COLORS } from "@/constants/homepage";
import { TestimonialsSection } from "@/components/homePage/TestimonalSection";
import DemoCTASection from "@/components/homePage/DemoCTASection";
import IntegrationsSection from "@/components/homePage/IntegrationSections";
import Footer from "@/components/homePage/FooterSection";
import ResourcesSection from "@/components/homePage/ResourcesSection";
import { HeroSection } from "@/components/homePage/HeroSection";
import ContractAnimationSection from "./landingPage";

export default function IroncladFullPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: COLORS.bg, color: COLORS.ink }}>
      <AnnouncementBar />
      <Header />
      
      <HeroSection />
      <ContractAnimationSection /> {/* right below hero */}
      <MetricsSection />
      <WorkflowSection />
      <AnalystSection />

      <TestimonialsSection />
      <IntegrationsSection />
      <ResourcesSection />
      <DemoCTASection />
      <Footer />
    </div>
  );
}
