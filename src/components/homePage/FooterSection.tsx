import React from "react";
import { Linkedin, Twitter, Facebook, Instagram, Youtube } from "lucide-react";
import Link from "next/link";

const COLORS = {
    darkBg: "#2C2D3F",
    purple: "#8B7BB8",
};

const footerData = [
    {
        title: "Links",
        items: [
            { name: "About", href: "#" },
            { name: "How it works", href: "#" },
            { name: "Pricing", href: "#" },
            { name: "Contact", href: "#" },
        ],
    },
    {
        title: "Legal",
        items: [
            { name: "Privacy Policy", href: "#" },
            { name: "Terms of Service", href: "#" },
            { name: "Disclaimer", href: "#" },
        ],
    },
];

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
            <div className="max-w-6xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            {/* <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="text-white"
                            >
                                <path d="M4 4h4v16H4V4zm8 0h4v16h-4V4zm8 0h4v16h-4V4z" />
                            </svg> */}
                            <span className="text-xl font-bold">Fairleases</span>
                        </div>

                        <p className="text-xs text-gray-300 leading-relaxed max-w-sm">
                            Fair Leases is not a law firm and does not provide legal advice.
                            Information provided is for educational information and purposes only.

                        </p>
                    </div>

                    <div className="lg:col-span-3 grid grid-cols-2 gap-8">
                        {footerData.map((section) => (
                            <div key={section.title}>
                                <h4 className="font-bold mb-6 text-lg" style={{ color: COLORS.purple }}>
                                    {section.title}
                                </h4>
                                <ul className="space-y-3">
                                    {section.items.map((link) => (
                                        <li key={link.name}>
                                            <Link
                                                href={link.href}
                                                className="text-sm text-gray-400 hover:text-white hover:underline transition-colors"
                                            >
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="border-t border-gray-700 mt-14 pt-8">
                    <div className="flex flex-col items-center md:flex-row justify-center gap-6 md:gap-12">
                        <div>
                            <p className="text-xs text-gray-400">© 2025 Long Marathon Incorporation. All Rights Reserved</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Linkedin className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Twitter className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Facebook className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Instagram className="w-5 h-5" />
                            </Link>
                            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
                                <Youtube className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
