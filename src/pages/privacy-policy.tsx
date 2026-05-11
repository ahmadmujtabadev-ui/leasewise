/* eslint-disable react/no-unescaped-entities */
import React from "react";
import Head from "next/head";
import {
  LegalPageLayout,
  DocSection,
  DocSubSection,
  P,
  Bold,
  UL,
} from "@/components/homePage/LegalPageLayout";

export default function PrivacyPolicyPage() {
  return (
    <>
      <Head>
        <title>Privacy Policy | Fair Leases</title>
        <meta
          name="description"
          content="Learn how Fair Leases collects, uses, and protects your information."
        />
      </Head>

      <LegalPageLayout
        title="Privacy Policy"
        effectiveDate="April 15, 2026"
        lastUpdated="April 15, 2026"
      >
        <P>
          Fair Leases ("Fair Leases," "we," "us," or "our") respects your
          privacy. This Privacy Policy describes how we collect, use, disclose,
          and protect information when you visit <Bold>fairleases.com</Bold>{" "}
          (the "Site") or use our software services (collectively, the
          "Services"). By using the Services, you agree to the practices
          described in this Policy. If you do not agree, please do not use the
          Services.
        </P>

        <div className="mt-8" />

        <DocSection number="1" title="Information We Collect">
          <P>
            We collect information in three ways: information you provide to us,
            information collected automatically, and information received from
            third parties.
          </P>

          <DocSubSection title="1.1 Information You Provide">
            <UL
              items={[
                <><Bold>Account information</Bold> — name, email address, phone number, billing address, and login credentials</>,
                <><Bold>Payment information</Bold> — processed through our third-party payment processors; we do not store full credit card numbers on our servers</>,
                <><Bold>Document content</Bold> — lease agreements, tenant and landlord names, property addresses, rental amounts, dates, communications, and other information you upload, generate, or enter into the platform</>,
                <><Bold>Support communications</Bold> — messages, attachments, and any information you share when contacting support</>,
              ]}
            />
          </DocSubSection>

          <DocSubSection title="1.2 Information Collected Automatically">
            <UL
              items={[
                "Device and browser type, operating system, and IP address",
                "Usage data, including pages viewed, features used, and time spent",
                "Cookies, local storage, and similar technologies (see Section 7)",
              ]}
            />
          </DocSubSection>

          <DocSubSection title="1.3 Information From Third Parties">
            <UL
              items={[
                "Authentication providers (e.g., Google or Microsoft sign-in)",
                "Payment processors",
                "Analytics, fraud-prevention, and customer-support vendors",
              ]}
            />
          </DocSubSection>
        </DocSection>

        <DocSection number="2" title="How We Use Information">
          <P>We use information to:</P>
          <UL
            items={[
              "Provide, maintain, and improve the Services",
              "Generate and store documents, workflows, and user-specific templates",
              "Train and fine-tune internal models on aggregated and de-identified data (we do not sell your documents and do not use identifiable document content to train third-party foundation models)",
              "Process payments and manage subscriptions",
              "Communicate with you about updates, security notices, billing, and support",
              "Send marketing communications, which you can opt out of at any time",
              "Detect, investigate, and prevent fraud, abuse, and security incidents",
              "Comply with legal obligations",
            ]}
          />
        </DocSection>

        <DocSection number="3" title="How We Share Information">
          <P>
            We do not sell your personal information. We share information only
            as described below:
          </P>
          <UL
            items={[
              <><Bold>Service providers</Bold> — hosting, analytics, payment processing, email delivery, customer support, and AI infrastructure providers who are contractually obligated to protect your data</>,
              <><Bold>Professional advisers</Bold> — our legal, accounting, and compliance advisers when reasonably necessary</>,
              <><Bold>Business transfers</Bold> — in connection with a merger, acquisition, or sale of assets, subject to confidentiality protections</>,
              <><Bold>Legal requirements</Bold> — when required by law, subpoena, or to protect the rights, safety, or property of Fair Leases, our users, or others</>,
              <><Bold>With your consent</Bold> — any other sharing you authorize</>,
            ]}
          />
        </DocSection>

        <DocSection number="4" title="AI Processing">
          <P>
            Fair Leases uses artificial intelligence models to help generate and
            review documents. When you submit content to the platform, portions
            of that content may be processed by AI systems (including
            third-party model providers operating under contractual
            data-protection terms) solely to produce the output you requested.
            We do not permit third-party model providers to use your
            identifiable content to train their public models.
          </P>
        </DocSection>

        <DocSection number="5" title="Data Retention">
          <P>
            We retain information for as long as your account is active and as
            needed to provide the Services, comply with legal obligations,
            resolve disputes, and enforce agreements. You may request deletion
            of your account and associated data at any time by emailing{" "}
            <a
              href="mailto:support@fairleases.com"
              className="text-[#2d8eef] hover:underline"
            >
              support@fairleases.com
            </a>
            . Some records may be retained in backups or as required by law.
          </P>
        </DocSection>

        <DocSection number="6" title="Your Rights and Choices">
          <P>
            Depending on your jurisdiction, you may have the right to:
          </P>
          <UL
            items={[
              "Access the personal information we hold about you",
              "Correct inaccurate or incomplete information",
              "Request deletion of your personal information",
              "Object to or restrict certain processing",
              "Receive a portable copy of your information",
              "Withdraw consent where processing is based on consent",
              "Opt out of marketing communications",
            ]}
          />
          <P>
            To exercise these rights, email{" "}
            <a
              href="mailto:support@fairleases.com"
              className="text-[#2d8eef] hover:underline"
            >
              support@fairleases.com
            </a>
            . We will respond within the timeframe required by applicable law.
          </P>
          <P>
            <Bold>California residents:</Bold> You have additional rights under
            the California Consumer Privacy Act (CCPA/CPRA), including the
            right to know, delete, correct, and opt out of "sale" or "sharing"
            of personal information. Fair Leases does not sell personal
            information.
          </P>
        </DocSection>

        <DocSection number="7" title="Cookies and Tracking">
          <P>
            We use cookies and similar technologies to authenticate users,
            remember preferences, measure performance, and improve the
            Services. You can control cookies through your browser settings;
            disabling cookies may affect functionality.
          </P>
        </DocSection>

        <DocSection number="8" title="Security">
          <P>
            We maintain reasonable administrative, technical, and physical
            safeguards — including encryption in transit, access controls, and
            regular security review — designed to protect your information. No
            system is completely secure. You are responsible for keeping your
            account credentials confidential.
          </P>
        </DocSection>

        <DocSection number="9" title="Children's Privacy">
          <P>
            The Services are not directed to children under 13 (or under 16 in
            jurisdictions where that higher age applies), and we do not
            knowingly collect personal information from them. If you believe a
            child has provided us with personal information, contact us and we
            will delete it.
          </P>
        </DocSection>

        <DocSection number="10" title="International Users">
          <P>
            Fair Leases is operated from the United States. If you access the
            Services from outside the U.S., you consent to transferring your
            information to the U.S., which may have different data-protection
            laws than your country.
          </P>
        </DocSection>

        <DocSection number="11" title="Third-Party Links">
          <P>
            The Services may link to third-party websites or services. We are
            not responsible for their privacy practices. Please review their
            policies before providing information.
          </P>
        </DocSection>

        <DocSection number="12" title="Changes to This Policy">
          <P>
            We may update this Policy from time to time. We will post the
            revised version with a new "Last Updated" date and, when changes
            are material, provide additional notice (such as email or an
            in-product banner). Continued use of the Services after changes
            take effect constitutes acceptance.
          </P>
        </DocSection>

        <DocSection number="13" title="Contact Us">
          <P>
            Questions or requests regarding this Privacy Policy:
          </P>
          <P>
            <Bold>Fair Leases</Bold>
            <br />
            Email:{" "}
            <a
              href="mailto:support@fairleases.com"
              className="text-[#2d8eef] hover:underline"
            >
              support@fairleases.com
            </a>
            <br />
            Phone:{" "}
            <a href="tel:8327229470" className="text-[#2d8eef] hover:underline">
              (832) 722-9470
            </a>
          </P>
        </DocSection>
      </LegalPageLayout>
    </>
  );
}
