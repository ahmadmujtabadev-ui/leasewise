import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Linkedin, Twitter, Facebook, Instagram, Youtube } from "lucide-react";

const footerData = [
  {
    title: "Links",
    items: [
      { name: "About", href: "#about" },
      { name: "How it works", href: "#how-it-works" },
      { name: "Pricing", href: "#pricing" },
      { name: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Legal",
    items: [
      { name: "Privacy Policy", href: "/privacy-policy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Disclaimer", href: "/disclaimer" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden bg-gradient-to-b from-white via-[#F6FAFF] to-[#EAF2FF] pb-8 pt-20 sm:pb-10 sm:pt-24 md:pt-28 lg:pt-32">
      {/* Top accent line (brand blue) */}
      <div className="absolute left-0 right-0 top-0 h-[3px] bg-[#2d8eef]" />

      {/* Soft accents (very subtle) */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#2d8eef]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-5">
            <div className="mb-5 flex items-center gap-3">
              {/* Logo from Header */}
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl">
                <Image
                  src="/logo.png"
                  alt="Fairleases Logo"
                  width={44}
                  height={44}
                  className="h-54 w-54 object-contain"
                />
              </div>

              <span className="text-2xl font-semibold tracking-[-0.02em] text-slate-900">
                Fair Leases
              </span>
            </div>
          </div>

          {/* Spacer for large screens */}
          <div className="hidden lg:col-span-2 lg:block" />

          {/* Links Sections */}
          <div className="grid grid-cols-2 gap-10 sm:col-span-2 lg:col-span-5 lg:gap-12">
            {footerData.map((section) => (
              <div key={section.title}>
                <h4 className="mb-4 text-base font-semibold text-slate-900 sm:mb-5 sm:text-lg">
                  {section.title}
                </h4>

                <ul className="space-y-3">
                  {section.items.map((link) => (
                    <li key={link.name}>
                      {link.href.startsWith("/") ? (
                        <Link
                          href={link.href}
                          className="inline-block text-sm text-slate-600 transition-colors hover:text-slate-900"
                        >
                          {link.name}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="inline-block text-sm text-slate-600 transition-colors hover:text-slate-900"
                        >
                          {link.name}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-slate-200 pt-7 sm:mt-14 sm:pt-8">
          <div className="flex flex-col items-center space-y-5 sm:flex-row sm:justify-between sm:space-y-0">
            <p className="order-2 text-center text-xs text-slate-500 sm:order-1 sm:text-left">
              © 2025 Long Marathon Incorporation. All Rights Reserved
            </p>

            <div className="order-1 flex items-center gap-2 sm:order-2">
              <SocialIcon href="#" label="LinkedIn" Icon={Linkedin} />
              <SocialIcon href="#" label="Twitter" Icon={Twitter} />
              <SocialIcon href="#" label="Facebook" Icon={Facebook} />
              <SocialIcon href="#" label="Instagram" Icon={Instagram} />
              <SocialIcon href="#" label="Youtube" Icon={Youtube} />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({
  href,
  label,
  Icon,
}: {
  href: string;
  label: string;
  Icon: React.ElementType;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="rounded-full p-2 text-slate-600 transition hover:bg-[#2d8eef]/10 hover:text-[#2d8eef]"
    >
      <Icon className="h-5 w-5" />
    </a>
  );
}
