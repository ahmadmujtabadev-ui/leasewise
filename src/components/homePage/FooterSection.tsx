import React from "react";
import { Linkedin, Twitter, Facebook, Instagram, Youtube } from "lucide-react";

const COLORS = {
    darkBg: "#2C2D3F",
    purple: "#8B7BB8",
};

const footerLinks = {
    "Why Ironclad": {
        links: [
            "The Leading AI CLM",
            "Implementation Success",
            "Enterprise Class",
            "Customer Stories",
            "Partners",
            "Community",
        ],
    },
    Solutions: {
        subtitle: "By Department",
        links: ["Legal Ops", "General Counsel", "Procurement", "Sales", "IT"],
    },
    Resources: {
        links: [
            "Resource Center",
            "Articles",
            "Customer Stories",
            "Demo Video Library",
            "Guides",
            "On Demand Webinars",
        ],
    },
    About: {
        links: ["About Us", "Careers", "News", "Events", "Pricing"],
    },

    // second row (as in screenshot’s lower area)
    Products: {
        links: ["CLM", "CLM Overview", "Integrations", "AI Assistant – Jurist", "Jurist Overview"],
    },
    "Customer Resources": {
        links: ["Academy", "Community", "Help Center", "What's New at Ironclad"],
    },
    "For Developers": {
        links: ["ClickWrap API Documentation", "CLM API Documentation", "Rivet"],
    },
    Support: {
        links: ["Security", "Status", "Support Portal"],
    },
};

const topRow = ["Why Ironclad", "Solutions", "Resources", "About"] as const;
const bottomRow = ["Products", "Customer Resources", "For Developers", "Support"] as const;

export default function Footer() {
    return (
        <footer
            style={{ backgroundColor: COLORS.darkBg }}
            className={`
  relative z-10
  -mt-28 md:-mt-36 lg:-mt-44
  pt-32 md:pt-40 lg:pt-48
  pb-10
  text-white
`}

        >
            <div className="max-w-7xl mx-auto px-6">
                {/* Top area: brand/disclaimer on left + 4 columns on right */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
                    {/* Brand / disclaimer (LEFT column like screenshot) */}
                    <div className="lg:row-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="text-white"
                            >
                                <path d="M4 4h4v16H4V4zm8 0h4v16h-4V4zm8 0h4v16h-4V4z" />
                            </svg>
                            <span className="text-xl font-bold">Ironclad</span>
                        </div>

                        <p className="text-xs text-gray-300 leading-relaxed max-w-sm">
                            Ironclad is not a law firm. Information contained on Ironclad&apos;s site does not
                            constitute or contain legal advice, and use of and access to any of the resources
                            contained within Ironclad&apos;s site do not create an attorney-client relationship
                            between the user and Ironclad. Your access to Ironclad&apos;s website is subject to our{" "}
                            <a href="#" className="underline hover:text-white">
                                Terms of Service
                            </a>{" "}
                            and{" "}
                            <a href="#" className="underline hover:text-white">
                                Privacy Policy
                            </a>
                            .
                        </p>
                    </div>

                    {/* Top row link columns */}
                    {topRow.map((key) => {
                        const data = footerLinks[key];
                        return (
                            <div key={key}>
                                <h4 className="font-bold mb-4" style={{ color: COLORS.purple }}>
                                    {key}
                                </h4>

                                {"subtitle" in data && data.subtitle ? (
                                    <p className="text-sm text-gray-300 mb-2">{data.subtitle}</p>
                                ) : null}

                                <ul className="space-y-2.5">
                                    {data.links.map((link) => (
                                        <li key={link}>
                                            <a href="#" className="text-sm text-gray-300 hover:text-white transition-colors">
                                                {link}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}

                    {/* Bottom row columns (aligned under the 4 right columns) */}
                    <div className="lg:col-start-2 lg:col-span-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mt-2">
                            {bottomRow.map((key) => {
                                const data = footerLinks[key];
                                return (
                                    <div key={key}>
                                        <h4 className="font-bold mb-4" style={{ color: COLORS.purple }}>
                                            {key}
                                        </h4>
                                        <ul className="space-y-2.5">
                                            {data.links.map((link) => (
                                                <li key={link}>
                                                    <a
                                                        href="#"
                                                        className="text-sm text-gray-300 hover:text-white transition-colors"
                                                    >
                                                        {link}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-gray-700 mt-14 pt-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <p className="text-xs text-gray-400">© 2025 Ironclad, Inc. All Rights Reserved</p>

                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-400">
                            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                            <a href="#" className="hover:text-white transition-colors">Accessibility Statement</a>
                            <a href="#" className="hover:text-white transition-colors">Cookies</a>
                            <a href="#" className="hover:text-white transition-colors">CA Privacy Notice</a>
                            <a href="#" className="hover:text-white transition-colors">Do Not Sell My Information</a>
                        </div>

                        <div className="flex items-center gap-4">
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Youtube className="w-5 h-5" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
