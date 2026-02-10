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
    <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col bg-[#FAFAFA] border-r border-gray-200">
      <div className="shrink-0 flex items-center justify-center pt-4 pb-2">
        <Link href="/dashboard/pages/mainpage" className="flex items-center gap-2">
          <div className="px-5 flex justify-center"> 
            <Image src="/logo.png" alt="Fair" width={220} height={80} priority className="h-[98px] w-auto object-contain" />
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-3 overscroll-contain sidebar-scroll">
        <div className="space-y-2 pr-1">
          {nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-8 px-3 py-1 rounded-md text-[14px] transition-colors font-semibold
                  ${active ? "bg-[#2D8EEF] text-white" : "text-[#555555] hover:bg-gray-50"}`}
              >
                <SidebarIcon icon={item.icon} active={active} size={22} className="shrink-0 mb-5" />
                <span className="text-[14px]">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-gray-200 p-4 bg-[#FAFAFA]">
        <div className="space-y-1">
          {USER_MENU.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="flex items-center gap-8 text-[#555555] font-semibold px-3 py-2 rounded-md text-[14px] hover:bg-gray-50 transition-colors"
            >
              <SidebarIcon icon={SettingIcon} active={false} size={22} className="shrink-0 mb-5" />
              <span>{item.name}</span>
            </Link>
          ))}

          <button
            onClick={onLogout}
            className="flex w-full items-center gap-8 px-3 py-2 rounded-md font-semibold text-[14px] text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <SidebarIcon icon={LIcon} active={false} size={22} className="shrink-0 mb-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
