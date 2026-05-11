/* eslint-disable react/no-unescaped-entities */
import React from "react";
import Head from "next/head";
import {
  LegalPageLayout,
  DocSection,
  P,
  Bold,
  UL,
  InfoBox,
} from "@/components/homePage/LegalPageLayout";

export default function DisclaimerPage() {
  return (
    <>
      <Head>
        <title>Disclaimer | Fair Leases</title>
        <meta
          name="description"
          content="Fair Leases is a software tool, not a law firm. Read our full disclaimer before using the platform."
        />
      </Head>

      <LegalPageLayout
        title="Disclaimer"
        effectiveDate="April 15, 2026"
        lastUpdated="April 15, 2026"
      >
        <DocSection number="1" title="Fair Leases Is Not a Law Firm">
          <P>
            Fair Leases is a software company.{" "}
            <Bold>
              We are not a law firm, we do not practice law, and we do not
              provide legal advice, legal opinions, or legal representation.
            </Bold>{" "}
            The Services are a self-help tool. No employee, contractor,
            representative, or agent of Fair Leases is acting as your attorney.
          </P>
        </DocSection>

        <DocSection number="2" title="No Attorney-Client Relationship">
          <P>
            Your use of the Services — including creating an account, generating
            documents, uploading content, chatting with AI features, or
            contacting support —{" "}
            <Bold>
              does not create an attorney-client relationship
            </Bold>{" "}
            between you and Fair Leases or any person affiliated with Fair
            Leases. Communications through the Services are not protected by
            attorney-client privilege.
          </P>
        </DocSection>

        <DocSection number="3" title="No Legal Advice">
          <P>
            Templates, AI-generated output, articles, help content, workflow
            guidance, and any other information provided through the Services
            are{" "}
            <Bold>for general informational purposes only</Bold> and are not a
            substitute for the advice of a licensed attorney familiar with your
            specific situation, jurisdiction, and facts.
          </P>
          <P>
            Residential landlord-tenant law — including lease requirements,
            notice periods, eviction procedures, security-deposit rules,
            habitability standards, and fair-housing obligations — varies
            significantly by state, county, and city. It also changes over time.{" "}
            <Bold>
              Before signing, delivering, filing, or otherwise relying on any
              document generated through Fair Leases, you should consult a
              licensed attorney in the applicable jurisdiction.
            </Bold>
          </P>
        </DocSection>

        <DocSection number="4" title="AI-Generated Content">
          <P>
            The Services use artificial intelligence to help draft and review
            documents. AI output may be inaccurate, incomplete, outdated, or
            inappropriate for your situation, and may contain errors that are
            not obvious.{" "}
            <Bold>
              You are solely responsible for reviewing, verifying, and editing
              every document before using it.
            </Bold>{" "}
            Fair Leases does not guarantee the accuracy, enforceability, or
            legal sufficiency of any document produced by the Services.
          </P>
        </DocSection>

        <DocSection number="5" title="No Guarantee of Outcome">
          <P>
            Fair Leases does not guarantee any particular legal, financial, or
            procedural outcome — including but not limited to the enforceability
            of a lease, the success of an eviction, the collection of unpaid
            rent, or the acceptance of any document by a court, agency, or
            counterparty. Outcomes depend on facts, jurisdiction, procedure, and
            the conduct of third parties, none of which we control.
          </P>
        </DocSection>

        <DocSection number="6" title="User Responsibility">
          <P>You are solely responsible for:</P>
          <UL
            items={[
              "The accuracy of the information you provide",
              "Ensuring that your use of the Services complies with all applicable federal, state, and local laws, including landlord-tenant, fair-housing, consumer-protection, and privacy laws",
              "Properly delivering, serving, filing, and recording any document, in accordance with applicable legal requirements",
              "Consulting a licensed attorney, accountant, or other professional when the stakes warrant it",
              "Treating tenants, landlords, and all other parties lawfully and in good faith",
            ]}
          />
        </DocSection>

        <DocSection number="7" title="Third-Party Information and Links">
          <P>
            The Services may contain links to third-party websites, services,
            or content. Fair Leases does not endorse and is not responsible for
            third-party content, accuracy, products, or practices. Any reliance
            on third-party material is at your own risk.
          </P>
        </DocSection>

        <DocSection number="8" title="Jurisdictional Limitations">
          <P>
            The Services may not be appropriate or available in every
            jurisdiction. Some jurisdictions have specific requirements (such as
            mandatory forms, local language, service procedures, or notary
            requirements) that the Services may not fully address. It is your
            responsibility to determine whether the Services are suitable for
            your jurisdiction.
          </P>
        </DocSection>

        <DocSection number="9" title="No Warranty">
          <P>
            To the maximum extent permitted by law, the Services are provided{" "}
            <Bold>"as is" and "as available," without warranty of any kind</Bold>,
            express or implied, including warranties of merchantability, fitness
            for a particular purpose, non-infringement, and accuracy. This
            Disclaimer is in addition to, and not in place of, the disclaimers
            and limitations of liability in our Terms of Service.
          </P>
        </DocSection>

        <DocSection number="10" title="Contact">
          <P>
            If you have questions about this Disclaimer, please contact:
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

        <InfoBox>
          If you believe you are in a legal emergency — including imminent
          eviction, lockout, or court deadline — contact a licensed attorney or
          your local legal aid organization immediately. Fair Leases cannot
          represent you.
        </InfoBox>
      </LegalPageLayout>
    </>
  );
}
