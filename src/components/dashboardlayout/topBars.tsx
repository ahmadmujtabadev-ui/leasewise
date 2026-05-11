/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { LoggedInUser } from "@/types/user";
import { UserProfileDropdown } from "./userProfileDropDown";

export function MobileTopBar({
    onOpenSidebar,
    loggedInUser,
}: {
    onOpenSidebar: () => void;
    loggedInUser: LoggedInUser | null;
}) {
    return (
        <div className="sticky top-0 z-40 bg-white border-b px-3 py-2 md:hidden">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        className="h-10 w-10 inline-flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded"
                        onClick={onOpenSidebar}
                        aria-label="Open sidebar"
                    >
                        ☰
                    </button>

                    <Link href="/dashboard/pages/mainpage" className="flex items-center">
                        <Image src="/leasewise.png" alt="Leasewise" width={160} height={56} priority className="h-12 w-auto object-contain" />
                    </Link>
                </div>

                <UserProfileDropdown loggedInUser={loggedInUser} />
            </div>
        </div>
    );
}

export function DesktopHeader({
    title,
    loggedInUser,
}: {
    title: string;
    loggedInUser: LoggedInUser | null;
}) {
    return (
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur shadow-sm hidden md:block">
            <div className="flex items-center justify-between px-5 h-[60px]">
                <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
                <div className="flex items-center gap-3">
                    <UserProfileDropdown loggedInUser={loggedInUser} />
                </div>
            </div>
        </header>
    );
}
