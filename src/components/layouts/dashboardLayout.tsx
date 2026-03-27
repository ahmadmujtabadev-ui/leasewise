/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useMemo, useState } from "react";
import { useRouter } from "next/router";
import Script from "next/script";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import type { RootState } from "@/redux/store";
import { ProtectedRoute } from "../layouts/protectedRoutes";
import { LogoutModal } from "../modals/logoutModel";
import { userLogout } from "../../redux/slices/userSlice";
import { useDashboardBoot } from "@/hooks/useDashboradBoot";
import { NAV_ADMIN, NAV_LANDLORD, NAV_TENANT, NavItem } from "../dashboardlayout/nav";
import { DesktopSidebar } from "../dashboardlayout/desktopSidebar";
import { DesktopHeader, MobileTopBar } from "../dashboardlayout/topBars";
import { MobileSidebar } from "../dashboardlayout/mobileSidebar";

const GA_MEASUREMENT_ID = "G-KRWDT1RJYR";

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as any | null;

  useDashboardBoot(dispatch);

  const asPath = router.asPath;
  const isActive = (href: string) => asPath === href || asPath.startsWith(href + "/");

  const nav = useMemo<NavItem[]>(() => {
    if (loggedInUser?.role === "admin") return NAV_ADMIN;
    if (loggedInUser?.role === "landlord") return NAV_LANDLORD;
    return NAV_TENANT;
  }, [loggedInUser?.role]);

  const pageTitle = useMemo(() => {
    const m = nav.find((n) => isActive(n.href));
    return m?.name ?? "Dashboard";
  }, [asPath, nav]);

  const confirmLogout = () => {
    dispatch(userLogout());
    setShowLogoutModal(false);
  };

  return (
    <ProtectedRoute>
      {/* ── Google Analytics ── */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>

      <div className="min-h-screen bg-gray-50 md:grid md:grid-cols-[14rem_1fr] lg:grid-cols-[15rem_1fr]">
        <LogoutModal
          isOpen={showLogoutModal}
          onConfirm={confirmLogout}
          onCancel={() => setShowLogoutModal(false)}
        />

        <DesktopSidebar nav={nav} isActive={isActive} onLogout={() => setShowLogoutModal(true)} />

        <div className="min-w-0 flex flex-col">
          <MobileTopBar onOpenSidebar={() => setSidebarOpen(true)} loggedInUser={loggedInUser} />
          <DesktopHeader title={pageTitle} loggedInUser={loggedInUser} />

          <main className="flex-1 min-w-0 overflow-y-auto bg-[#FAFAFA] p-3">{children}</main>
        </div>

        <MobileSidebar
          open={sidebarOpen}
          nav={nav}
          isActive={isActive}
          onClose={() => setSidebarOpen(false)}
          onLogout={() => setShowLogoutModal(true)}
        />
      </div>

      <style jsx global>{`
        /* Default: hide scrollbar */
        .sidebar-scroll {
          scrollbar-width: none;
          scrollbar-color: transparent transparent;
        }
        .sidebar-scroll::-webkit-scrollbar {
          width: 0 !important;
          height: 0 !important;
        }
        .sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 999px;
        }

        /* Show ONLY when hovering sidebar */
        .sidebar-shell:hover .sidebar-scroll {
          scrollbar-width: thin;
          scrollbar-color: #2d8eef transparent;
        }
        .sidebar-shell:hover .sidebar-scroll::-webkit-scrollbar {
          width: 3px !important;
          height: 3px !important;
        }
        .sidebar-shell:hover .sidebar-scroll::-webkit-scrollbar-thumb {
          background-color: #2d8eef;
          border-radius: 999px;
        }
        .sidebar-shell:hover .sidebar-scroll::-webkit-scrollbar-thumb:hover {
          background-color: #1d4ed8;
        }
      `}</style>
    </ProtectedRoute>
  );
};

export default DashboardLayout;