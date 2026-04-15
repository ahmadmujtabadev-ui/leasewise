/* eslint-disable react/no-unescaped-entities */
import React from "react";
import Head from "next/head";
import {
  LegalPageLayout,
  DocSection,
  P,
  Bold,
  UL,
} from "@/components/homePage/LegalPageLayout";

export default function TermsPage() {
  return (
    <>
      <Head>
        <title>Terms of Service | Fair Leases</title>
        <meta
          name="description"
          content="Read the Fair Leases Terms of Service, including our arbitration agreement and class-action waiver."
        />
      </Head>

      <LegalPageLayout
        title="Terms of Service"
        effectiveDate="April 15, 2026"
        lastUpdated="April 15, 2026"
      >
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-[14px] text-slate-700 mb-8">
          These Terms of Service ("Terms") are a binding agreement between you
          ("you" or "User") and <Bold>Fair Leases</Bold> governing your access
          to and use of <Bold>fairleases.com</Bold> and any related software,
          applications, content, and services (collectively, the "Services").{" "}
          <Bold>
            They include an arbitration agreement, a class-action waiver, and
            important limitations of liability. By creating an account, clicking
            "I agree," or using the Services, you accept these Terms. If you do
            not agree, do not use the Services.
          </Bold>
        </div>

        <DocSection number="1" title="Eligibility">
          <P>
            You must be at least 18 years old and capable of entering into a
            binding contract. If you are using the Services on behalf of a
            company or other entity, you represent that you have authority to
            bind that entity, and "you" refers to both you and that entity.
          </P>
        </DocSection>

        <DocSection number="2" title="The Services">
          <P>
            Fair Leases provides software tools — including AI-assisted
            drafting, review, and workflow features — for generating, editing,
            and managing residential lease agreements, amendments, subleases,
            notices, eviction workflow documents, and related paperwork. The
            Services are a self-help software product. We provide templates,
            automation, and informational content, not legal representation.
          </P>
          <P>
            We may modify, suspend, or discontinue any part of the Services at
            any time.
          </P>
        </DocSection>

        <DocSection
          number="3"
          title="Not a Law Firm; No Legal Advice; No Attorney-Client Relationship"
        >
          <P>
            <Bold>
              Fair Leases is not a law firm, is not a substitute for the advice
              of an attorney, and does not provide legal advice.
            </Bold>{" "}
            Use of the Services does not create an attorney-client relationship
            between you and Fair Leases, its employees, or any third party.
          </P>
          <P>
            The templates, output, and information provided through the Services
            are general in nature and may not be suitable for your specific
            situation. Laws vary by jurisdiction and change over time.{" "}
            <Bold>
              You are solely responsible for confirming that any document you
              generate or action you take complies with applicable law, and for
              consulting a licensed attorney in your jurisdiction before relying
              on any document for a material matter.
            </Bold>
          </P>
        </DocSection>

        <DocSection number="4" title="Accounts">
          <P>
            You agree to provide accurate and complete information when creating
            an account, keep your credentials confidential, and promptly notify
            us of any unauthorized access. You are responsible for all activity
            under your account. We may suspend or terminate accounts that
            violate these Terms or that we reasonably believe pose a risk to the
            Services or other users.
          </P>
        </DocSection>

        <DocSection number="5" title="Subscriptions, Fees, and Billing">
          <P>
            Some features require a paid subscription. By subscribing you
            authorize us (or our payment processor) to charge the fees and any
            applicable taxes on a recurring basis until cancelled. Unless
            otherwise stated, subscriptions automatically renew. Fees are
            non-refundable except where required by law or as expressly stated
            by us.
          </P>
          <P>
            You may cancel your subscription at any time through your account
            settings; cancellation takes effect at the end of the current
            billing period. We may change pricing with reasonable advance
            notice.
          </P>
        </DocSection>

        <DocSection number="6" title="Acceptable Use">
          <P>You agree not to:</P>
          <UL
            items={[
              "Use the Services for any unlawful, fraudulent, or deceptive purpose",
              "Upload content you do not have the right to upload, including content that infringes third-party rights or violates privacy laws",
              "Use the Services to harass, defame, or unlawfully threaten any person, including tenants, landlords, or third parties",
              "Generate documents for any property or party over which you have no legitimate interest",
              "Interfere with, reverse-engineer, scrape, or attempt to gain unauthorized access to the Services",
              "Use the Services to compete with Fair Leases or to train competing AI models",
              "Misrepresent the output of the Services as having been drafted or reviewed by a licensed attorney",
            ]}
          />
          <P>
            We may remove content or suspend accounts that violate this section.
          </P>
        </DocSection>

        <DocSection number="7" title="User Content and License">
          <P>
            You retain ownership of the documents, property details,
            communications, and other materials you submit to the Services
            ("User Content"). You grant Fair Leases a worldwide, non-exclusive,
            royalty-free license to host, copy, process, transmit, display, and
            otherwise use your User Content solely to operate, secure, and
            improve the Services. This license ends when you delete your User
            Content or terminate your account, except for aggregated,
            de-identified data and backups retained as described in our Privacy
            Policy.
          </P>
          <P>
            You are solely responsible for the accuracy, legality, and
            appropriateness of your User Content.
          </P>
        </DocSection>

        <DocSection number="8" title="AI-Generated Output">
          <P>
            The Services use artificial intelligence to help generate and
            analyze documents. AI output may be inaccurate, incomplete,
            outdated, or inappropriate for your situation. You are responsible
            for reviewing every document before signing, sending, filing, or
            otherwise relying on it, and for obtaining any professional review
            required for your circumstances.
          </P>
        </DocSection>

        <DocSection number="9" title="Intellectual Property">
          <P>
            The Services — including software, templates, workflows, user
            interface, documentation, and branding — are owned by Fair Leases
            or its licensors and are protected by U.S. and international
            intellectual property laws. We grant you a limited, non-exclusive,
            non-transferable, revocable license to use the Services for their
            intended purpose. You may not copy, distribute, sublicense, or
            create derivative works from the Services except as expressly
            permitted.
          </P>
          <P>
            The "Fair Leases" name and logo are trademarks of Fair Leases. You
            may not use them without written permission.
          </P>
        </DocSection>

        <DocSection number="10" title="Feedback">
          <P>
            If you send us suggestions, ideas, or other feedback, you grant us
            a perpetual, irrevocable, royalty-free license to use them without
            obligation to you.
          </P>
        </DocSection>

        <DocSection number="11" title="Third-Party Services">
          <P>
            The Services may integrate with or link to third-party products,
            websites, or services. We are not responsible for third-party
            content, policies, or practices. Your use of third-party services
            is governed by their own terms.
          </P>
        </DocSection>

        <DocSection number="12" title="Disclaimers">
          <P>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE SERVICES ARE PROVIDED
            "AS IS" AND "AS AVAILABLE," WITHOUT WARRANTIES OF ANY KIND, EXPRESS
            OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS
            FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, AND ACCURACY. FAIR
            LEASES DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED,
            ERROR-FREE, SECURE, OR THAT ANY DOCUMENT GENERATED WILL BE LEGALLY
            SUFFICIENT, ENFORCEABLE, OR SUITABLE FOR YOUR SITUATION.
          </P>
        </DocSection>

        <DocSection number="13" title="Limitation of Liability">
          <P>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, FAIR LEASES AND ITS
            OFFICERS, EMPLOYEES, AND AFFILIATES WILL NOT BE LIABLE FOR ANY
            INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR
            PUNITIVE DAMAGES, OR FOR LOST PROFITS, LOST REVENUES, LOST DATA,
            LOSS OF GOODWILL, OR BUSINESS INTERRUPTION, ARISING OUT OF OR
            RELATING TO THE SERVICES, EVEN IF ADVISED OF THE POSSIBILITY OF
            SUCH DAMAGES.
          </P>
          <P>
            OUR TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATING TO THE
            SERVICES WILL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID US
            IN THE TWELVE (12) MONTHS PRECEDING THE EVENT GIVING RISE TO THE
            CLAIM OR (B) ONE HUNDRED U.S. DOLLARS ($100).
          </P>
          <P>
            Some jurisdictions do not allow the exclusion or limitation of
            certain damages, so the above limitations may not apply to you.
          </P>
        </DocSection>

        <DocSection number="14" title="Indemnification">
          <P>
            You agree to defend, indemnify, and hold harmless Fair Leases and
            its officers, employees, and affiliates from any claims, damages,
            liabilities, costs, and expenses (including reasonable attorneys'
            fees) arising out of or related to (a) your User Content, (b) your
            use of the Services, (c) your violation of these Terms, or (d) your
            violation of any law or third-party right, including any dispute
            with a tenant, landlord, or other party.
          </P>
        </DocSection>

        <DocSection number="15" title="Termination">
          <P>
            You may terminate your account at any time. We may suspend or
            terminate your access, with or without notice, for any violation of
            these Terms or for any conduct we reasonably believe is harmful to
            the Services or other users. Upon termination, your right to use
            the Services ends, though Sections that by their nature should
            survive will survive (including Sections 3, 7, 9, 10, 12–17).
          </P>
        </DocSection>

        <DocSection
          number="16"
          title="Governing Law; Arbitration; Class-Action Waiver"
        >
          <P>
            These Terms are governed by the laws of the{" "}
            <Bold>State of Texas</Bold>, without regard to conflict-of-law
            rules. Subject to the arbitration provision below, any dispute will
            be brought exclusively in the state or federal courts located in{" "}
            <Bold>Harris County, Texas</Bold>, and you consent to personal
            jurisdiction there.
          </P>
          <P>
            <Bold>Binding arbitration.</Bold> Any dispute, claim, or controversy
            arising out of or relating to these Terms or the Services will be
            resolved by binding individual arbitration administered by the
            American Arbitration Association under its Consumer Arbitration
            Rules, held in Houston, Texas (or by videoconference, at your
            election). Judgment on the award may be entered in any court of
            competent jurisdiction.
          </P>
          <P>
            <Bold>Class-action waiver.</Bold> You and Fair Leases agree that
            each may bring claims against the other only in an individual
            capacity and not as a plaintiff or class member in any purported
            class, collective, or representative action. The arbitrator may not
            consolidate claims or preside over any class proceeding.
          </P>
          <P>
            <Bold>Opt-out.</Bold> You may opt out of this arbitration agreement
            by sending written notice to{" "}
            <a
              href="mailto:support@fairleases.com"
              className="text-[#2d8eef] hover:underline"
            >
              support@fairleases.com
            </a>{" "}
            within 30 days of first accepting these Terms.
          </P>
          <P>
            Nothing in this section prevents either party from seeking
            injunctive or equitable relief in court for intellectual-property
            infringement or for small-claims matters that qualify.
          </P>
        </DocSection>

        <DocSection number="17" title="General">
          <UL
            items={[
              <><Bold>Entire agreement.</Bold> These Terms, together with our Privacy Policy and any other referenced policies, constitute the entire agreement between you and Fair Leases.</>,
              <><Bold>Severability.</Bold> If any provision is held unenforceable, the remaining provisions will remain in effect.</>,
              <><Bold>No waiver.</Bold> Our failure to enforce any provision is not a waiver of our right to do so later.</>,
              <><Bold>Assignment.</Bold> You may not assign these Terms without our prior written consent; we may assign them freely.</>,
              <><Bold>Changes.</Bold> We may update these Terms from time to time. If changes are material, we will notify you by email or through the Services. Continued use after changes take effect constitutes acceptance.</>,
              <><Bold>Notices.</Bold> Legal notices should be sent to <a href="mailto:support@fairleases.com" className="text-[#2d8eef] hover:underline">support@fairleases.com</a>.</>,
            ]}
          />
        </DocSection>

        <DocSection title="Contact">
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
