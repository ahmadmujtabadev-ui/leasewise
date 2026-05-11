/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Image from "next/image";
import Link from "next/link";

import SettingIcon from "@/icons/setting.svg";
import LIcon from "@/icons/logout-icon.svg";
import { NavItem, USER_MENU } from "./nav";
import { SidebarIcon } from "./sidebarIcon";

export function DesktopSidebar({
  nav,
  isActive,
  onLogout,
}: {
  nav: NavItem[];
  isActive: (href: string) => boolean;
  onLogout: () => void;
}) {
  return (
    <aside className="sidebar-shell hidden md:flex md:flex-col md:sticky md:top-0 md:h-screen w-full bg-[#FAFAFA] border-r border-gray-200">
      <div className="shrink-0 flex items-center justify-center pt-3 pb-2">
        <Link href="/dashboard/pages/mainpage" className="flex items-center gap-2">
          <div className="px-4 flex justify-center">
            <Image
              src="/logo.png"
              alt="Lease Fair Logo"
              width={332}
              height={91}
              priority
              className="h-[50px] w-auto object-contain"
            />
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 overscroll-contain sidebar-scroll">
        <div className="space-y-1 pr-1">
          {nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={[
                  "flex items-center gap-8 px-3 pb-2 rounded-md",
                  "text-[13px] font-semibold transition-colors",
                  active ? "bg-[#2D8EEF] text-white" : "text-[#555555] hover:bg-gray-50",
                ].join(" ")}
              >
                <SidebarIcon icon={item.icon} active={active} size={16} className="shrink-0 mb-3" />
                <span className="truncate text-[13px] mt-4">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t ml-3 border-gray-200  bg-[#FAFAFA]">
        <div className="space-y-1">
          {USER_MENU.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-7 text-[#555555] font-semibold px-3 py-2 rounded-md text-[13px] hover:bg-gray-50 transition-colors"
            >
              <SidebarIcon icon={SettingIcon} active={false} size={20} className="shrink-0" />
              <span className="truncate mt-6">{item.name}</span>
            </Link>
          ))}

          <button
            onClick={onLogout}
            className="flex w-full items-center mb-1 gap-7 px-3 py-2 rounded-md font-semibold text-[13px] text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <SidebarIcon icon={LIcon} active={false} size={20} className="shrink-0" />
            <span className="truncate mt-4 ">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
