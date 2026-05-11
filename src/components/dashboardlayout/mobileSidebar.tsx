/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { User } from "lucide-react";

import LIcon from "@/icons/logout-icon.svg";
import { NavItem, USER_MENU } from "./nav";
import { SidebarIcon } from "./sidebarIcon";

export function MobileSidebar({
  open,
  nav,
  isActive,
  onClose,
  onLogout,
}: {
  open: boolean;
  nav: NavItem[];
  isActive: (href: string) => boolean;
  onClose: () => void;
  onLogout: () => void;
}) {
  if (!open) return null;

  return (
    <div className="md:hidden fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <aside className="absolute left-0 top-0 h-screen w-80 max-w-[85vw] bg-white border-r border-gray-200 flex flex-col">
        <div className="h-20 px-4 border-b border-gray-200 flex items-center justify-between">
          <Link href="/dashboard/pages/mainpage" className="flex items-center" onClick={onClose}>
            <Image src="/logo.png" alt="Lease Fair Logo" width={332} height={91} priority className="h-12 w-auto object-contain" />
          </Link>

          <button onClick={onClose} className="rounded p-2 hover:bg-gray-100" aria-label="Close">
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 overscroll-contain sidebar-scroll">
          <div className="space-y-3  pr-1">
            {nav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-6 mt-1 rounded-md px-3 py-1 text-sm transition-colors ${
                    active ? "bg-[#2D8EEF] text-white font-medium" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <SidebarIcon icon={item.icon} active={active} size={27} className="shrink-0 mb-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="space-y-1">
              {USER_MENU.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <User className="h-4 w-4 text-gray-500" />
                  <span>{item.name}</span>
                </Link>
              ))}

              <button
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full flex items-center gap-6 rounded-md px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <SidebarIcon icon={LIcon} active={false} size={20} className="shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </nav>
      </aside>
    </div>
  );
}
