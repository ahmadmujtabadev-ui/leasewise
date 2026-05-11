/* eslint-disable react/no-unescaped-entities */
import React from "react";
import Head from "next/head";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Header } from "@/components/homePage/eviction/Header";
import Footer from "@/components/homePage/FooterSection";
import {
  DocSection,
  P,
  Bold,
  UL,
} from "@/components/homePage/LegalPageLayout";

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>About | Fair Leases</title>
        <meta
          name="description"
          content="Learn about Fair Leases — our mission, what we do, who we serve, and how we're making residential lease workflows faster and more accessible."
        />
      </Head>

      <div className="min-h-screen bg-white">
        <Header />

        {/* Page hero — mirrors LegalPageLayout but omits the date row */}
        <div className="bg-gradient-to-b from-[#F6FAFF] to-white border-b border-slate-100">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#2d8eef] transition-colors mb-6"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to home
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              About Fair Leases
            </h1>
          </div>
        </div>

        {/* Content */}
        <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
          <div className="text-slate-700 leading-relaxed">

            {/* Intro callout */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-[14px] text-slate-700 mb-8">
              <Bold>Fair Leases</Bold> exists to make residential landlord-tenant
              workflows faster, clearer, and more accessible for everyone
              involved. We believe small landlords, property managers, and
              tenants deserve the same quality of document preparation and
              procedural guidance that large property management firms have
              always taken for granted — without the overhead, the legal bills,
              or the guesswork.
            </div>

            <DocSection title="Our Mission">
              <P>
                Fair Leases exists to make residential landlord-tenant workflows
                faster, clearer, and more accessible for everyone involved. We
                believe small landlords, property managers, and tenants deserve
                the same quality of document preparation and procedural guidance
                that large property management firms have always taken for
                granted — without the overhead, the legal bills, or the
                guesswork.
              </P>
            </DocSection>

            <DocSection title="What We Do">
              <P>
                Fair Leases is an AI-powered platform that helps users generate,
                review, and manage residential lease paperwork and related
                processes, including:
              </P>
              <UL
                items={[
                  <><Bold>Lease agreements</Bold> — state-specific residential leases, renewals, and addendums</>,
                  <><Bold>Amendments</Bold> — mid-term changes, rent adjustments, co-signer additions, pet policies</>,
                  <><Bold>Subleases and assignments</Bold> — tenant-to-tenant documentation and landlord consent workflows</>,
                  <><Bold>Eviction workflows</Bold> — notices to vacate, demand letters, and supporting documentation aligned with local procedural requirements</>,
                  <><Bold>Tenant communications</Bold> — templated, tone-appropriate letters and notices</>,
                ]}
              />
              <P>
                Our software combines large language models with structured
                legal templates that have been reviewed for common residential
                scenarios. The result is a tool that behaves like a well-trained
                assistant: it drafts, it flags issues, and it keeps your
                paperwork organized — but it never replaces the judgment of a
                licensed attorney.
              </P>
            </DocSection>

            <DocSection title="Who We Serve">
              <UL
                items={[
                  <><Bold>Independent landlords</Bold> managing a handful of units who don't have legal staff on retainer</>,
                  <><Bold>Small and mid-size property managers</Bold> who need consistency across a growing portfolio</>,
                  <><Bold>Tenants and sub-lessors</Bold> who want to understand what they're signing or send a clear, professional communication</>,
                  <><Bold>Real estate professionals</Bold> who handle lease paperwork as part of a broader practice</>,
                ]}
              />
            </DocSection>

            <DocSection title="How We're Different">
              <P>
                Most lease tools are either rigid form-fillers or generic legal
                marketplaces that charge by the document. Fair Leases is built
                workflow-first: the platform understands that a lease doesn't
                live in isolation — it connects to move-ins, renewals, disputes,
                amendments, and (when it has to) evictions. Every document you
                generate stays in context, so your next step is never a blank
                page.
              </P>
              <P>
                We're also transparent about what AI can and can't do. Fair
                Leases is a software tool, not a law firm. We surface the
                jurisdictional considerations, flag the judgment calls, and
                encourage users to consult licensed counsel whenever stakes are
                high or facts get unusual.
              </P>
            </DocSection>

            <DocSection title="Our Commitments">
              <UL
                items={[
                  <><Bold>Accuracy with humility.</Bold> We invest heavily in template quality and jurisdictional accuracy, and we're direct about the limits of automated drafting.</>,
                  <><Bold>Privacy by default.</Bold> Your documents and tenant data belong to you. We don't sell user information, and we apply reasonable safeguards to everything stored on the platform.</>,
                  <><Bold>Practical pricing.</Bold> The platform is priced to be accessible to the small landlords and renters who need it most.</>,
                  <><Bold>Continuous improvement.</Bold> Residential law changes. Our templates, workflows, and AI prompts are updated regularly so the platform keeps pace.</>,
                ]}
              />
            </DocSection>

            <DocSection title="Company">
              <P>
                Fair Leases is headquartered in <Bold>Texas</Bold> and serves
                customers across the United States. For support, reach us at{" "}
                <a
                  href="mailto:support@fairleases.com"
                  className="text-[#2d8eef] hover:underline"
                >
                  support@fairleases.com
                </a>{" "}
                or{" "}
                <a
                  href="tel:8327229470"
                  className="text-[#2d8eef] hover:underline"
                >
                  (832) 722-9470
                </a>
                .
              </P>
            </DocSection>

            <DocSection title="Get Started">
              <P>
                Whether you're drafting your first lease or managing your
                hundredth eviction, Fair Leases is designed to meet you where
                you are.{" "}
                <Link href="/pricing" className="text-[#2d8eef] hover:underline">
                  Visit our Pricing page
                </Link>{" "}
                to find the plan that fits, or{" "}
                <Link
                  href="/how-it-works"
                  className="text-[#2d8eef] hover:underline"
                >
                  see How It Works
                </Link>{" "}
                for a walkthrough of the platform.
              </P>
            </DocSection>

          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}